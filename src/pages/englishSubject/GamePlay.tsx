import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { topicById } from '../../data/englishSubject'
import { LIVES, pointsFor, secondsFor, type Round } from '../../lib/englishSubject/game'
import { recordAnswer } from '../../lib/englishSubject/progress'
import { addSession } from '../../lib/storage'
import { BASE, card, greyBtn, heading, PairCard, primaryBtn, QuestionView, quiet } from './shared'

/** What the player did in the current round; choice -1 means the time ran out. */
interface Answer {
  choice: number
  ok: boolean
  points: number
}

interface PlayProps {
  rounds: Round[]
  timed: boolean
  /** Where the session history is kept. */
  gameId: string
  /** The result list: one line per chapter, or per rule for a game about one chapter. */
  groupBy?: 'topic' | 'rule'
  /** Called once when the game ends, with the rounds played and whether each was right. */
  onFinish?: (rounds: Round[], right: boolean[]) => void
  onAgain: () => void
  onExit: () => void
}

/** The playing screen shared by the revision game, the question tag game and the verb forms game: lives, timer, points, then the result. */
export default function GamePlay({ rounds, timed, gameId, groupBy = 'topic', onFinish, onAgain, onExit }: PlayProps) {
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Answer[]>([])
  const [over, setOver] = useState(false)
  const [startedAt] = useState(() => Date.now())
  const round = rounds[index]
  const total = secondsFor(round)
  const [left, setLeft] = useState(total)
  const answer = answers[index]
  const lost = answers.filter((a) => !a.ok).length
  const score = answers.reduce((n, a) => n + a.points, 0)
  let streak = 0
  for (let i = answers.length - 1; i >= 0 && answers[i].ok; i--) streak++

  const respond = useCallback(
    (choice: number, ok: boolean) => {
      if (answers[index]) return
      const points = ok ? pointsFor(streak, timed ? left : 0, timed ? total : 0) : 0
      setAnswers([...answers, { choice, ok, points }])
      if (round.kind === 'exam' && !round.generated) recordAnswer(round.item.q, round.topicId, ok)
    },
    [answers, index, left, round, streak, timed, total],
  )

  useEffect(() => {
    if (!timed || answer || over) return
    const timer = setTimeout(() => (left <= 1 ? respond(-1, false) : setLeft(left - 1)), 1000)
    return () => clearTimeout(timer)
  }, [timed, answer, over, left, respond])

  function next() {
    if (lost >= LIVES || index === rounds.length - 1) {
      const correct = answers.filter((a) => a.ok).length
      addSession(gameId, { date: new Date().toISOString(), correct, wrongAttempts: lost, skipped: 0, total: answers.length, timeMs: Date.now() - startedAt })
      onFinish?.(
        rounds.slice(0, answers.length),
        answers.map((a) => a.ok),
      )
      setOver(true)
    } else {
      setLeft(secondsFor(rounds[index + 1]))
      setIndex(index + 1)
    }
    window.scrollTo(0, 0)
  }

  if (over) return <Result rounds={rounds.slice(0, answers.length)} answers={answers} score={score} outOfLives={lost >= LIVES} groupBy={groupBy} onAgain={onAgain} onExit={onExit} />

  const topic = topicById(round.topicId)
  const ruleTitle = topic?.rules.find((r) => r.id === round.ruleId)?.title
  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="flex items-center justify-between gap-3 text-sm font-semibold text-slate-600 dark:text-slate-300">
        <button type="button" onClick={onExit} className="font-normal text-slate-400 hover:text-slate-600 dark:text-slate-500">
          ← Quit
        </button>
        <span aria-label={`${LIVES - lost} lives left`}>{'❤️'.repeat(LIVES - lost) + '🤍'.repeat(lost)}</span>
        <span>
          {score} points{streak >= 2 && ` · 🔥 ${streak}`}
        </span>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
        <div className={`h-full transition-all ${timed && !answer && left <= 5 ? 'bg-rose-500' : 'bg-indigo-500'}`} style={{ width: `${timed ? (left / total) * 100 : (index / rounds.length) * 100}%` }} />
      </div>
      <div className={`mt-2 flex justify-between ${quiet}`}>
        <span>
          Round {index + 1} of {rounds.length} · {topic?.title}
        </span>
        {timed && <span className="tabular-nums">{left}s</span>}
      </div>

      <section className={`mt-4 ${card}`}>
        <RoundView round={round} answer={answer} onAnswer={respond} />
        {answer && (
          <div className="mt-5" aria-live="polite">
            <p className={`font-bold ${answer.ok ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
              {answer.ok ? `Correct · +${answer.points}` : answer.choice === -1 ? 'Time is up' : 'Not quite'}
              {!answer.ok && lost >= LIVES && ' · No lives left'}
            </p>
            {round.kind === 'exam' ? (
              <p className="mt-1 leading-relaxed text-slate-700 dark:text-slate-300">{round.item.q.why}</p>
            ) : (
              <div className="mt-2">
                <PairCard pair={round.pair} />
              </div>
            )}
            {ruleTitle && <p className={`mt-2 ${quiet}`}>Rule: {ruleTitle}</p>}
            <button type="button" onClick={next} className={`mt-4 w-full ${primaryBtn}`} autoFocus>
              {lost >= LIVES || index === rounds.length - 1 ? 'See result' : 'Next round'}
            </button>
          </div>
        )}
      </section>
    </div>
  )
}

function RoundView({ round, answer, onAnswer }: { round: Round; answer?: Answer; onAnswer: (choice: number, ok: boolean) => void }) {
  if (round.kind === 'exam') {
    const { item } = round
    return <QuestionView item={item} picked={answer ? answer.choice : null} onPick={(i) => onAnswer(i, i === item.answer)} />
  }
  if (round.kind === 'judge') {
    return (
      <div>
        <p className={`font-semibold ${quiet}`}>Is this sentence correct?</p>
        <p className="mt-3 text-xl leading-relaxed text-slate-900 dark:text-slate-100">{round.sentence}</p>
        {!answer && (
          <div className="mt-5 grid grid-cols-2 gap-3">
            <button type="button" onClick={() => onAnswer(1, round.isRight)} className="rounded-xl bg-emerald-600 px-4 py-3 font-semibold text-white transition hover:bg-emerald-500">
              ✓ Correct
            </button>
            <button type="button" onClick={() => onAnswer(0, !round.isRight)} className="rounded-xl bg-rose-600 px-4 py-3 font-semibold text-white transition hover:bg-rose-500">
              ✗ Incorrect
            </button>
          </div>
        )}
      </div>
    )
  }
  return (
    <div>
      <p className={`font-semibold ${quiet}`}>This sentence has a mistake. Tap the wrong word.</p>
      <div className="mt-3 flex flex-wrap gap-1.5 text-xl">
        {round.words.map((w, i) => (
          <button
            key={i}
            type="button"
            disabled={!!answer}
            onClick={() => onAnswer(i, w.changed)}
            className={[
              'rounded-lg px-2 py-1 text-slate-900 transition dark:text-slate-100',
              !answer ? 'bg-slate-100 hover:bg-indigo-100 dark:bg-slate-700 dark:hover:bg-indigo-500/30' : w.changed ? 'bg-emerald-200 dark:bg-emerald-500/40' : i === answer.choice ? 'bg-rose-200 dark:bg-rose-500/40' : 'bg-slate-50 dark:bg-slate-700/50',
            ].join(' ')}
          >
            {w.word}
          </button>
        ))}
      </div>
    </div>
  )
}

function Result({ rounds, answers, score, outOfLives, groupBy, onAgain, onExit }: { rounds: Round[]; answers: Answer[]; score: number; outOfLives: boolean; groupBy: 'topic' | 'rule'; onAgain: () => void; onExit: () => void }) {
  const right = answers.filter((a) => a.ok).length
  const groups = new Map<string, { title?: string; topicId: string; right: number; total: number }>()
  rounds.forEach((r, i) => {
    const topic = topicById(r.topicId)
    const key = groupBy === 'rule' ? (r.ruleId ?? '') : r.topicId
    const s = groups.get(key) ?? { title: groupBy === 'rule' ? topic?.rules.find((x) => x.id === key)?.title : topic?.title, topicId: r.topicId, right: 0, total: 0 }
    groups.set(key, { ...s, right: s.right + Number(answers[i].ok), total: s.total + 1 })
  })
  const missed = rounds.filter((_, i) => !answers[i].ok)
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <section className={`text-center ${card}`}>
        <p className={quiet}>{outOfLives ? 'Out of lives' : 'Game complete'}</p>
        <p className="mt-1 text-5xl font-extrabold text-slate-900 dark:text-slate-100">{score}</p>
        <p className="mt-1 text-slate-600 dark:text-slate-400">
          points, with {right} of {rounds.length} right
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <button type="button" onClick={onAgain} className={primaryBtn}>
            Play again
          </button>
          <button type="button" onClick={onExit} className={greyBtn}>
            Change settings
          </button>
          <Link to={BASE} className={greyBtn}>
            All chapters
          </Link>
        </div>
      </section>
      <section className={`mt-6 ${card}`}>
        <h2 className={heading}>{groupBy === 'rule' ? 'By rule' : 'By chapter'}</h2>
        <ul className="mt-3 divide-y divide-slate-100 dark:divide-slate-700">
          {[...groups].map(([id, s]) => (
            <li key={id} className="flex items-center justify-between gap-3 py-2.5">
              <Link to={`${BASE}/${s.topicId}`} className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
                {s.title}
              </Link>
              <span className={quiet}>
                {s.right} of {s.total} right
              </span>
            </li>
          ))}
        </ul>
      </section>
      {missed.length > 0 && (
        <>
          <h2 className={`mt-8 ${heading}`}>Look at these again</h2>
          <div className="mt-3 space-y-4">
            {missed.map((r) =>
              r.kind === 'exam' ? (
                <section key={r.id} className={card}>
                  <QuestionView item={r.item} picked={null} revealed onPick={() => {}} />
                  <p className="mt-3 text-slate-700 dark:text-slate-300">{r.item.q.why}</p>
                </section>
              ) : (
                <PairCard key={r.id} pair={r.pair} />
              ),
            )}
          </div>
        </>
      )}
    </div>
  )
}
