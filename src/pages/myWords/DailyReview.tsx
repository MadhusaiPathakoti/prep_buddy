import { useState } from 'react'
import { buildMixedQuestions, type MyQuestion } from '../../lib/myWords/questions'
import { dailyDoneToday, dueWords, getReviews, markDailyDone, pickDaily, pickExtra } from '../../lib/myWords/review'
import { CountPicker, FailedNote, Loading, NoWords, Page, card, primaryBtn } from './shared'
import MyQuizRunner from './MyQuizRunner'
import { useMyWords } from './useMyWords'

const DAILY_GAME_ID = 'my-words-daily'
const SIZES = [10, 15, 20, 30]

export default function DailyReview() {
  const { words, failed } = useMyWords()
  const [size, setSize] = useState(15)
  const [questions, setQuestions] = useState<MyQuestion[] | null>(null)
  const [extra, setExtra] = useState(false)
  const [round, setRound] = useState(0)

  // worked out on every render (cheap), so the counts drop as soon as a round is finished
  const plan = words ? (({ due, fresh }) => ({ due: due.length, fresh: fresh.length }))(dueWords(words, getReviews())) : null

  function start(anyway: boolean) {
    if (!words) return
    const chosen = anyway ? pickExtra(words, size) : pickDaily(words, size)
    setExtra(anyway)
    setQuestions(buildMixedQuestions(chosen, words))
    setRound((r) => r + 1)
  }

  if (questions && questions.length > 0) {
    return (
      <MyQuizRunner
        key={round}
        gameId={DAILY_GAME_ID}
        title={extra ? 'Extra review' : "Today's review"}
        questions={questions}
        restartLabel="Back to Daily Mixed Review"
        onFinish={() => {
          if (!extra) markDailyDone()
        }}
        onExit={() => setQuestions(null)}
        onRestart={() => {
          setQuestions(null)
          setRound((r) => r + 1)
        }}
      />
    )
  }

  const today = plan ? Math.min(size, plan.due + plan.fresh) : 0
  const done = dailyDoneToday()

  return (
    <Page
      title="Daily Mixed Review"
      intro="A short daily round from all your learnt and starred words across every English bank: meanings, fill-the-blank, synonyms, antonyms and Hindi, mixed. Words you get right come back after a longer gap (1, 2, 4, 7, 15, 30 days); words you miss come back tomorrow."
    >
      {!words ? (
        <Loading />
      ) : words.length === 0 ? (
        <NoWords />
      ) : (
        <div className={`mt-6 ${card}`}>
          <FailedNote failed={failed} />
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl bg-rose-50 dark:bg-rose-500/10 p-3">
              <div className="text-2xl font-bold text-rose-600 dark:text-rose-400">{plan?.due ?? 0}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">due for review</div>
            </div>
            <div className="rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 p-3">
              <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">{plan?.fresh ?? 0}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">never reviewed</div>
            </div>
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-900/40 p-3">
              <div className="text-2xl font-bold text-slate-800 dark:text-slate-200">{words.length}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">words in total</div>
            </div>
          </div>

          <CountPicker label="Questions today (at most)" value={size} options={SIZES} onChange={setSize} />

          {today > 0 ? (
            <button onClick={() => start(false)} className={`mt-8 ${primaryBtn}`}>
              Start today's review · {today} question{today === 1 ? '' : 's'}
            </button>
          ) : (
            <div className="mt-8 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 px-4 py-4 text-center">
              <p className="font-semibold text-emerald-800 dark:text-emerald-200">{done ? "🎉 Today's review is done." : '🎉 Nothing is due today.'}</p>
              <p className="mt-1 text-sm text-emerald-700/80 dark:text-emerald-300/80">Come back tomorrow, or review some words early.</p>
              <button onClick={() => start(true)} className={`mt-4 ${primaryBtn}`}>
                Review {Math.min(size, words.length)} words anyway
              </button>
            </div>
          )}
        </div>
      )}
    </Page>
  )
}
