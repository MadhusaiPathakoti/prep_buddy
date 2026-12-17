import SolutionQuizGame from '../../components/SolutionQuizGame'
import { SEQUENCE_SENTENCES, type SequenceLevel, type SequenceSentence } from '../../data/wordSequence'
import { buildSequenceQuestion, NO_CHANGE, SEQUENCE_KEY, sequenceStats, type SequenceQuestion } from '../../lib/wordSequence'

const LETTERS = ['A', 'B', 'C', 'D']
const LEVEL_LABEL: Record<SequenceLevel, string> = { easy: 'Easy', medium: 'Medium', hard: 'Hard' }
const LEVEL_HINT: Record<SequenceLevel, string> = {
  easy: 'Short sentences. Placing the first word correctly is enough to find the answer.',
  medium: 'Longer sentences. Some wrong options also begin with the right word.',
  hard: 'Long exam-style sentences. Every option begins with the same letter, so you must place the other words too.',
}
const LEVELS = (['easy', 'medium', 'hard'] as const).map((level) => ({
  label: LEVEL_LABEL[level],
  hint: LEVEL_HINT[level],
  includes: (sentence: SequenceSentence) => sentence.level === level,
}))

export default function WordSequence() {
  return (
    <SolutionQuizGame
      gameId={SEQUENCE_KEY}
      title="Word Sequence"
      intro="Each sentence has four bold words marked (A) to (D). Choose the sequence that makes it correct in grammar and meaning. “DCBA” means that word D goes in the first place, then C, B and A. Some sentences need no change."
      bank={SEQUENCE_SENTENCES}
      levels={LEVELS}
      buildQuestion={(sentence) => buildSequenceQuestion(sentence)}
      stats={sequenceStats}
      renderQuestion={(q) => (
        <>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            <span className="font-semibold">{LEVEL_LABEL[q.level]}</span> · Choose the sequence of the bold words that makes the sentence correct.
          </p>
          <p className="mt-3 text-lg leading-relaxed text-slate-800 dark:text-slate-200">
            <JumbledSentence question={q} />
          </p>
        </>
      )}
      renderSolution={(q, answer, inReview) => <Solution question={q} answer={answer} showJumbled={inReview} />}
    />
  )
}

function JumbledSentence({ question }: { question: SequenceQuestion }) {
  return question.pieces.map((piece, i) => (
    <span key={i}>
      {piece}
      {i < question.shown.length && (
        <strong className="font-bold text-indigo-700 dark:text-indigo-300">
          {question.shown[i]} ({LETTERS[i]})
        </strong>
      )}
    </span>
  ))
}

function Solution({ question, answer, showJumbled }: { question: SequenceQuestion; answer: string; showJumbled: boolean }) {
  return (
    <div className="space-y-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
      {showJumbled && (
        <p className="italic">
          <JumbledSentence question={question} />
        </p>
      )}
      <p className="font-semibold text-slate-900 dark:text-slate-100">Ans: {answer}</p>
      <p>
        {question.options[question.correctIndex] === NO_CHANGE && 'The sentence is already correct: '}
        {question.pieces.map((piece, i) => (
          <span key={i}>
            {piece}
            {i < question.answer.length && <strong className="font-semibold text-emerald-700 dark:text-emerald-400">{question.answer[i].word}</strong>}
          </span>
        ))}
      </p>
      <ul className="space-y-1">
        {question.answer.map((a) => (
          <li key={a.word}>
            <span className="font-semibold">
              ({a.letter}) {a.word}
            </span>{' '}
            – {a.why}
          </li>
        ))}
      </ul>
    </div>
  )
}
