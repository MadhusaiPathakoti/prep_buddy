import { useState } from 'react'
import { pillClass } from '../../lib/grammarUi'
import { defaultFilter, filterPool, type PoolFilter } from '../../lib/myWords/pool'
import { buildQuestion, fillFor, shuffle, type MyQuestion } from '../../lib/myWords/questions'
import { getReviews } from '../../lib/myWords/review'
import { CountPicker, FailedNote, Loading, NoWords, Page, PoolPicker, card, primaryBtn } from './shared'
import MyQuizRunner from './MyQuizRunner'
import { useMyWords } from './useMyWords'

const GAME_ID = 'my-words-fill'
const COUNTS = [5, 10, 15, 20]

type Order = 'random' | 'weak'

export default function FillBlank() {
  const { words, failed } = useMyWords()
  const [filter, setFilter] = useState<PoolFilter | null>(null)
  const [count, setCount] = useState(10)
  const [typing, setTyping] = useState(false)
  const [order, setOrder] = useState<Order>('random')
  const [questions, setQuestions] = useState<MyQuestion[] | null>(null)
  const [round, setRound] = useState(0)

  const f = filter ?? (words ? defaultFilter(words) : null)
  const pool = words && f ? filterPool(words, f) : []
  // only words with an example sentence that really uses them can be blanked
  const fillable = pool.filter((w) => fillFor(w))

  function start() {
    if (!words) return
    const reviews = getReviews()
    const ordered =
      order === 'weak'
        ? [...fillable].sort((a, b) => {
            const ra = reviews[a.key]
            const rb = reviews[b.key]
            const tier = (r: typeof ra) => (!r ? 1 : r.last === 'wrong' ? 0 : 2)
            return tier(ra) - tier(rb) || (ra?.box ?? 0) - (rb?.box ?? 0)
          })
        : shuffle(fillable)
    const qs = ordered
      .slice(0, count)
      .map((w) => buildQuestion(w, 'fill', words))
      .filter((q): q is MyQuestion => !!q)
    setQuestions(shuffle(qs))
    setRound((r) => r + 1)
  }

  if (questions && questions.length > 0) {
    return <MyQuizRunner key={round} gameId={GAME_ID} title="Fill the Blank" typing={typing} questions={questions} onExit={() => setQuestions(null)} onRestart={start} />
  }

  return (
    <Page title="Fill the Blank" intro="A sentence with one of your words taken out. Pick the word that fits, or type it from memory, the way exams test whether you can use a word, not just recognise it.">
      {!words || !f ? (
        <Loading />
      ) : words.length === 0 ? (
        <NoWords />
      ) : (
        <div className={`mt-6 ${card}`}>
          <FailedNote failed={failed} />
          <PoolPicker words={words} filter={f} onChange={setFilter} />
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{fillable.length} of them have an example sentence to blank out.</p>

          <h2 className="mt-6 font-semibold text-slate-800 dark:text-slate-200">How to answer</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            <button onClick={() => setTyping(false)} className={pillClass(!typing)}>
              Pick from 4
            </button>
            <button onClick={() => setTyping(true)} className={pillClass(typing)}>
              ⌨️ Type it
            </button>
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{typing ? 'Harder: type the word, with its first letter and length as a hint. The base form or the form the sentence uses both count.' : 'Four of your words; one fits.'}</p>

          <h2 className="mt-6 font-semibold text-slate-800 dark:text-slate-200">Ask first</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            <button onClick={() => setOrder('random')} className={pillClass(order === 'random')}>
              Random
            </button>
            <button onClick={() => setOrder('weak')} className={pillClass(order === 'weak')}>
              Weakest first
            </button>
          </div>

          <CountPicker value={count} options={COUNTS} onChange={setCount} />

          <button onClick={start} disabled={fillable.length === 0} className={`mt-8 ${primaryBtn}`}>
            {fillable.length === 0 ? 'No sentences to blank out in this choice' : `Start · ${Math.min(count, fillable.length)} sentences`}
          </button>
        </div>
      )}
    </Page>
  )
}
