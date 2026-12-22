import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import IndiaMap, { type RegionTone } from '../../components/awareness/IndiaMap'
import Stat from '../../components/Stat'
import { shuffle } from '../../lib/awareness/data'
import { MAP_TOPICS, questionFor, STATE_NAMES, topicById, type MapFact, type MapTopic } from '../../lib/awareness/indiaMapTopics'
import { addSession, getSummary } from '../../lib/storage'

export const INDIA_MAP_GAME_ID = 'india-map'
const COUNT_OPTIONS = [10, 20, 30]
/** Wrong clicks before the "show me" button appears. */
const REVEAL_AFTER = 2

const card = 'rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700 sm:p-6'
const primary = 'rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-500 active:scale-[0.99]'
const secondary = 'rounded-xl bg-slate-100 px-4 py-3 font-semibold text-slate-700 transition hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300'
const chip = (on: boolean) =>
  `rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${on ? 'bg-indigo-600 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600'}`

export default function IndiaMapGame() {
  const [params, setParams] = useSearchParams()
  const mode = params.get('mode') === 'play' ? 'play' : 'learn'
  const topicParam = params.get('topic')

  function go(next: 'learn' | 'play', topic?: string) {
    const p = new URLSearchParams()
    if (next === 'play') p.set('mode', 'play')
    if (topic) p.set('topic', topic)
    setParams(p)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Link to="/general-awareness" className="text-sm text-slate-400 hover:text-slate-600 dark:text-slate-500">
        ← General Awareness
      </Link>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">🗺️ India Map Quiz</h1>
          <p className="mt-1 max-w-2xl text-slate-500 dark:text-slate-400">
            Learn where Ramsar sites, national parks, UNESCO sites, dances, dams and more are on the map — then find them yourself by clicking the right state.
          </p>
        </div>
        <div className="flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800" role="tablist">
          {(['learn', 'play'] as const).map((m) => (
            <button
              key={m}
              role="tab"
              aria-selected={mode === m}
              onClick={() => go(m, topicParam ?? undefined)}
              className={`rounded-lg px-5 py-2 text-sm font-bold transition ${mode === m ? 'bg-white text-indigo-700 shadow-sm dark:bg-slate-700 dark:text-indigo-300' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'}`}
            >
              {m === 'learn' ? '📖 Learn' : '🎯 Play'}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6">
        {mode === 'learn' ? (
          <Learn topicId={topicParam ?? MAP_TOPICS[0].id} onTopic={(t) => go('learn', t)} onPlay={(t) => go('play', t)} />
        ) : (
          <PlaySetup key={topicParam ?? 'all'} initialTopic={topicParam} onLearn={(t) => go('learn', t)} />
        )}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ Learn */

function heat(n: number): RegionTone {
  if (n === 0) return 'dim'
  if (n === 1) return 'heat1'
  if (n <= 3) return 'heat2'
  if (n <= 6) return 'heat3'
  return 'heat4'
}

function Learn({ topicId, onTopic, onPlay }: { topicId: string; onTopic: (id: string) => void; onPlay: (id: string) => void }) {
  const topic = topicById(topicId) ?? MAP_TOPICS[0]
  // Keyed by topic so the selection resets when the topic changes.
  return <LearnTopic key={topic.id} topic={topic} onTopic={onTopic} onPlay={onPlay} />
}

function LearnTopic({ topic, onTopic, onPlay }: { topic: MapTopic; onTopic: (id: string) => void; onPlay: (id: string) => void }) {
  const [selected, setSelected] = useState<string | null>(null)
  const [focusFact, setFocusFact] = useState<MapFact | null>(null)

  const byState = useMemo(() => {
    const m = new Map<string, MapFact[]>()
    for (const fact of topic.facts) for (const s of fact.states) m.set(s, [...(m.get(s) ?? []), fact])
    return m
  }, [topic])

  const grouped = useMemo(() => [...byState.entries()].sort((a, b) => b[1].length - a[1].length || STATE_NAMES[a[0]].localeCompare(STATE_NAMES[b[0]])), [byState])

  function tone(id: string): RegionTone {
    if (focusFact) return focusFact.states.includes(id) ? 'selected' : 'dim'
    if (selected === id) return 'selected'
    return heat(byState.get(id)?.length ?? 0)
  }

  function pickState(id: string) {
    setFocusFact(null)
    setSelected((s) => (s === id ? null : id))
  }

  const facts = selected ? (byState.get(selected) ?? []) : []

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {MAP_TOPICS.map((t) => (
          <button key={t.id} onClick={() => onTopic(t.id)} aria-pressed={t.id === topic.id} className={chip(t.id === topic.id)}>
            {t.icon} {t.title}
          </button>
        ))}
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div className={`${card} self-start lg:sticky lg:top-4`}>
          <IndiaMap tone={tone} onPick={pickState} className="mx-auto max-w-[560px]" />
          <div className="mt-2 flex flex-wrap items-center justify-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            <span>Fewer</span>
            {(['heat1', 'heat2', 'heat3', 'heat4'] as const).map((h) => (
              <svg key={h} width="18" height="12" aria-hidden="true">
                <rect width="18" height="12" rx="3" className={{ heat1: 'fill-teal-100 dark:fill-teal-900', heat2: 'fill-teal-200 dark:fill-teal-800', heat3: 'fill-teal-300 dark:fill-teal-700', heat4: 'fill-teal-500' }[h]} />
              </svg>
            ))}
            <span>More {topic.title.toLowerCase()}</span>
          </div>
        </div>

        <div className={card}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                {topic.icon} {topic.title}
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{topic.blurb}</p>
            </div>
            <button onClick={() => onPlay(topic.id)} className="shrink-0 rounded-xl bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500">
              Quiz me →
            </button>
          </div>
          <p className="mt-4 rounded-xl bg-indigo-50 px-3 py-2 text-sm text-indigo-800 dark:bg-indigo-500/10 dark:text-indigo-200">
            {selected ? 'Click the state again, or another one, to change.' : 'Click a state on the map to see what is there — or tap any item below to light up its state.'}
          </p>

          {selected ? (
            <div className="mt-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">{STATE_NAMES[selected]}</h3>
                <button onClick={() => setSelected(null)} className="text-sm font-semibold text-slate-400 hover:text-slate-600 dark:text-slate-500">
                  Show all
                </button>
              </div>
              {facts.length ? (
                <FactList facts={facts} />
              ) : (
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Nothing from “{topic.title}” here. Try another topic.</p>
              )}
              <Link to={`/general-awareness/india/book/${selected}`} className="mt-4 inline-block text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
                Read the full {STATE_NAMES[selected]} chapter →
              </Link>
            </div>
          ) : (
            <div className="mt-4 max-h-[70vh] space-y-4 overflow-y-auto pr-1">
              {grouped.map(([state, list]) => (
                <section key={state}>
                  <button onClick={() => pickState(state)} className="text-sm font-bold uppercase tracking-wide text-slate-500 hover:text-indigo-600 dark:text-slate-400">
                    {STATE_NAMES[state]} <span className="font-semibold text-slate-400">· {list.length}</span>
                  </button>
                  <FactList facts={list} active={focusFact} onFocus={(f) => setFocusFact((cur) => (cur === f ? null : f))} />
                </section>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  )
}

function FactList({ facts, active, onFocus }: { facts: MapFact[]; active?: MapFact | null; onFocus?: (f: MapFact) => void }) {
  return (
    <ul className="mt-2 space-y-1.5">
      {facts.map((f) => {
        const on = active === f
        const shared = f.states.length > 1
        const body = (
          <>
            <span className="font-semibold text-slate-800 dark:text-slate-200">{f.name}</span>
            {shared && <span className="ml-1.5 rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-semibold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">{f.states.length} states</span>}
            {f.note && <span className="block text-slate-500 dark:text-slate-400">{f.note}</span>}
            {shared && <span className="block text-xs text-slate-400 dark:text-slate-500">{f.states.map((s) => STATE_NAMES[s]).join(', ')}</span>}
          </>
        )
        return (
          <li key={f.name}>
            {onFocus ? (
              <button
                onClick={() => onFocus(f)}
                className={`w-full rounded-xl px-3 py-2 text-left text-sm transition ${on ? 'bg-indigo-100 ring-1 ring-indigo-300 dark:bg-indigo-500/20 dark:ring-indigo-500/40' : 'bg-slate-50 hover:bg-slate-100 dark:bg-slate-900/40 dark:hover:bg-slate-900/70'}`}
              >
                {body}
              </button>
            ) : (
              <div className="rounded-xl bg-slate-50 px-3 py-2 text-sm dark:bg-slate-900/40">{body}</div>
            )}
          </li>
        )
      })}
    </ul>
  )
}

/* ------------------------------------------------------------------- Play */

interface Question {
  topic: MapTopic
  fact: MapFact
}

function buildQuestions(topicIds: string[], count: number): Question[] {
  const pool = MAP_TOPICS.filter((t) => topicIds.includes(t.id)).flatMap((topic) => topic.facts.map((fact) => ({ topic, fact })))
  return shuffle(pool).slice(0, count)
}

function PlaySetup({ initialTopic, onLearn }: { initialTopic: string | null; onLearn: (topic?: string) => void }) {
  const [topics, setTopics] = useState<string[]>(() => (initialTopic && topicById(initialTopic) ? [initialTopic] : MAP_TOPICS.map((t) => t.id)))
  const [count, setCount] = useState(10)
  const [hoverNames, setHoverNames] = useState(false)
  const [questions, setQuestions] = useState<Question[] | null>(null)
  const [round, setRound] = useState(0)

  const available = MAP_TOPICS.filter((t) => topics.includes(t.id)).reduce((s, t) => s + t.facts.length, 0)

  function start(qs = buildQuestions(topics, count)) {
    setQuestions(qs)
    setRound((r) => r + 1)
  }

  if (questions)
    return <Play key={round} questions={questions} hoverNames={hoverNames} onAgain={() => start()} onRetry={(qs) => start(shuffle(qs))} onExit={() => setQuestions(null)} onLearn={onLearn} />

  const summary = getSummary(INDIA_MAP_GAME_ID)
  const toggle = (id: string) => setTopics((ts) => (ts.includes(id) ? ts.filter((t) => t !== id) : [...ts, id]))

  return (
    <div className={`mx-auto max-w-2xl ${card}`}>
      <h2 className="font-semibold text-slate-800 dark:text-slate-200">How it works</h2>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        A question appears above the map — like “Where is the oldest national park of India?” Click the state or union territory. A wrong click tells you which state you picked, so
        try again until you find it. Your score counts the questions you get right on the first click.
      </p>

      <div className="mt-6 flex items-center justify-between gap-2">
        <h2 className="font-semibold text-slate-800 dark:text-slate-200">Topics</h2>
        <button onClick={() => setTopics(topics.length === MAP_TOPICS.length ? [] : MAP_TOPICS.map((t) => t.id))} className="text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
          {topics.length === MAP_TOPICS.length ? 'Clear all' : 'Select all'}
        </button>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {MAP_TOPICS.map((t) => (
          <button key={t.id} onClick={() => toggle(t.id)} aria-pressed={topics.includes(t.id)} className={chip(topics.includes(t.id))}>
            {t.icon} {t.title} <span className="opacity-70">· {t.facts.length}</span>
          </button>
        ))}
      </div>

      <h2 className="mt-6 font-semibold text-slate-800 dark:text-slate-200">Questions</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        {COUNT_OPTIONS.map((n) => (
          <button key={n} onClick={() => setCount(n)} aria-pressed={count === n} className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${count === n ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300'}`}>
            {n}
          </button>
        ))}
      </div>

      <label className="mt-6 flex cursor-pointer items-start gap-3">
        <input type="checkbox" checked={hoverNames} onChange={(e) => setHoverNames(e.target.checked)} className="mt-1 h-4 w-4 accent-indigo-600" />
        <span>
          <span className="font-semibold text-slate-800 dark:text-slate-200">Easy mode: show state names on hover</span>
          <span className="block text-sm text-slate-500 dark:text-slate-400">Leave it off to train your eye on the shapes alone.</span>
        </span>
      </label>

      {summary.bestAccuracy !== null && <p className="mt-5 text-sm text-slate-500 dark:text-slate-400">Best first-click score so far: {Math.round(summary.bestAccuracy)}%</p>}

      <button onClick={() => start()} disabled={available === 0} className={`mt-6 w-full ${primary} disabled:cursor-not-allowed disabled:opacity-40`}>
        {available === 0 ? 'Pick at least one topic' : `Start ${Math.min(count, available)} questions`}
      </button>
      <button onClick={() => onLearn(topics.length === 1 ? topics[0] : undefined)} className="mt-3 w-full text-sm font-semibold text-slate-500 hover:text-slate-700 dark:text-slate-400">
        Learn the topics on the map first →
      </button>
    </div>
  )
}

interface Outcome {
  wrong: string[]
  revealed: boolean
}

function Play({
  questions,
  hoverNames,
  onAgain,
  onRetry,
  onExit,
  onLearn,
}: {
  questions: Question[]
  hoverNames: boolean
  onAgain: () => void
  onRetry: (qs: Question[]) => void
  onExit: () => void
  onLearn: (topic?: string) => void
}) {
  const [index, setIndex] = useState(0)
  const [wrong, setWrong] = useState<string[]>([])
  const [done, setDone] = useState<'correct' | 'revealed' | null>(null)
  const [lastWrong, setLastWrong] = useState<string | null>(null)
  const [outcomes, setOutcomes] = useState<Outcome[]>([])
  const [startTime] = useState(() => Date.now())
  const savedRef = useRef(false)
  const nextRef = useRef<HTMLButtonElement>(null)

  const finished = index >= questions.length
  const firstTry = outcomes.filter((o) => !o.revealed && o.wrong.length === 0).length

  useEffect(() => {
    if (!finished || savedRef.current) return
    savedRef.current = true
    addSession(INDIA_MAP_GAME_ID, {
      date: new Date().toISOString(),
      correct: firstTry,
      wrongAttempts: outcomes.reduce((s, o) => s + o.wrong.length, 0),
      skipped: outcomes.filter((o) => o.revealed).length,
      total: questions.length,
      timeMs: Date.now() - startTime,
    })
  }, [finished, firstTry, outcomes, questions.length, startTime])

  useEffect(() => {
    if (done) nextRef.current?.focus()
  }, [done])

  if (finished) {
    const missed = questions.filter((_, i) => outcomes[i].revealed || outcomes[i].wrong.length > 0)
    return (
      <div className={`mx-auto max-w-2xl ${card}`}>
        <h2 className="text-center text-2xl font-bold text-slate-900 dark:text-slate-100">Well played!</h2>
        <div className="mt-6 grid grid-cols-3 gap-3">
          <Stat label="Right on first click" value={`${firstTry}/${questions.length}`} accent="text-emerald-600 dark:text-emerald-400" />
          <Stat label="Found after retrying" value={String(outcomes.filter((o) => !o.revealed && o.wrong.length > 0).length)} accent="text-amber-600 dark:text-amber-400" />
          <Stat label="Shown the answer" value={String(outcomes.filter((o) => o.revealed).length)} accent="text-rose-600 dark:text-rose-400" />
        </div>
        <ul className="mt-6 space-y-2">
          {questions.map((q, i) => {
            const o = outcomes[i]
            const mark = o.revealed ? '✕' : o.wrong.length ? '↻' : '✓'
            const color = o.revealed ? 'text-rose-600 dark:text-rose-400' : o.wrong.length ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'
            return (
              <li key={i} className="rounded-xl bg-slate-50 px-4 py-2.5 text-sm dark:bg-slate-900/40">
                <span className={`font-bold ${color}`}>{mark}</span> <span className="text-slate-700 dark:text-slate-300">{questionFor(q.topic, q.fact)}</span>
                <span className="block pl-4 font-semibold text-slate-900 dark:text-slate-100">
                  {q.fact.states.map((s) => STATE_NAMES[s]).join(' / ')}
                  {o.wrong.length > 0 && <span className="font-normal text-slate-500 dark:text-slate-400"> — you also tried {o.wrong.map((s) => STATE_NAMES[s]).join(', ')}</span>}
                </span>
              </li>
            )
          })}
        </ul>
        <div className="mt-8 flex flex-col gap-3">
          {missed.length > 0 && (
            <button onClick={() => onRetry(missed)} className={primary}>
              Practise the {missed.length} I missed
            </button>
          )}
          <button onClick={onAgain} className={missed.length ? secondary : primary}>
            New questions
          </button>
          <button onClick={onExit} className={secondary}>
            Change topics
          </button>
          <button onClick={() => onLearn()} className="text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
            Go to Learn mode →
          </button>
        </div>
      </div>
    )
  }

  const q = questions[index]
  const answer = q.fact.states

  function pick(id: string) {
    if (done) return
    if (answer.includes(id)) {
      setDone('correct')
      setLastWrong(null)
      setOutcomes((o) => [...o, { wrong, revealed: false }])
    } else {
      setLastWrong(id)
      if (!wrong.includes(id)) setWrong((w) => [...w, id])
    }
  }

  function reveal() {
    setDone('revealed')
    setLastWrong(null)
    setOutcomes((o) => [...o, { wrong, revealed: true }])
  }

  function next() {
    setIndex((i) => i + 1)
    setWrong([])
    setDone(null)
    setLastWrong(null)
  }

  function tone(id: string): RegionTone {
    if (done && answer.includes(id)) return done === 'correct' ? 'correct' : 'reveal'
    if (wrong.includes(id)) return 'wrong'
    return 'none'
  }

  const multi = answer.length > 1
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="order-1 space-y-4 lg:sticky lg:top-4 lg:self-start">
        <div className="flex items-center justify-between text-sm text-slate-500 dark:text-slate-400">
          <span>
            Question <span className="font-semibold text-slate-700 dark:text-slate-300">{index + 1}</span> / {questions.length}
          </span>
          <span className="font-semibold text-emerald-600 dark:text-emerald-400">{firstTry} first-click right</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
          <div className="h-full rounded-full bg-indigo-500 transition-all" style={{ width: `${(index / questions.length) * 100}%` }} />
        </div>

        <div className={card}>
          <div className="text-xs font-bold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
            {q.topic.icon} {q.topic.title}
          </div>
          <h2 className="mt-2 text-xl font-bold leading-snug text-slate-900 dark:text-slate-100">{questionFor(q.topic, q.fact)}</h2>
          {multi && !done && <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">It spreads over more than one state — any of them counts.</p>}

          <div aria-live="polite" className="mt-4 min-h-[3rem]">
            {!done && !lastWrong && <p className="text-sm text-slate-500 dark:text-slate-400">👆 Click the state on the map.</p>}
            {!done && lastWrong && (
              <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:bg-rose-500/10 dark:text-rose-200">
                <span className="font-bold">✕ Not quite — that’s {STATE_NAMES[lastWrong]}.</span> Try again!
              </div>
            )}
            {done && (
              <div className={`rounded-xl px-4 py-3 text-sm ${done === 'correct' ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-500/10 dark:text-emerald-200' : 'bg-amber-50 text-amber-900 dark:bg-amber-500/10 dark:text-amber-200'}`}>
                <div className="text-base font-bold">
                  {done === 'correct' ? (wrong.length ? '✓ You found it —' : '✓ Correct! It’s') : '📍 It’s'} {answer.map((s) => STATE_NAMES[s]).join(' / ')}
                </div>
                <div className="mt-0.5">
                  <span className="font-semibold">{q.fact.name}</span>
                  {q.fact.note && <> — {q.fact.note}</>}
                </div>
              </div>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            {done ? (
              <button ref={nextRef} onClick={next} className={primary}>
                {index + 1 >= questions.length ? 'See results' : 'Next question →'}
              </button>
            ) : (
              wrong.length >= REVEAL_AFTER && (
                <button onClick={reveal} className={secondary}>
                  Show me the answer
                </button>
              )
            )}
          </div>
        </div>
        <div className="text-center">
          <button onClick={onExit} className="text-sm text-slate-400 underline-offset-2 hover:text-slate-600 hover:underline dark:text-slate-500">
            End game
          </button>
        </div>
      </div>

      <div className={`order-2 ${card}`}>
        <IndiaMap tone={tone} onPick={pick} hoverNames={hoverNames} disabled={!!done} className="mx-auto max-w-[600px]" />
      </div>
    </div>
  )
}
