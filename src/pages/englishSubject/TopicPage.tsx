import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { topicById, TOPICS } from '../../data/englishSubject'
import { EVIDENCE } from '../../data/englishSubject/research'
import type { LessonRule, Pair, Topic } from '../../data/englishSubject/types'
import { fetchExamples } from '../../lib/englishSubject/api'
import { learntTopics, setTopicLearnt, statsByTopic } from '../../lib/englishSubject/progress'
import { TAG_TOPIC } from '../../lib/englishSubject/tagGame'
import { VERB_TOPIC } from '../../lib/englishSubject/verbGame'
import { pathsOf } from '../../lib/englishSubject/paths'
import { Rich } from '../../study/StudyBlocks'
import NotFound from '../NotFound'
import { BASE, card, greyBtn, heading, PairCard, primaryBtn, PriorityChip, quiet } from './shared'

/** `topicId` is given by a lesson with its own section; otherwise the chapter comes from the address. */
export default function TopicPage({ topicId }: { topicId?: string }) {
  const { topic: param = '' } = useParams()
  const id = topicId ?? param
  const topic = topicById(id)
  return topic ? <Chapter key={id} topic={topic} /> : <NotFound />
}

function Chapter({ topic }: { topic: Topic }) {
  const [learnt, setLearnt] = useState(() => !!learntTopics()[topic.id])
  const [stats] = useState(() => statsByTopic()[topic.id])
  const paths = pathsOf(topic.id)
  const index = TOPICS.indexOf(topic) // -1 for a lesson with its own section
  const prev = TOPICS[index - 1]
  const next = index < 0 ? undefined : TOPICS[index + 1]
  const evidence = EVIDENCE[topic.id]
  const jump = (target: string) => document.getElementById(target)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  const actions = (
    <div className="flex flex-wrap gap-2">
      <Link to={paths.practice} className={primaryBtn}>
        ✏️ Practise questions
      </Link>
      {topic.id === TAG_TOPIC && (
        <Link to={`${BASE}/${TAG_TOPIC}/game`} className={primaryBtn}>
          🎯 Tag game
        </Link>
      )}
      {topic.id === VERB_TOPIC && (
        <>
          <Link to={`${BASE}/${VERB_TOPIC}/list`} className={primaryBtn}>
            📋 List of verbs
          </Link>
          <Link to={`${BASE}/${VERB_TOPIC}/game`} className={primaryBtn}>
            🎯 Verb forms game
          </Link>
        </>
      )}
      <button type="button" aria-pressed={learnt} onClick={() => setLearnt(!!setTopicLearnt(topic.id, !learnt)[topic.id])} className={learnt ? 'rounded-xl bg-emerald-100 px-4 py-2.5 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300' : greyBtn}>
        {index < 0 ? (learnt ? '✓ Rules learnt' : 'Mark rules as learnt') : learnt ? '✓ Chapter learnt' : 'Mark chapter as learnt'}
      </button>
      {learnt && index >= 0 && (
        <Link to={`${BASE}/game?topic=${topic.id}`} className={greyBtn}>
          🎮 Revise in the game
        </Link>
      )}
    </div>
  )

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link to={paths.home} className="text-sm text-slate-400 hover:text-slate-600 dark:text-slate-500">
        ← {paths.homeLabel}
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">
        <span aria-hidden="true">{topic.icon}</span> {topic.title}
      </h1>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <PriorityChip priority={evidence.priority} />
        <span className={quiet}>Seen in: {evidence.seen}</span>
      </div>
      <div className="mt-5">{actions}</div>
      {stats.done > 0 && (
        <p className={`mt-3 ${quiet}`}>
          You got {stats.right} of {stats.done} practised questions right{stats.marked > 0 && `, and marked ${stats.marked} as learnt`}.
        </p>
      )}

      <section className={`mt-8 ${card}`}>
        <h2 className={heading}>The idea in simple words</h2>
        {topic.idea.map((p, i) => (
          <p key={i} className="mt-3 leading-relaxed text-slate-700 dark:text-slate-300">
            <Rich text={p} />
          </p>
        ))}
      </section>

      <section className="mt-6 rounded-3xl bg-indigo-50 p-5 ring-1 ring-indigo-100 dark:bg-indigo-500/10 dark:ring-indigo-500/20 sm:p-6">
        <h2 className="text-xl font-bold text-indigo-900 dark:text-indigo-200">Quick method: {topic.method.name}</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 leading-relaxed text-slate-700 marker:font-bold marker:text-indigo-500 dark:text-slate-300">
          {topic.method.steps.map((s, i) => (
            <li key={i}>
              <Rich text={s} />
            </li>
          ))}
        </ol>
      </section>

      {topic.table && (
        <section className="mt-8">
          <h2 className={heading}>{topic.table.title}</h2>
          <div className="mt-3 overflow-x-auto rounded-2xl bg-white ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-left dark:bg-slate-900/40">
                  {topic.table.head.map((h, i) => (
                    <th key={i} className="px-3 py-2.5 font-semibold text-slate-600 dark:text-slate-300">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {topic.table.rows.map((row, r) => (
                  <tr key={r} className="border-t border-slate-100 dark:border-slate-700">
                    {row.map((c, i) => (
                      <td key={i} className="px-3 py-2 align-top text-slate-700 dark:text-slate-300">
                        <Rich text={c} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section className="mt-10">
        <h2 className={heading}>{topic.group === 'grammar' ? `The ${topic.rules.length} rules` : `The ${topic.rules.length} things to master`}</h2>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {topic.rules.map((r, i) => (
            <button key={r.id} type="button" onClick={() => jump(`rule-${r.id}`)} className="rounded-full bg-white px-3 py-1.5 text-left text-xs font-medium text-slate-600 ring-1 ring-slate-200 transition hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700">
              {i + 1}. {r.title}
            </button>
          ))}
        </div>
        <div className="mt-5 space-y-6">
          {topic.rules.map((r, i) => (
            <RuleSection key={r.id} topic={topic} rule={r} number={i + 1} />
          ))}
        </div>
      </section>

      <section className={`mt-10 ${card}`}>
        <h2 className={heading}>How the exam asks it</h2>
        <dl className="mt-3 space-y-3">
          {topic.asked.map((a) => (
            <div key={a.type}>
              <dt className="font-semibold text-slate-800 dark:text-slate-200">{a.type}</dt>
              <dd className="text-slate-600 dark:text-slate-400">{a.how}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className={`mt-6 ${card}`}>
        <h2 className={heading}>Trap sheet for the last minute</h2>
        <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-700">
          {topic.traps.map(([clue, check]) => (
            <div key={clue} className="grid gap-x-4 py-2.5 sm:grid-cols-2">
              <span className="font-semibold text-slate-800 dark:text-slate-200">{clue}</span>
              <span className="text-slate-600 dark:text-slate-400">{check}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <p className="mb-3 font-semibold text-slate-800 dark:text-slate-200">Read it all? Test yourself, then mark it as learnt.</p>
        {actions}
      </section>

      <nav className="mt-8 flex justify-between gap-3 text-sm">
        {prev ? (
          <Link to={`${BASE}/${prev.id}`} className={greyBtn}>
            ← {prev.title}
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link to={`${BASE}/${next.id}`} className={`text-right ${greyBtn}`}>
            {next.title} →
          </Link>
        )}
      </nav>
    </div>
  )
}

function RuleSection({ topic, rule, number }: { topic: Topic; rule: LessonRule; number: number }) {
  const [extra, setExtra] = useState<Pair[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const grammar = topic.group === 'grammar'

  async function more() {
    setLoading(true)
    setError('')
    try {
      const pairs = await fetchExamples(topic.id, rule.id)
      setExtra((old) => [...old, ...pairs])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not get examples.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <article id={`rule-${rule.id}`} className={`scroll-mt-4 ${card}`}>
      <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
        {number}. {rule.title}
      </h3>
      <p className="mt-2 leading-relaxed text-slate-700 dark:text-slate-300">
        <Rich text={rule.say} />
      </p>
      {rule.pattern && <p className="mt-3 rounded-xl bg-indigo-50 px-4 py-2.5 font-semibold text-indigo-800 dark:bg-indigo-500/10 dark:text-indigo-200">{rule.pattern}</p>}
      <p className="mt-3 rounded-xl bg-amber-50 px-4 py-2.5 text-sm text-slate-700 dark:bg-amber-500/10 dark:text-slate-300">
        <b className="text-amber-900 dark:text-amber-200">Exam trap: </b>
        {rule.trap}
      </p>
      <div className="mt-4 space-y-3">
        {[...rule.pairs, ...extra].map((p, i) => (
          <PairCard key={i} pair={p} labels={topic.pairLabels} highlight={grammar} />
        ))}
      </div>
      {grammar && (
        <div className="mt-3" aria-live="polite">
          <button type="button" onClick={more} disabled={loading} className="text-sm font-semibold text-indigo-600 hover:underline disabled:opacity-60 dark:text-indigo-400">
            {loading ? 'Writing and checking new examples…' : '✨ More AI examples'}
          </button>
          {error && <p className="mt-1 text-sm text-rose-600 dark:text-rose-400">{error}</p>}
        </div>
      )}
    </article>
  )
}
