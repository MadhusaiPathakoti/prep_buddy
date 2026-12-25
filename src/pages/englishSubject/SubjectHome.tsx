import { useState } from 'react'
import { Link } from 'react-router-dom'
import { EXAM_TOPICS, GRAMMAR_TOPICS, TOPICS } from '../../data/englishSubject'
import { ERRORS_STUDIED, EVIDENCE, EXAMS_COVERED, PAPERS_STUDIED, SHIFTS_STUDIED } from '../../data/englishSubject/research'
import type { Topic } from '../../data/englishSubject/types'
import { learntTopics, statsByTopic, type TopicStats } from '../../lib/englishSubject/progress'
import { CONFUSING_TOPIC } from '../../lib/englishSubject/confusing'
import { TAG_TOPIC } from '../../lib/englishSubject/tagGame'
import { BASE, card, greyBtn, heading, PriorityChip, primaryBtn, quiet } from './shared'

export default function SubjectHome() {
  const [learnt] = useState(learntTopics)
  const [stats] = useState(statsByTopic)
  const learntCount = TOPICS.filter((t) => learnt[t.id]).length
  const done = Object.values(stats).reduce((n, s) => n + s.done, 0)
  const next = TOPICS.find((t) => !learnt[t.id])

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <Link to="/english" className="text-sm text-slate-400 hover:text-slate-600 dark:text-slate-500">
        ← English
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">Learn English</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">Open a chapter, learn its rules in simple words, practise exam-style questions, mark it as learnt, then revise it in the game.</p>

      <section className={`mt-6 ${card}`}>
        <div className="flex flex-wrap items-center gap-4">
          <div className="min-w-0 flex-1 basis-60">
            <h2 className={heading}>
              {learntCount} of {TOPICS.length} chapters learnt
            </h2>
            <p className={`mt-1 ${quiet}`}>{done === 0 ? 'No questions practised yet.' : `${done} ${done === 1 ? 'question' : 'questions'} practised.`}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {next && (
              <Link to={`${BASE}/${next.id}`} className={learntCount ? greyBtn : primaryBtn}>
                {learntCount ? 'Next' : 'Start'}: {next.title}
              </Link>
            )}
            {(learntCount > 0 || done > 0) && (
              <Link to={`${BASE}/game`} className={primaryBtn}>
                🎮 Revision game
              </Link>
            )}
            <Link to={`${BASE}/${TAG_TOPIC}/game`} className={greyBtn}>
              🎯 Question tag game
            </Link>
            <Link to={`${BASE}/${CONFUSING_TOPIC}/daily`} className={greyBtn}>
              📅 10 confusing pairs a day
            </Link>
          </div>
        </div>
        <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
          <div className="h-full bg-emerald-500 transition-all" style={{ width: `${(learntCount / TOPICS.length) * 100}%` }} />
        </div>
      </section>

      <TopicGroup title="Grammar chapters" note="The rules behind error detection, sentence improvement, fillers and cloze. Most asked first." topics={GRAMMAR_TOPICS} learnt={learnt} stats={stats} />
      <TopicGroup title="Question-type chapters" note="How each kind of question works and a fixed way to solve it. Most asked first." topics={EXAM_TOPICS} learnt={learnt} stats={stats} />

      <details className={`mt-10 ${card}`}>
        <summary className="cursor-pointer font-semibold text-slate-800 dark:text-slate-200">How these chapters were chosen</summary>
        <div className="mt-3 space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          <p>Exams covered: {EXAMS_COVERED}.</p>
          <p>
            We counted question types in published analyses of {SHIFTS_STUDIED} exam shifts (2023 to early 2026), and the grammar rule behind {ERRORS_STUDIED} errors in {PAPERS_STUDIED} memory-based papers (2024 to 2026).
          </p>
          <p>The banks do not publish these numbers. They come from coaching sites and candidates’ memory, and most of the grammar errors come from Mains papers. Use them to decide what to study first, not as exact marks.</p>
        </div>
      </details>
    </div>
  )
}

function TopicGroup({ title, note, topics, learnt, stats }: { title: string; note: string; topics: Topic[]; learnt: Record<string, string>; stats: Record<string, TopicStats> }) {
  return (
    <section className="mt-10">
      <h2 className={heading}>{title}</h2>
      <p className={`mt-1 ${quiet}`}>{note}</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {topics.map((t) => {
          const s = stats[t.id]
          return (
            <Link key={t.id} to={`${BASE}/${t.id}`} className={`flex flex-col transition hover:-translate-y-0.5 hover:shadow-md ${card}`}>
              <div className="flex items-start justify-between gap-3">
                <span className="text-2xl" aria-hidden="true">
                  {t.icon}
                </span>
                {learnt[t.id] ? <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">✓ Learnt</span> : <PriorityChip priority={EVIDENCE[t.id].priority} />}
              </div>
              <h3 className="mt-2 text-lg font-bold text-slate-900 dark:text-slate-100">{t.title}</h3>
              <p className={`mt-1 flex-1 ${quiet}`}>{t.summary}</p>
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                Seen in: {EVIDENCE[t.id].seen}
                {s.done > 0 && (
                  <span className="mt-1 block font-semibold text-emerald-700 dark:text-emerald-400">
                    {s.right} of {s.done} practised questions right
                  </span>
                )}
              </p>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
