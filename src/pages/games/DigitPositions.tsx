import ReasoningSetup from '../../components/ReasoningSetup'
import TipsCard from '../../components/TipsCard'
import { formed, generateDigitPositionQuestions, rearrange, type PositionDifficulty, type PositionQType } from '../../lib/digitPositions'

const EXAMPLE = [7, 3, 6, 8, 2, 9, 4, 5]
const POSITIONS = [1, 4, 6, 8]

/** Worked example, calculated with the game's own engine so it can never disagree with the rules. */
function WorkedExample() {
  const now = rearrange(EXAMPLE, 'all', 'descending')
  const chosen = POSITIONS.map((p) => now[p - 1])
  const cell = 'px-1.5 py-1 text-center font-mono'
  const label = 'pr-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400'
  return (
    <div className="rounded-2xl bg-white/70 dark:bg-slate-900/40 p-4">
      <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">
        Worked example — "If the digits of the number '{EXAMPLE.join('')}' are arranged in descending order within the number, then which of the following is the smallest four-digit number that can be formed using the digits at the 1st, 4th, 6th, and 8th
        position from the left end?"
      </p>
      <div className="mt-3 overflow-x-auto">
        <table className="mx-auto text-sm">
          <tbody>
            <tr>
              <th className={label}>Place</th>
              {now.map((_, i) => (
                <td key={i} className={[cell, 'text-xs', POSITIONS.includes(i + 1) ? 'font-bold text-indigo-500 dark:text-indigo-300' : 'text-slate-400'].join(' ')}>
                  {i + 1}
                </td>
              ))}
            </tr>
            <tr>
              <th className={label}>New number</th>
              {now.map((d, i) => (
                <td key={i} className={[cell, 'text-base font-bold', POSITIONS.includes(i + 1) ? 'rounded bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300' : 'text-slate-800 dark:text-slate-100'].join(' ')}>
                  {d}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-slate-700 dark:text-slate-300">
        The new number is <span className="font-mono font-bold">{now.join('')}</span>. Its 1st, 4th, 6th and 8th digits are <span className="font-mono font-bold">{chosen.join(', ')}</span>. The smallest number from them puts the digits in increasing order:{' '}
        <b>{formed(chosen, 'smallest')}</b>.
      </p>
    </div>
  )
}

export default function DigitPositions() {
  return (
    <ReasoningSetup
      gameId="digit-positions"
      title="Digit Positions"
      counts={[5, 10, 15, 20]}
      defaultCount={10}
      intro={
        <p>
          The digits of a number are arranged in ascending or descending order within the number. Then you are asked to form the smallest or largest number from the digits at some places of the <em>new</em> number, or to say how many digits stay in
          their old place. Every digit of a number is different, places are counted from the end the question names, and the digits you pick are never 0. Every answer shows the new number and the digits chosen.
        </p>
      }
      tips={
        <TipsCard
          example={<WorkedExample />}
          sections={[
            {
              heading: 'The 3-step method',
              points: [
                <>
                  <b>Step 1: write the new number</b> and number its places under it (1, 2, 3 …). Sorting all the digits is quick: write them biggest-first for "descending", smallest-first for "ascending".
                </>,
                <>
                  <b>Step 2: circle the digits at the places asked for.</b> The places belong to the <b>new</b> number, not the one in the question.
                </>,
                <>
                  <b>Step 3: sort only those digits.</b> Smallest number: increasing order. Largest number: decreasing order.
                </>,
              ],
            },
            {
              heading: 'Traps to avoid',
              points: [
                <>
                  <b>"From the right end"</b>: the 1st place from the right is the <b>last</b> digit. In an L-digit number, the Nth from the right is the (L − N + 1)th from the left.
                </>,
                <>
                  The digits you picked, <b>left in the order of their places</b>, are almost never the smallest or the largest — always re-order them.
                </>,
                <>
                  <b>Second smallest / second largest:</b> write the smallest (or largest) number, then swap its <b>last two digits</b>.
                </>,
                <>
                  <b>Difference of the largest and smallest</b> number made from the same digits is always a multiple of 9.
                </>,
              ],
            },
            {
              heading: 'How many digits stay in place?',
              points: [
                <>
                  Write the old and the new number one under the other and compare <b>place by place</b>. Only an exact match counts.
                </>,
                <>
                  In <b>ascending</b> order, a digit stays only if exactly (its place − 1) digits of the number are smaller than it. In <b>descending</b> order, only if exactly (its place − 1) digits are larger.
                </>,
                <>
                  When only the <b>odd</b> (or <b>even</b>) places are arranged, the other digits do not move at all — sort just those digits among themselves.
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
            { id: 'easy', label: 'Easy', description: '6 digits, three-digit smallest / largest' },
            { id: 'medium', label: 'Medium', description: '7–8 digits, places from either end, digits that stay in place' },
            { id: 'hard', label: 'Hard', description: '8–9 digits, second smallest / largest, differences, odd / even places only' },
            { id: 'mixed', label: 'Mixed', description: 'a blend of all three' },
          ],
        },
        {
          key: 'type',
          title: 'Question type',
          defaultId: 'mixed',
          options: [
            { id: 'mixed', label: 'All types' },
            { id: 'form', label: 'Form a number' },
            { id: 'same', label: 'Digits that stay in place' },
          ],
        },
      ]}
      generate={(c, count) => generateDigitPositionQuestions(c.difficulty as PositionDifficulty, c.type as PositionQType, count)}
    />
  )
}
