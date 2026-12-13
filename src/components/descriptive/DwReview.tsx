import { useEffect, useState } from 'react'
import type { DwTask } from '../../data/descriptive/types'
import { typeInfo } from '../../data/descriptive/pyq'
import { bodyWordCount, fmtTime, requestFeedback, saveAttempt, type DwAttempt, type DwFeedback } from '../../lib/descriptive'

const card = 'rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700'
const h3 = 'text-sm font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400'

/** The text of an answer or model, keeping its line and paragraph breaks. */
export function Written({ text }: { text: string }) {
  return <div className="whitespace-pre-wrap break-words font-serif text-[15px] leading-relaxed text-slate-800 dark:text-slate-200">{text}</div>
}

export function PromptCard({ task }: { task: DwTask }) {
  const info = typeInfo(task.type)
  const [min, max] = task.words ?? info.words
  return (
    <div className={card}>
      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
        <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300">
          {info.icon} {info.label}
        </span>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600 dark:bg-slate-700 dark:text-slate-300">
          {min}–{max} words
        </span>
        {task.basedOn && (
          <span className="rounded-full bg-amber-50 px-2.5 py-1 text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">{task.basedOn}</span>
        )}
        <span className="rounded-full bg-slate-100 px-2.5 py-1 capitalize text-slate-600 dark:bg-slate-700 dark:text-slate-300">{task.level}</span>
      </div>
      <p className="mt-3 font-medium leading-relaxed text-slate-900 dark:text-slate-100">{task.prompt}</p>
      {task.passage && (
        <div className="mt-4 max-h-80 overflow-y-auto rounded-2xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-700 ring-1 ring-slate-200 dark:bg-slate-900/50 dark:text-slate-300 dark:ring-slate-700">
          {task.passage.split('\n\n').map((p, i) => (
            <p key={i} className={i ? 'mt-3' : ''}>
              {p}
            </p>
          ))}
        </div>
      )}
    </div>
  )
}

/** Live word count against the range, coloured by where it sits. */
export function WordMeter({ task, text }: { task: DwTask; text: string }) {
  const [min, max] = task.words ?? typeInfo(task.type).words
  const n = bodyWordCount(task.type, text)
  const cls =
    n === 0
      ? 'text-slate-400'
      : n < min * 0.9
        ? 'text-amber-600 dark:text-amber-400'
        : n > max * 1.1
          ? 'text-rose-600 dark:text-rose-400'
          : 'text-emerald-600 dark:text-emerald-400'
  return (
    <span className={['font-semibold tabular-nums', cls].join(' ')} title="Body words: addresses, subject lines and signatures are not counted">
      {n} / {min}–{max} words
    </span>
  )
}

function FeedbackView({ fb }: { fb: DwFeedback }) {
  return (
    <div className="mt-4 space-y-4">
      <div className="flex items-baseline gap-2">
        <span className="text-4xl font-extrabold text-indigo-600 dark:text-indigo-400">{fb.score}</span>
        <span className="text-slate-500">/ 10</span>
      </div>
      <div className="space-y-2">
        {fb.criteria.map((c) => (
          <div key={c.name}>
            <div className="flex justify-between text-sm">
              <span className="font-semibold text-slate-700 dark:text-slate-200">{c.name}</span>
              <span className="tabular-nums text-slate-500">
                {c.score}/{c.max}
              </span>
            </div>
            <div className="mt-1 h-1.5 rounded-full bg-slate-100 dark:bg-slate-700">
              <div className="h-1.5 rounded-full bg-indigo-500" style={{ width: `${(c.score / c.max) * 100}%` }} />
            </div>
            {c.comment && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{c.comment}</p>}
          </div>
        ))}
      </div>
      {fb.strengths.length > 0 && (
        <div>
          <h4 className="text-sm font-bold text-emerald-700 dark:text-emerald-400">What worked</h4>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-slate-700 dark:text-slate-300">
            {fb.strengths.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>
      )}
      {fb.improvements.length > 0 && (
        <div>
          <h4 className="text-sm font-bold text-amber-700 dark:text-amber-400">Improve next time</h4>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-slate-700 dark:text-slate-300">
            {fb.improvements.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>
      )}
      {fb.corrections.length > 0 && (
        <div>
          <h4 className="text-sm font-bold text-rose-700 dark:text-rose-400">Language corrections</h4>
          <ul className="mt-1 space-y-1 text-sm">
            {fb.corrections.map((c, i) => (
              <li key={i}>
                <span className="text-rose-600 line-through dark:text-rose-400">{c.wrong}</span>
                <span className="mx-2 text-slate-400">→</span>
                <span className="font-medium text-emerald-700 dark:text-emerald-400">{c.right}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

/**
 * After writing: your answer next to the model, a self-check list of the content points, a self-score, and optional AI
 * feedback. The attempt is saved on this device as soon as the review opens and again whenever the score changes.
 */
export default function DwReview({ task, text, seconds, at }: { task: DwTask; text: string; seconds: number; at: number }) {
  const [covered, setCovered] = useState<number[]>([])
  const [selfScore, setSelfScore] = useState<number | null>(null)
  const [fb, setFb] = useState<DwFeedback | null>(null)
  const [fbState, setFbState] = useState<'idle' | 'loading' | 'failed'>('idle')
  const [tab, setTab] = useState<'mine' | 'model'>('mine')
  const info = typeInfo(task.type)
  const words = bodyWordCount(task.type, text)

  const persist = (patch: Partial<DwAttempt>) => {
    const base: DwAttempt = { taskId: task.id, text, seconds, words, covered, score: fb?.score ?? selfScore, aiScore: fb?.score ?? null, at }
    saveAttempt({ ...base, ...patch })
  }

  // record the attempt as soon as the review opens, so it counts even without a score
  useEffect(() => {
    persist({})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const toggle = (i: number) => {
    const next = covered.includes(i) ? covered.filter((x) => x !== i) : [...covered, i]
    setCovered(next)
    persist({ covered: next })
  }

  async function askAi() {
    setFbState('loading')
    const r = await requestFeedback({ type: task.type, prompt: task.prompt, passage: task.passage, words: task.words ?? info.words, answer: text })
    if (!r) {
      setFbState('failed')
      return
    }
    setFb(r)
    setFbState('idle')
    persist({ score: r.score, aiScore: r.score })
  }

  return (
    <div className="space-y-5">
      <div className={['grid gap-3 text-center', seconds > 0 ? 'grid-cols-3' : 'grid-cols-1'].join(' ')}>
        <div className={card + ' !p-3'}>
          <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">{words}</div>
          <div className="text-xs text-slate-500">body words</div>
        </div>
        {seconds > 0 && (
          <>
            <div className={card + ' !p-3'}>
              <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">{fmtTime(seconds)}</div>
              <div className="text-xs text-slate-500">time taken</div>
            </div>
            <div className={card + ' !p-3'}>
              <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">{Math.round(wordsOf(text) / (seconds / 60))}</div>
              <div className="text-xs text-slate-500">words / minute</div>
            </div>
          </>
        )}
      </div>

      <div className={card}>
        <div className="flex gap-2">
          {(['mine', 'model'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={[
                'rounded-full px-3 py-1.5 text-sm font-semibold transition',
                tab === t ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300',
              ].join(' ')}
            >
              {t === 'mine' ? 'Your answer' : 'Model answer'}
            </button>
          ))}
        </div>
        <div className="mt-4">{tab === 'mine' ? <Written text={text || '(nothing written)'} /> : <Written text={task.model} />}</div>
      </div>

      <div className={card}>
        <h3 className={h3}>Self-check: did you cover these?</h3>
        <ul className="mt-3 space-y-2">
          {task.points.map((p, i) => (
            <li key={i}>
              <label className="flex cursor-pointer items-start gap-3 text-sm text-slate-700 dark:text-slate-300">
                <input type="checkbox" checked={covered.includes(i)} onChange={() => toggle(i)} className="mt-0.5 h-4 w-4 accent-indigo-600" />
                <span>{p}</span>
              </label>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-slate-500">
          Covered {covered.length} of {task.points.length}. Also check: format, word limit, no spelling slips, no informal words.
        </p>
        <div className="mt-4">
          <h3 className={h3}>Your score out of 10</h3>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {Array.from({ length: 11 }, (_, n) => (
              <button
                key={n}
                onClick={() => {
                  setSelfScore(n)
                  if (!fb) persist({ score: n })
                }}
                className={[
                  'h-9 w-9 rounded-xl text-sm font-semibold transition',
                  selfScore === n ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200',
                ].join(' ')}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className={card}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className={h3}>Examiner-style AI feedback</h3>
            <p className="mt-1 text-xs text-slate-500">Scores content, format, grammar, vocabulary and length, and lists corrections. Takes about 10 seconds.</p>
          </div>
          {!fb && (
            <button
              onClick={askAi}
              disabled={fbState === 'loading' || wordsOf(text) < 20}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
            >
              {fbState === 'loading' ? 'Evaluating…' : 'Get feedback'}
            </button>
          )}
        </div>
        {wordsOf(text) < 20 && !fb && <p className="mt-2 text-xs text-amber-600">Write at least 20 words to get feedback.</p>}
        {fbState === 'failed' && (
          <p className="mt-3 text-sm text-rose-600 dark:text-rose-400">Feedback is not available right now. Use the self-check and the model answer instead, or try again shortly.</p>
        )}
        {fb && <FeedbackView fb={fb} />}
      </div>
    </div>
  )
}

const wordsOf = (s: string) => s.trim().split(/\s+/).filter(Boolean).length
