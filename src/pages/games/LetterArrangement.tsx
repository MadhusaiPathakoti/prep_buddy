import { useState } from 'react'
import { Link } from 'react-router-dom'
import LetterArrangementRunner from '../../components/LetterArrangementRunner'
import TipsCard from '../../components/TipsCard'
import { applyRule, generateArrangementQuestions, RULE_TEXT, type ArrDifficulty, type ArrQuestion, type ArrRule, type ArrType } from '../../lib/letterArrangement'

const COUNTS = [10, 15, 20, 30]

const DIFFICULTIES: { id: ArrDifficulty; label: string; description: string }[] = [
  { id: 'easy', label: 'Easy', description: '5-6 letters' },
  { id: 'medium', label: 'Medium', description: '7-8 letters' },
  { id: 'hard', label: 'Hard', description: '9-12 letters' },
  { id: 'mixed', label: 'Mixed', description: 'a blend of all three' },
]

const TYPES: { id: ArrType; label: string; description?: string }[] = [
  { id: 'mixed', label: 'All three rules' },
  { id: 'sort', label: 'Alphabetical order', description: 'Z to A, sometimes A to Z' },
  { id: 'pairs', label: 'Neighbours swapped', description: '1st↔2nd, 3rd↔4th …' },
  { id: 'ends', label: 'Ends swapped', description: '1st↔last, 2nd↔2nd last …' },
]

const EXAMPLE_WORD = 'IMMEDIATE'
const EXAMPLES: { rule: ArrRule; title: string }[] = [
  { rule: 'sortDesc', title: 'Reverse alphabetical order (Z to A)' },
  { rule: 'pairs', title: 'First and second letters interchanged, third and fourth, and so on' },
  { rule: 'ends', title: 'First letter interchanged with the last, second with the second last, and so on' },
]

/** The three rules on one word. The answers come from the game's own engine, so the example can never disagree with the rules. */
function WorkedExample() {
  const cell = 'px-1.5 py-0.5 text-center font-mono'
  const row = (word: string, hi?: Set<number>) => (
    <tr>
      {word.split('').map((ch, i) => (
        <td key={i} className={[cell, 'text-base font-bold', hi?.has(i) ? 'text-indigo-600 dark:text-indigo-300' : 'text-slate-800 dark:text-slate-100'].join(' ')}>
          {ch}
        </td>
      ))}
    </tr>
  )
  const sorted = applyRule(EXAMPLE_WORD, 'sortDesc')
  return (
    <div className="rounded-2xl bg-white/70 p-4 dark:bg-slate-900/40">
      <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">Worked example — {EXAMPLE_WORD}</p>
      <ul className="mt-2 space-y-3 text-sm text-slate-700 dark:text-slate-300">
        {EXAMPLES.map((e) => {
          const ans = applyRule(EXAMPLE_WORD, e.rule)
          return (
            <li key={e.rule}>
              <b>{e.title}</b> → <span className="font-mono font-bold">{ans}</span>
              <div className="mt-1 overflow-x-auto">
                <table className="text-xs">
                  <tbody>
                    {row(EXAMPLE_WORD)}
                    {row(ans)}
                  </tbody>
                </table>
              </div>
            </li>
          )
        })}
      </ul>
      <p className="mt-3 text-sm text-slate-700 dark:text-slate-300">
        For Z to A: the letters of {EXAMPLE_WORD} are A D E E I I M M T. Take them from the end: T, M M, I I, E E, D, A → <span className="font-mono font-bold">{sorted}</span>.
      </p>
    </div>
  )
}

export default function LetterArrangement() {
  const [difficulty, setDifficulty] = useState<ArrDifficulty>('medium')
  const [type, setType] = useState<ArrType>('mixed')
  const [count, setCount] = useState(10)
  const [questions, setQuestions] = useState<ArrQuestion[] | null>(null)
  const [sessionKey, setSessionKey] = useState(0)

  function begin() {
    setQuestions(generateArrangementQuestions(difficulty, type, count))
    setSessionKey((k) => k + 1)
  }

  if (questions) {
    return <LetterArrangementRunner key={sessionKey} gameId="letter-arrangement" questions={questions} onExit={() => setQuestions(null)} onRestart={begin} />
  }

  const pill = (active: boolean) =>
    ['rounded-lg px-4 py-2 text-sm font-semibold transition', active ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200'].join(' ')
  const hint = (active: boolean) => ['ml-1.5 font-normal', active ? 'text-indigo-100' : 'text-slate-400 dark:text-slate-500'].join(' ')

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Link to="/reasoning" className="text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600">
        ← Reasoning
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">Letter Arrangement</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">
        A word and a rule: arrange its letters in reverse alphabetical order, swap neighbours in pairs, or swap the ends inwards. <b>Type the new word</b> — no options to choose from, so you have to build it letter by letter.
      </p>
      <Link to="/study/reasoning/letter-arrangement" className="mt-3 inline-block text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
        📖 Study guide: shortcuts and worked examples →
      </Link>

      <TipsCard
        title="How to type the new word fast"
        example={<WorkedExample />}
        sections={[
          {
            heading: 'How the game works',
            points: [
              <>
                You see a word and one rule. <b>Type the whole new word</b> in capitals; it is checked the moment you have typed as many letters as the word has (or press Enter). A wrong word counts as a mistake and clears the box; Skip shows the answer.
              </>,
              <>
                Every rule gives exactly one answer, and every answer is made of the same letters as the word — so you can always check your count of letters at the end.
              </>,
            ],
          },
          {
            heading: 'Reverse alphabetical order (Z to A)',
            points: [
              <>
                <b>Do not sort by comparing pairs.</b> Scan the word for the letter nearest the end of the alphabet, write all copies of it, then the next one down, and so on. Tick each letter off the word as it goes into your answer.
              </>,
              <>
                <b>Repeated letters stay together</b> (IMMEDIATE has two M, two I, two E: TMMIIEEDA). A to Z works the same way from the other end.
              </>,
              <>
                <b>Check the length:</b> the answer must have as many letters as the word.
              </>,
            ],
          },
          {
            heading: 'First and second interchanged, third and fourth, and so on',
            points: [
              <>
                <b>Cut the word into pairs from the left</b> and turn each pair round: IM ME DI AT E → MI EM ID TA E.
              </>,
              <>
                <b>An odd-length word leaves its last letter alone</b> — it has no partner.
              </>,
            ],
          },
          {
            heading: 'First with last, second with second last, and so on',
            points: [
              <>
                <b>This is the word written backwards.</b> Read it from the last letter to the first: IMMEDIATE → ETAIDEMMI.
              </>,
              <>
                In an odd-length word the middle letter stays where it is — and writing the word backwards already does that.
              </>,
            ],
          },
        ]}
      />

      <div className="mt-8 rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
        <h2 className="font-semibold text-slate-800 dark:text-slate-200">Word length</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {DIFFICULTIES.map((d) => (
            <button key={d.id} onClick={() => setDifficulty(d.id)} className={pill(difficulty === d.id)}>
              {d.label}
              <span className={hint(difficulty === d.id)}>({d.description})</span>
            </button>
          ))}
        </div>

        <h2 className="mt-6 font-semibold text-slate-800 dark:text-slate-200">Rule</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {TYPES.map((t) => (
            <button key={t.id} onClick={() => setType(t.id)} className={pill(type === t.id)}>
              {t.label}
              {t.description && <span className={hint(type === t.id)}>({t.description})</span>}
            </button>
          ))}
        </div>
        {type !== 'mixed' && <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">"If {RULE_TEXT[type === 'sort' ? 'sortDesc' : type]}…"</p>}

        <h2 className="mt-6 font-semibold text-slate-800 dark:text-slate-200">Number of questions</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {COUNTS.map((c) => (
            <button key={c} onClick={() => setCount(c)} className={pill(count === c)}>
              {c}
            </button>
          ))}
        </div>

        <button onClick={begin} className="mt-8 w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-500 active:scale-[0.99]">
          Start · {difficulty} · {count} questions
        </button>
      </div>
    </div>
  )
}
