import ReasoningSetup from '../../components/ReasoningSetup'
import TipsCard from '../../components/TipsCard'
import { generateElementFinderQuestions, type FinderDifficulty, type FinderType } from '../../lib/elementFinder'
import { nthIndex, viewOf } from '../../lib/alphaNumSeries'

const ROW = 'H 6 3 S * M 4 X 9 Y 7 @ B & ^ K # 8 5 U C G V F E % J 2'.split(' ')

/** The row and three questions from an exam page, answered by the game's own engine so the example can never disagree with the rules. */
function WorkedExample() {
  const L = ROW.length
  const cell = 'px-1 py-0.5 text-center font-mono'
  const label = 'pr-2 text-left text-xs font-medium text-slate-500 dark:text-slate-400'
  const reversed = viewOf(ROW, { t: 'reversed' })
  const q1 = nthIndex(reversed, { anchor: { t: 'rank', cls: 'any', n: 11, from: 'L' }, dir: 'L', j: 2 })
  const q1orig = nthIndex(ROW, { anchor: { t: 'rank', cls: 'any', n: 11, from: 'R' }, dir: 'R', j: 2 })
  const num2 = nthIndex(ROW, { anchor: { t: 'rank', cls: 'digit', n: 2, from: 'L' }, dir: 'R', j: 0 })
  const q2 = nthIndex(ROW, { anchor: { t: 'rank', cls: 'digit', n: 2, from: 'L' }, dir: 'R', j: 8 })
  const num2r = nthIndex(ROW, { anchor: { t: 'rank', cls: 'digit', n: 2, from: 'R' }, dir: 'L', j: 0 })
  const q3 = nthIndex(ROW, { anchor: { t: 'rank', cls: 'digit', n: 2, from: 'R' }, dir: 'L', j: 1 })
  return (
    <div className="rounded-2xl bg-white/70 p-4 dark:bg-slate-900/40">
      <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">Worked example — {L} elements</p>
      <div className="mt-2 overflow-x-auto">
        <table className="text-xs">
          <tbody>
            <tr>
              <th className={label}>Row</th>
              {ROW.map((ch, i) => (
                <td key={i} className={[cell, 'text-sm font-bold text-slate-800 dark:text-slate-100'].join(' ')}>
                  {ch}
                </td>
              ))}
            </tr>
            <tr>
              <th className={label}>From left</th>
              {ROW.map((_, i) => (
                <td key={i} className={[cell, 'text-[10px] text-slate-500 dark:text-slate-400'].join(' ')}>
                  {i + 1}
                </td>
              ))}
            </tr>
            <tr>
              <th className={label}>From right</th>
              {ROW.map((_, i) => (
                <td key={i} className={[cell, 'text-[10px] text-slate-500 dark:text-slate-400'].join(' ')}>
                  {L - i}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Number the row once from each end; every question then takes one look and one sum.</p>
      <ul className="mt-3 space-y-2 text-sm text-slate-700 dark:text-slate-300">
        <li>
          <b>"If the series is reversed, which element is the 2nd to the left of the 11th element from the left end?"</b>
          <div className="mt-1.5">
            Do not rewrite the row. Swap left and right: the 2nd to the <i>right</i> of the 11th from the <i>right</i> end. 11th from the right = place {L + 1 - 11}; + 2 = place {q1orig + 1} → <b>{ROW[q1orig]}</b>
            {reversed[q1] === ROW[q1orig] ? ' (the same as reading the reversed row)' : ''}.
          </div>
        </li>
        <li>
          <b>"Which element is the 8th to the right of the 2nd number from the left end?"</b>
          <div className="mt-1.5">
            Numbers only: the 2nd is {ROW[num2]} at place {num2 + 1}; 8th to its right = place {num2 + 1} + 8 = {q2 + 1} → <b>{ROW[q2]}</b>.
          </div>
        </li>
        <li>
          <b>"Which element is the 1st to the left of the 2nd number from the right end?"</b>
          <div className="mt-1.5">
            The 2nd number from the right is {ROW[num2r]} at place {num2r + 1}; 1st to its left = place {num2r} → <b>{ROW[q3]}</b>.
          </div>
        </li>
      </ul>
    </div>
  )
}

export default function ElementFinder() {
  return (
    <ReasoningSetup
      gameId="element-finder"
      title="Element Finder"
      counts={[5, 10, 15, 20, 30]}
      defaultCount={10}
      intro={
        <p>
          A speed drill on one skill: <b>name the element at a place</b> in a row of letters, digits and symbols. Every question is "Which element is …?" with four options — the 7th from the left end, the 3rd to the left of the 12th from the right end,
          the 8th to the right of the 2nd number from the left, or the same after the row is reversed. No counting questions, so each one can be done in a few seconds. You get one row and five questions on it.
        </p>
      }
      tips={
        <TipsCard
          title="How to find any element in 5 seconds"
          example={<WorkedExample />}
          sections={[
            {
              heading: 'Set up the row once',
              points: [
                <>
                  <b>Count the row (call it L) and number it from both ends</b>, as in the example. <b>From-left place = L + 1 − from-right place</b>, so a place from the right end is converted in one subtraction.
                </>,
                <>
                  Tap an answer. A wrong tap counts as a mistake and you stay on the question; the hint button tells you what to look at, and the results show the full working.
                </>,
              ],
            },
            {
              heading: 'One routine for every question',
              points: [
                <>
                  <b>1. Find the starting element</b> (the 11th element from the left end, the 2nd number from the right end, or a named element such as K) and note its place p.
                </>,
                <>
                  <b>2. Move j places:</b> <b>p − j</b> for "to the left", <b>p + j</b> for "to the right". The starting element is not counted — "1st to the left" is the very next place.
                </>,
                <>
                  <b>3. Read the element at the new place.</b> If the question says "from the right end", convert the place first.
                </>,
              ],
            },
            {
              heading: 'The kinds of starting element',
              points: [
                <>
                  <b>"The 7th element from the left end":</b> the 7th place. From the right end, the place is L + 1 − 7.
                </>,
                <>
                  <b>"The 3rd number / symbol / vowel / consonant from an end":</b> run your finger over <b>only that kind</b> from the end named, and ignore the rest. An <b>alphabet</b> is any letter (vowels too); <b>even</b> and <b>odd</b> apply to digits only; a <b>symbol</b> is anything that is not a letter or digit.
                </>,
                <>
                  <b>"To the left / right of 'K'":</b> find K, take its place, and move. Every element appears once, so there is only one K.
                </>,
              ],
            },
            {
              heading: 'Reversed or dropped rows',
              points: [
                <>
                  <b>"If the series is reversed":</b> do not rewrite it. <b>Swap left and right in the question</b> (left end ↔ right end, to the left ↔ to the right) and read the original row.
                </>,
                <>
                  <b>"If all the digits / symbols / vowels are dropped" (hard):</b> copy out the survivors once, then count places on that new row — not the original.
                </>,
              ],
            },
            {
              heading: 'Traps',
              points: [
                <>
                  <b>An off-by-one slip lands next door.</b> The wrong options are usually the elements either side of the right one, so before you tap, check the place number once more.
                </>,
                <>
                  <b>"Which element is the 2nd number …"</b> is answered with a digit and "the 3rd symbol" with a symbol — the options are all of that kind, so use the place count, not the look of the options.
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
            { id: 'easy', label: 'Easy', description: '14-16 elements, up to 4 places away' },
            { id: 'medium', label: 'Medium', description: '18-22 elements, up to 7 places, reversed rows' },
            { id: 'hard', label: 'Hard', description: '26-30 elements, up to 11 places, reversed and dropped rows' },
            { id: 'mixed', label: 'Mixed', description: 'a blend of all three' },
          ],
        },
        {
          key: 'type',
          title: 'Question type',
          defaultId: 'mixed',
          options: [
            { id: 'mixed', label: 'All combinations' },
            { id: 'ends', label: 'From an end', description: 'the 7th from the left, the 3rd to the left of the 12th from the right' },
            { id: 'kind', label: 'From a kind of element', description: 'the 8th to the right of the 2nd number from the left' },
            { id: 'named', label: 'From a named element', description: 'the 4th to the left of K' },
            { id: 'modified', label: 'Reversed / dropped row' },
          ],
        },
      ]}
      generate={(c, count) => generateElementFinderQuestions(c.difficulty as FinderDifficulty, c.type as FinderType, count)}
    />
  )
}
