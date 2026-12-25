import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import LearntButton from '../../components/awareness/LearntButton'
import { topicById } from '../../data/englishSubject'
import type { Question, Topic } from '../../data/englishSubject/types'
import { fetchPractice } from '../../lib/englishSubject/api'
import { GAME_ID, learntTopics, loadRecords, practised, recordAnswer, setQuestionLearnt, setTopicLearnt } from '../../lib/englishSubject/progress'
import { pathsOf } from '../../lib/englishSubject/paths'
import { prepare, type Prepared } from '../../lib/englishSubject/session'
import { addSession } from '../../lib/storage'
import NotFound from '../NotFound'
import { card, greyBtn, heading, primaryBtn, QuestionView, quiet } from './shared'

export default function TopicPractice({ topicId }: { topicId?: string }) {
  const { topic: param = '' } = useParams()
  const id = topicId ?? param
  const topic = topicById(id)
  return topic ? <Practice key={id} topic={topic} /> : <NotFound />
}

function Practice({ topic }: { topic: Topic }) {
  const [items, setItems] = useState<Prepared[] | null>(null)
  const [round, setRound] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [records, setRecords] = useState(loadRecords)
  const alive = useRef(true)

  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])

  const done = practised(records, topic.id)
  const missed = done.filter((d) => d.record.n > 0 && !d.record.ok)
  const starterDone = topic.questions.filter((q) => records[q.id]?.n).length

  function start(questions: Question[]) {
    setItems(questions.map((q) => prepare(q, topic.id)))
    setRound((n) => n + 1)
    setError('')
    window.scrollTo(0, 0)
  }

  async function startAi() {
    setLoading(true)
    setError('')
    try {
      const questions = await fetchPractice(topic.id)
      if (alive.current) start(questions)
    } catch (err) {
      if (alive.current) setError(err instanceof Error ? err.message : 'Could not get questions.')
    } finally {
      if (alive.current) setLoading(false)
    }
  }

  function leave() {
    setRecords(loadRecords())
    setItems(null)
  }

  if (items) return <Runner key={round} topic={topic} items={items} onLeave={leave} onNew={startAi} loading={loading} error={error} />

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Link to={pathsOf(topic.id).lesson} className="text-sm text-slate-400 hover:text-slate-600 dark:text-slate-500">
        ← {topic.title}
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">Practise: {topic.title}</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">Every answer comes with its reason. Mark a question as learnt when you are sure of it.</p>

      <div className="mt-6 space-y-4">
        <section className={card}>
          <h2 className={heading}>Starter set</h2>
          <p className={`mt-1 ${quiet}`}>
            {topic.questions.length} exam-style questions that cover this chapter. {starterDone > 0 && `You have done ${starterDone}.`}
          </p>
          <button type="button" onClick={() => start(topic.questions)} className={`mt-4 ${starterDone < topic.questions.length ? primaryBtn : greyBtn}`}>
            {starterDone === 0 ? 'Start' : 'Practise again'}
          </button>
        </section>
        <section className={card}>
          <h2 className={heading}>✨ New AI questions</h2>
          <p className={`mt-1 ${quiet}`}>Up to 5 fresh questions each time, in the style of the exam. A second AI solves each one first, and only those with matching answers are shown.</p>
          <button type="button" onClick={startAi} disabled={loading} className={`mt-4 ${starterDone < topic.questions.length ? greyBtn : primaryBtn}`}>
            {loading ? 'Writing and checking… (up to a minute)' : 'Get new questions'}
          </button>
          {error && (
            <p role="alert" className="mt-3 text-sm text-rose-600 dark:text-rose-400">
              {error}
            </p>
          )}
        </section>
        {done.length > 0 && (
          <section className={card}>
            <h2 className={heading}>Questions you have practised</h2>
            <p className={`mt-1 ${quiet}`}>
              {done.length} saved, {done.filter((d) => d.record.m).length} marked as learnt.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" onClick={() => start(done.slice(0, 20).map((d) => d.q))} className={greyBtn}>
                Redo {done.length > 20 ? 'the latest 20' : 'them'}
              </button>
              {missed.length > 0 && (
                <button type="button" onClick={() => start(missed.slice(0, 20).map((d) => d.q))} className={greyBtn}>
                  Only the ones I missed ({Math.min(20, missed.length)})
                </button>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}

function Runner({ topic, items, onLeave, onNew, loading, error }: { topic: Topic; items: Prepared[]; onLeave: () => void; onNew: () => void; loading: boolean; error: string }) {
  const [index, setIndex] = useState(0)
  const [picks, setPicks] = useState<(number | null)[]>(() => items.map(() => null))
  const [records, setRecords] = useState(loadRecords)
  const [learnt, setLearnt] = useState(() => !!learntTopics()[topic.id])
  const [startedAt] = useState(() => Date.now())
  const finished = index >= items.length
  const right = items.filter((it, i) => picks[i] === it.answer).length

  function pick(choice: number) {
    const item = items[index]
    if (picks[index] !== null) return
    setPicks((p) => p.map((x, i) => (i === index ? choice : x)))
    setRecords(recordAnswer(item.q, topic.id, choice === item.answer))
  }

  function advance() {
    if (index === items.length - 1) addSession(GAME_ID, { date: new Date().toISOString(), correct: right, wrongAttempts: items.length - right, skipped: 0, total: items.length, timeMs: Date.now() - startedAt })
    setIndex(index + 1)
    window.scrollTo(0, 0)
  }

  const mark = (item: Prepared) => <LearntButton on={!!records[item.q.id]?.m} onToggle={() => setRecords(setQuestionLearnt(item.q, topic.id, !records[item.q.id]?.m))} />
  const ruleTitle = (item: Prepared) => topic.rules.find((r) => r.id === item.q.rule)?.title

  if (finished) {
    const good = right / items.length >= 0.7
    return (
      <div className="mx-auto max-w-2xl px-4 py-10">
        <section className={`text-center ${card}`}>
          <p className="text-5xl font-extrabold text-slate-900 dark:text-slate-100">
            {right} / {items.length}
          </p>
          <p className="mt-2 text-slate-600 dark:text-slate-400">{good ? 'Good work. If the rules feel clear, mark the chapter as learnt.' : 'Read the reasons below, look at those rules again, then try a new set.'}</p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <button type="button" onClick={onNew} disabled={loading} className={good && !learnt ? greyBtn : primaryBtn}>
              {loading ? 'Writing and checking…' : '✨ New AI questions'}
            </button>
            <button type="button" aria-pressed={learnt} onClick={() => setLearnt(!!setTopicLearnt(topic.id, !learnt)[topic.id])} className={good && !learnt ? primaryBtn : greyBtn}>
              {learnt ? '✓ Chapter learnt' : 'Mark chapter as learnt'}
            </button>
            <Link to={pathsOf(topic.id).lesson} className={greyBtn}>
              Back to the lesson
            </Link>
            <button type="button" onClick={onLeave} className={greyBtn}>
              More practice
            </button>
          </div>
          {error && (
            <p role="alert" className="mt-3 text-sm text-rose-600 dark:text-rose-400">
              {error}
            </p>
          )}
        </section>
        <h2 className={`mt-8 ${heading}`}>Your answers</h2>
        <div className="mt-3 space-y-4">
          {items.map((item, i) => (
            <section key={item.q.id} className={card}>
              <div className="mb-3 flex items-center justify-between gap-3">
                <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                  {picks[i] === item.answer ? '✅' : '❌'} Question {i + 1}
                </span>
                {mark(item)}
              </div>
              <QuestionView item={item} picked={picks[i]} onPick={() => {}} />
              <p className="mt-3 text-slate-700 dark:text-slate-300">{item.q.why}</p>
            </section>
          ))}
        </div>
      </div>
    )
  }

  const item = items[index]
  const picked = picks[index]
  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="flex items-center justify-between text-sm">
        <button type="button" onClick={onLeave} className="text-slate-400 hover:text-slate-600 dark:text-slate-500">
          ← Stop
        </button>
        <span className="font-semibold text-slate-600 dark:text-slate-300">
          {index + 1} of {items.length}
        </span>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
        <div className="h-full bg-indigo-500 transition-all" style={{ width: `${(index / items.length) * 100}%` }} />
      </div>
      <section className={`mt-5 ${card}`}>
        <QuestionView item={item} picked={picked} onPick={pick} />
        {picked !== null && (
          <div className="mt-5" aria-live="polite">
            <p className={`font-bold ${picked === item.answer ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>{picked === item.answer ? 'Correct' : 'Not quite'}</p>
            <p className="mt-1 leading-relaxed text-slate-700 dark:text-slate-300">{item.q.why}</p>
            {ruleTitle(item) && <p className={`mt-2 ${quiet}`}>Rule: {ruleTitle(item)}</p>}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              {mark(item)}
              <button type="button" onClick={advance} className={primaryBtn} autoFocus>
                {index === items.length - 1 ? 'See result' : 'Next question'}
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
