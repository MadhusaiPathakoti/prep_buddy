import ReasoningSetup from '../../components/ReasoningSetup'
import TipsCard from '../../components/TipsCard'
import type { MCQQuestion } from '../../lib/generators'
import { generateAlphaSeriesQuestions, type AlphaDifficulty, type AlphaQType } from '../../lib/alphaNumSeries'
import { answerOf, applyTransform, generateNumberSequenceQuestions, neighbourMatches, type SeqAsk, type SeqDifficulty, type SeqQType, type SeqTransform } from '../../lib/numberSequence'

const ROW = [7, 8, 6, 5, 4, 4, 1, 2, 4, 8, 7, 5, 5, 4, 3, 8, 8, 6, 7, 7, 2, 3, 5, 4, 5, 6]

/** The four questions of the exam page this type comes from, answered by the game's own engine so the examples can never disagree with the rules. */
const EXAMPLES: { text: string; transform: SeqTransform | null; ask: SeqAsk }[] = [
  {
    text: 'If 3 is added to all the even numbers less than 6, how many even numbers are immediately followed as well as preceded by an odd number?',
    transform: { t: 'add', cls: { base: 'even', lt: 6 }, k: 3, sign: 1 },
    ask: { t: 'nb', cur: { base: 'even' }, prev: { base: 'odd' }, next: { base: 'odd' } },
  },
  {
    text: 'If every fourth digit starting from the left end of the series is dropped, how many even numbers are immediately preceded by an odd number in the new sequence?',
    transform: { t: 'dropEvery', k: 4, from: 'left' },
    ask: { t: 'nb', cur: { base: 'even' }, prev: { base: 'odd' } },
  },
  {
    text: 'If all the numbers in the sequence are arranged in ascending order, how many odd numbers are immediately followed by an even number?',
    transform: { t: 'sort', dir: 'ascending' },
    ask: { t: 'nb', cur: { base: 'odd' }, next: { base: 'even' } },
  },
  {
    text: 'If 1 is added to all the odd numbers, how many numbers are perfect squares in the new series?',
    transform: { t: 'add', cls: { base: 'odd' }, k: 1, sign: 1 },
    ask: { t: 'cls', cls: { base: 'square' } },
  },
]

function WorkedExample() {
  const first = EXAMPLES[0]
  const now = applyTransform(ROW, first.transform)
  const matches = new Set(first.ask.t === 'nb' ? neighbourMatches(now, first.ask) : [])
  const cell = 'px-1 py-0.5 text-center font-mono'
  const label = 'pr-2 text-left text-xs font-medium text-slate-500 dark:text-slate-400'
  return (
    <div className="rounded-2xl bg-white/70 p-4 dark:bg-slate-900/40">
      <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">Worked example — number sequence</p>
      <div className="mt-2 overflow-x-auto">
        <table className="text-xs">
          <tbody>
            <tr>
              <th className={label}>Sequence</th>
              {ROW.map((v, i) => (
                <td key={i} className={[cell, 'text-slate-500 dark:text-slate-400'].join(' ')}>
                  {v}
                </td>
              ))}
            </tr>
            <tr>
              <th className={label}>New</th>
              {now.map((v, i) => (
                <td key={i} className={[cell, 'text-sm font-bold', matches.has(i) ? 'rounded bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300' : 'text-slate-800 dark:text-slate-100'].join(' ')}>
                  {v}
                </td>
              ))}
            </tr>
            <tr>
              <th className={label}>O / E</th>
              {now.map((v, i) => (
                <td key={i} className={[cell, 'text-[10px] font-bold', v % 2 === 0 ? 'text-slate-500 dark:text-slate-400' : 'text-amber-600 dark:text-amber-300'].join(' ')}>
                  {v % 2 === 0 ? 'E' : 'O'}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
        <b>"{first.text}"</b> The even numbers below 6 (2 and 4) become 5 and 7. Then look for an <b>even</b> number with an <b>odd</b> number on each side (O E O): <b>{matches.size}</b>.
      </p>
      <div className="mt-3 text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">The same sequence, three more questions</div>
      <ul className="mt-1 space-y-1 text-sm text-slate-700 dark:text-slate-300">
        {EXAMPLES.slice(1).map((e) => {
          const row = applyTransform(ROW, e.transform)
          return (
            <li key={e.text}>
              {e.text} → <b>{answerOf(row, e.ask)}</b>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/** Sets of five questions go together, so the two kinds are mixed set by set, never question by question. */
function bothKinds(difficulty: string, type: string, count: number): MCQQuestion[] {
  const sets = Math.ceil(count / 5)
  const letterSets = Math.ceil(sets / 2)
  const numberSets = sets - letterSets
  const numbersFirst = Math.random() < 0.5
  const letters = generateAlphaSeriesQuestions(difficulty as AlphaDifficulty, type as AlphaQType, Math.min(count, letterSets * 5))
  const numbers = numberSets > 0 ? generateNumberSequenceQuestions(difficulty as SeqDifficulty, type as SeqQType, Math.min(count - Math.min(count, letterSets * 5), numberSets * 5)) : []
  const chunk = (qs: MCQQuestion[]) => Array.from({ length: Math.ceil(qs.length / 5) }, (_, i) => qs.slice(i * 5, i * 5 + 5))
  const a = chunk(letters)
  const b = chunk(numbers)
  const out: MCQQuestion[] = []
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const pair = numbersFirst ? [b[i], a[i]] : [a[i], b[i]]
    for (const set of pair) if (set) out.push(...set)
  }
  return out
}

export default function AlphaNumSeries() {
  return (
    <ReasoningSetup
      gameId="alpha-num-series"
      title="Alphanumeric Series"
      counts={[5, 10, 15, 20]}
      defaultCount={10}
      intro={
        <p>
          Study one row, then answer five questions on it — just like the exam. The row is either <em>letters, numbers and symbols</em> (find the element 12th to the left of the 15th from the right, the one exactly between two others, count the even
          numbers that sit between a vowel and a consonant, or answer after the numbers are dropped or the row is reversed) or a <em>number sequence</em> (add to some of the numbers, drop every fourth, sort, then count the even numbers that stand
          between odd ones, or the perfect squares). Every question has one answer, and every answer shows the working.
        </p>
      }
      tips={
        <TipsCard
          title="Tips for number sequences"
          example={<WorkedExample />}
          sections={[
            {
              heading: 'Write the new row first',
              points: [
                <>
                  Copy the sequence, apply the change <b>to every number it affects</b>, and answer from the <b>new</b> row only. A changed number can reach 10 or more (9 + 1 = 10): treat it as one number.
                </>,
                <>
                  <b>Every k-th number dropped from the left</b> means the k-th, 2k-th, 3k-th … places; <b>from the right end</b>, count the places from the right. Number the places under the row and strike them out.
                </>,
                <>
                  <b>Arranged in order:</b> count how many 1s, 2s, 3s … there are and write them out instead of comparing pairs.
                </>,
              ],
            },
            {
              heading: 'Neighbour questions',
              points: [
                <>
                  Put <b>O</b> or <b>E</b> (or P for prime) under every number, then read the letters off: "an even number preceded by an odd number" is the pattern <b>O E</b>; "followed as well as preceded by an odd number" is <b>O E O</b>.
                </>,
                <>
                  <b>"Immediately preceded by"</b> is the number just to the left; <b>"immediately followed by"</b> the number just to the right. The first number has nothing before it and the last nothing after it. Overlapping patterns each count once for their middle number.
                </>,
              ],
            },
            {
              heading: 'Know the kinds of number',
              points: [
                <>
                  <b>Prime:</b> 2, 3, 5, 7, 11 … (1 is not). <b>Perfect squares:</b> 1, 4, 9, 16 …. <b>Multiples of 3:</b> 3, 6, 9, 12 …. Judge each number by its value <b>after</b> the change.
                </>,
                <>
                  <b>"Between the first A and the last B"</b> uses the leftmost A and the rightmost B; count only the numbers strictly between them (and only those of the kind asked).
                </>,
              ],
            },
          ]}
        />
      }
      groups={[
        {
          key: 'difficulty',
          title: 'Difficulty',
          defaultId: 'medium',
          options: [
            { id: 'easy', label: 'Easy', description: '14-20 elements, simple counts' },
            { id: 'medium', label: 'Medium', description: '18-25 elements, "3rd symbol from the right"' },
            { id: 'hard', label: 'Hard', description: '26-30 elements, dropped / reversed / changed rows' },
            { id: 'mixed', label: 'Mixed', description: 'a blend of all three' },
          ],
        },
        {
          key: 'series',
          title: 'Kind of row',
          defaultId: 'both',
          options: [
            { id: 'both', label: 'Both kinds', description: 'sets of five alternate' },
            { id: 'letters', label: 'Letters, numbers & symbols' },
            { id: 'numbers', label: 'Number sequence', description: 'digits 1-9, changed then counted' },
          ],
        },
        {
          key: 'type',
          title: 'Question type',
          defaultId: 'mixed',
          options: [
            { id: 'mixed', label: 'All types' },
            { id: 'count', label: 'How many (neighbours)' },
            { id: 'position', label: 'Which element (position)' },
            { id: 'between', label: 'Between two elements' },
            { id: 'modified', label: 'Dropped / reversed / changed row' },
          ],
        },
      ]}
      generate={(c, count) =>
        c.series === 'letters'
          ? generateAlphaSeriesQuestions(c.difficulty as AlphaDifficulty, c.type as AlphaQType, count)
          : c.series === 'numbers'
            ? generateNumberSequenceQuestions(c.difficulty as SeqDifficulty, c.type as SeqQType, count)
            : bothKinds(c.difficulty, c.type, count)
      }
    />
  )
}
