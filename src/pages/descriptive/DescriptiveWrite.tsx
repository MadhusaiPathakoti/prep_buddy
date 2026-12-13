import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import DwEditor from '../../components/descriptive/DwEditor'
import DwReview, { PromptCard } from '../../components/descriptive/DwReview'
import { typeInfo } from '../../data/descriptive/pyq'
import { DW_TASKS, taskById } from '../../data/descriptive/tasks'
import { fmtTime, loadDraft, saveDraft } from '../../lib/descriptive'
import NotFound from '../NotFound'

type Stage = 'brief' | 'write' | 'review'

/** One practice task: read the brief, write against a countdown (or untimed), then review. */
export default function DescriptiveWrite() {
  const { id = '' } = useParams()
  const task = taskById(id)
  const [stage, setStage] = useState<Stage>('brief')
  const [text, setText] = useState('')
  const [limit, setLimit] = useState<number | null>(null)
  const [elapsed, setElapsed] = useState(0)
  const [at, setAt] = useState(0)

  // reset when moving to another task
  useEffect(() => {
    setStage('brief')
    setText(loadDraft(id))
    setElapsed(0)
    setLimit(task ? typeInfo(task.type).minutes * 60 : null)
  }, [id, task])

  useEffect(() => {
    if (stage !== 'write') return
    const t = setInterval(() => setElapsed((e) => e + 1), 1000)
    return () => clearInterval(t)
  }, [stage])

  const timeUp = limit !== null && elapsed >= limit
  useEffect(() => {
    if (stage === 'write' && timeUp) finish()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeUp, stage])

  if (!task) return <NotFound />
  const info = typeInfo(task.type)
  const index = DW_TASKS.findIndex((t) => t.id === task.id)
  const next = DW_TASKS.slice(index + 1).find((t) => t.type === task.type) ?? DW_TASKS.find((t) => t.type === task.type && t.id !== task.id)

  function finish() {
    setAt(Date.now())
    setStage('review')
    saveDraft(id, '')
    window.scrollTo({ top: 0 })
  }

  const remaining = limit === null ? null : limit - elapsed

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link to={`/english/descriptive/practice?type=${task.type}`} className="text-sm text-slate-400 hover:text-slate-600 dark:text-slate-500">
        ← {info.label} questions
      </Link>
      <h1 className="mb-5 mt-2 text-2xl font-extrabold text-slate-900 dark:text-slate-100">{task.title}</h1>

      {stage !== 'review' && <PromptCard task={task} />}

      {stage === 'brief' && (
        <div className="mt-5 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
          {task.tip && (
            <p className="mb-4 rounded-2xl bg-amber-50 p-3 text-sm text-amber-900 ring-1 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-200 dark:ring-amber-500/30">
              💡 {task.tip}
            </p>
          )}
          <div className="text-sm font-semibold text-slate-700 dark:text-slate-200">Timer</div>
          <div className="mt-2 flex flex-wrap gap-2">
            {[info.minutes, info.minutes + 3, null].map((m) => (
              <button
                key={String(m)}
                onClick={() => setLimit(m === null ? null : m * 60)}
                className={[
                  'rounded-full px-3 py-1.5 text-sm font-semibold transition',
                  (m === null ? limit === null : limit === m * 60)
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300',
                ].join(' ')}
              >
                {m === null ? 'Untimed' : `${m} min${m === info.minutes ? ' (exam pace)' : ''}`}
              </button>
            ))}
          </div>
          {text && <p className="mt-3 text-xs text-slate-500">You have a saved draft for this task; it will be loaded.</p>}
          <button
            onClick={() => {
              setElapsed(0)
              setStage('write')
            }}
            className="mt-5 rounded-xl bg-indigo-600 px-5 py-2.5 font-semibold text-white transition hover:bg-indigo-700"
          >
            Start writing
          </button>
        </div>
      )}

      {stage === 'write' && (
        <div className="mt-5">
          <div className="sticky top-0 z-10 mb-3 flex items-center justify-between rounded-2xl bg-white/90 px-4 py-2 shadow-sm ring-1 ring-slate-200 backdrop-blur dark:bg-slate-800/90 dark:ring-slate-700">
            <span
              className={[
                'font-mono text-lg font-bold tabular-nums',
                remaining !== null && remaining <= 60 ? 'text-rose-600' : 'text-slate-800 dark:text-slate-100',
              ].join(' ')}
            >
              {remaining === null ? fmtTime(elapsed) : fmtTime(remaining)}
            </span>
            <button onClick={finish} className="rounded-xl bg-emerald-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-emerald-700">
              Submit
            </button>
          </div>
          <DwEditor task={task} value={text} onChange={setText} />
        </div>
      )}

      {stage === 'review' && (
        <>
          <details className="mb-5 rounded-2xl bg-slate-50 p-4 text-sm ring-1 ring-slate-200 dark:bg-slate-800/60 dark:ring-slate-700">
            <summary className="cursor-pointer font-semibold text-slate-700 dark:text-slate-200">Question</summary>
            <div className="mt-3">
              <PromptCard task={task} />
            </div>
          </details>
          <DwReview task={task} text={text} seconds={elapsed} at={at} />
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              onClick={() => {
                setText('')
                setElapsed(0)
                setStage('brief')
              }}
              className="rounded-xl bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200"
            >
              Write it again
            </button>
            {next && (
              <Link to={`/english/descriptive/practice/${next.id}`} className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
                Next {info.label.replace(' Writing', '').toLowerCase()} →
              </Link>
            )}
          </div>
        </>
      )}
    </div>
  )
}
