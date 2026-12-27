import { useState } from 'react'
import SolutionQuizGame from '../../components/SolutionQuizGame'
import { COLUMN_SETS } from '../../data/columnMatch'
import { fetchAiSets, savedAiSets } from '../../lib/columnMatchAi'
import { buildColumnQuestion, COLUMN_KEY, columnStats, comboText, FIRST_LABELS, NONE, SECOND_LABELS, type ColumnQuestion } from '../../lib/columnMatch'

export default function ColumnMatch() {
  const [aiSets, setAiSets] = useState(savedAiSets)
  return (
    <SolutionQuizGame
      gameId={COLUMN_KEY}
      title="Match the Columns"
      intro="Join the first parts in Column I to the second parts in Column II so that each makes a correct sentence, then choose the best combination. Sometimes all three match, sometimes only one or two do."
      bank={[...COLUMN_SETS, ...aiSets]}
      buildQuestion={(set) => buildColumnQuestion(set)}
      stats={columnStats}
      more={{
        label: '✨ New AI questions',
        loadingLabel: 'Writing and checking new questions…',
        note: `${aiSets.length ? `${aiSets.length} AI ${aiSets.length === 1 ? 'question is' : 'questions are'} saved in “All questions”. ` : ''}The AI writes new ones and other AI checks look for mistakes, but one can still slip through. It may take up to a minute.`,
        load: async () => {
          const fresh = await fetchAiSets()
          setAiSets(savedAiSets())
          return fresh
        },
      }}
      renderQuestion={(q) => (
        <>
          <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">Which combination makes grammatically correct and meaningful sentences?</p>
          <Columns question={q} />
        </>
      )}
      renderSolution={(q, answer, inReview) => <Solution question={q} answer={answer} showColumns={inReview} />}
    />
  )
}

function Columns({ question }: { question: ColumnQuestion }) {
  const cell = 'w-1/2 border border-slate-300 dark:border-slate-600 px-3 py-2.5 align-top'
  return (
    <table className="w-full table-fixed border-collapse text-left text-sm leading-relaxed text-slate-800 dark:text-slate-200">
      <thead>
        <tr>
          <th className={`${cell} text-center font-semibold`}>Column I</th>
          <th className={`${cell} text-center font-semibold`}>Column II</th>
        </tr>
      </thead>
      <tbody>
        {question.first.map((first, i) => (
          <tr key={first}>
            <td className={cell}>
              <span className="font-semibold">({FIRST_LABELS[i]})</span> {first}
            </td>
            <td className={cell}>
              <span className="font-semibold">({SECOND_LABELS[i]})</span> {question.second[i]}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function Solution({ question, answer, showColumns }: { question: ColumnQuestion; answer: string; showColumns: boolean }) {
  const good = 'font-semibold text-emerald-700 dark:text-emerald-400'
  const bad = 'font-semibold text-rose-700 dark:text-rose-400'
  return (
    <div className="space-y-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
      {showColumns && <Columns question={question} />}
      <p className="font-semibold text-slate-900 dark:text-slate-100">Ans: {answer}</p>
      {question.options[question.correctIndex] === NONE && <p>The right combination is “{comboText(question.key)}”, which is not among the options.</p>}
      {question.matched.map((m) => (
        <div key={m.label}>
          <p>
            <span className={good}>{m.label}:</span> {m.sentence}
          </p>
          <p className="text-slate-500 dark:text-slate-400">{m.why}</p>
        </div>
      ))}
      {question.unmatched.map((u) => (
        <p key={u.first}>
          <span className={bad}>
            {u.first} and {u.second} match nothing:
          </span>{' '}
          {u.why}
        </p>
      ))}
    </div>
  )
}
