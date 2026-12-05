import ReasoningSetup from '../../components/ReasoningSetup'
import TipsCard from '../../components/TipsCard'
import type { MCQQuestion } from '../../lib/generators'
import { anchorIndex, countMatches, generateAlphaSeriesQuestions, isCls, nthIndex, viewOf, type AlphaDifficulty, type AlphaQType } from '../../lib/alphaNumSeries'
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

const LETTER_ROW = 'K T 8 U 6 E Z 4 5 @ J M X R P * ^ % # 2'.split(' ')
const kindTag = (ch: string) => (isCls(ch, 'vowel') ? 'V' : isCls(ch, 'letter') ? 'C' : isCls(ch, 'digit') ? 'D' : 'S')

/** Worked example for letters / numbers / symbols rows. Every position and answer comes from the game's own engine. */
function LetterExample() {
  const L = LETTER_ROW.length
  const cell = 'px-1 py-0.5 text-center font-mono'
  const label = 'pr-2 text-left text-xs font-medium text-slate-500 dark:text-slate-400'
  const p1 = nthIndex(LETTER_ROW, { anchor: { t: 'rank', cls: 'any', n: 6, from: 'R' }, dir: 'L', j: 3 })
  const sym = anchorIndex(LETTER_ROW, { t: 'rank', cls: 'symbol', n: 1, from: 'R' })
  const con = anchorIndex(LETTER_ROW, { t: 'rank', cls: 'consonant', n: 2, from: 'R' })
  const reversed = viewOf(LETTER_ROW, { t: 'reversed' })
  const r = nthIndex(reversed, { anchor: { t: 'rank', cls: 'any', n: 5, from: 'L' }, dir: 'L', j: 2 })
  const swapped = nthIndex(LETTER_ROW, { anchor: { t: 'rank', cls: 'any', n: 5, from: 'R' }, dir: 'R', j: 2 })
  const hits = countMatches(LETTER_ROW, { prev: null, cur: 'consonant', next: 'symbol' })
  const rows: { name: string; cells: (i: number) => string }[] = [
    { name: 'From left', cells: (i) => String(i + 1) },
    { name: 'From right', cells: (i) => String(L - i) },
    { name: 'Kind', cells: (i) => kindTag(LETTER_ROW[i]) },
  ]
  const q = 'mt-1.5'
  return (
    <div className="rounded-2xl bg-white/70 p-4 dark:bg-slate-900/40">
      <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">Worked example — letters, numbers and symbols ({L} elements)</p>
      <div className="mt-2 overflow-x-auto">
        <table className="text-xs">
          <tbody>
            <tr>
              <th className={label}>Row</th>
              {LETTER_ROW.map((ch, i) => (
                <td key={i} className={[cell, 'text-sm font-bold text-slate-800 dark:text-slate-100'].join(' ')}>
                  {ch}
                </td>
              ))}
            </tr>
            {rows.map((row) => (
              <tr key={row.name}>
                <th className={label}>{row.name}</th>
                {LETTER_ROW.map((_, i) => (
                  <td key={i} className={[cell, 'text-[10px] text-slate-500 dark:text-slate-400'].join(' ')}>
                    {row.cells(i)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">V = vowel, C = consonant, D = digit, S = symbol. Number the row once; all five questions reuse it.</p>
      <ul className="mt-3 space-y-2 text-sm text-slate-700 dark:text-slate-300">
        <li>
          <b>"Which element is the 3rd to the left of the 6th element from the right end?"</b>
          <div className={q}>
            6th from the right = {L} + 1 − 6 = place {L + 1 - 6}; 3rd to its left = {L + 1 - 6} − 3 = place {p1 + 1} → <b>{LETTER_ROW[p1]}</b>.
          </div>
        </li>
        <li>
          <b>"How many elements are there between the 1st symbol from the right end and the 2nd consonant from the right end?"</b>
          <div className={q}>
            Places {sym + 1} and {con + 1}: {Math.max(sym, con) + 1} − {Math.min(sym, con) + 1} − 1 = <b>{Math.abs(sym - con) - 1}</b>. Never count the two ends.
          </div>
        </li>
        <li>
          <b>"If the series is reversed, which element is the 2nd to the left of the 5th element from the left end?"</b>
          <div className={q}>
            Do not rewrite the row. Swap left and right and read the original: 2nd to the <i>right</i> of the 5th from the <i>right</i> end = place {L + 1 - 5} + 2 = place {swapped + 1} → <b>{LETTER_ROW[swapped]}</b>
            {reversed[r] === LETTER_ROW[swapped] ? ' (the same as reading the reversed row)' : ''}.
          </div>
        </li>
        <li>
          <b>"How many consonants are immediately followed by a symbol?"</b>
          <div className={q}>
            Look at the C tags and read the next tag: {hits.map((i) => `${LETTER_ROW[i]} ${LETTER_ROW[i + 1]}`).join(', ') || 'none'} → <b>{hits.length}</b>.
          </div>
        </li>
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
        <>
        <TipsCard
          title="How to play, and solve each question in 10 seconds — letters, numbers & symbols"
          example={<LetterExample />}
          sections={[
            {
              heading: 'How the game works',
              points: [
                <>
                  You get <b>one row and five questions on it</b>. Every question is about the same row, so anything you mark or count once helps all five.
                </>,
                <>
                  In letters rows <b>every element appears once</b>: digits are 2–9, the vowels are A E I U (no O), and "symbol" means anything that is not a letter or digit. "Alphabet" means any letter, "number" any digit.
                </>,
                <>
                  Tap an answer. A wrong tap counts as a mistake and you stay on the question, so a lucky guess costs accuracy; the hint button tells you what to look at, and the results screen shows the full working.
                </>,
              ],
            },
            {
              heading: 'The 10-second routine',
              points: [
                <>
                  <b>Once per row (about 10–15 seconds, shared by five questions):</b> count the elements (call it L), and tag every element V / C / D / S under the row as in the example. Know that <b>from-left place = L + 1 − from-right place</b>.
                </>,
                <>
                  <b>Per question (under 10 seconds):</b> 2 seconds to read and name the type, 5 seconds to apply its formula below, 2 seconds to tap. If the working takes more than two steps, you are probably counting the hard way.
                </>,
                <>
                  <b>Never recount from the left end when the question starts from the right.</b> Convert to a place number, then move.
                </>,
              ],
            },
            {
              heading: 'One formula per question type',
              points: [
                <>
                  <b>"j-th to the left / right of X":</b> find X's place p. The answer is at <b>p − j</b> (left) or <b>p + j</b> (right). "3rd to the left" is three places away; X itself is not counted.
                </>,
                <>
                  <b>"n-th consonant / digit / symbol from an end":</b> run your finger over <b>only that kind</b>, starting from the end named. Do not count the other kinds.
                </>,
                <>
                  <b>"How many elements between P and Q":</b> places p and q give <b>|p − q| − 1</b>. <b>"Exactly between":</b> the place is <b>(p + q) ÷ 2</b>, and p + q must be even.
                </>,
                <>
                  <b>Neighbour counts ("immediately followed by … and preceded by …"):</b> start from the <b>rarest kind in the question</b> (vowels are only 2–4 per row, even digits are few), look at each one's two neighbours, and count the middle element only. "Immediately" means the very next place, and with "and" both sides must fit. 0 ("None") is possible.
                </>,
                <>
                  <b>"If all the digits / symbols / vowels are dropped":</b> copy out the survivors once and count places on the new row. Places before the first dropped element do not change.
                </>,
                <>
                  <b>"If the series is reversed":</b> do not rewrite the row. <b>Swap left and right in the question</b> (left end ↔ right end, to the left ↔ to the right) and read the original row.
                </>,
                <>
                  <b>"If we reverse the first half":</b> the row must have an even length (26 places → halves of 13). Write the row in two lines of 13 and turn <b>only that line</b> round: place <i>k</i> of the first half becomes place <i>13 + 1 − k</i>. Convert "11th from the right" to a place from the left first (26 − 11 + 1 = 16): if it falls in the untouched half, it has not moved.
                </>,
                <>
                  <b>"If all the letters that come before P are removed":</b> only <b>letters</b> A to O go (P stays, and digits and symbols never go). Mark the survivors on the row, copy them out once, then count places on that new row.
                </>,
                <>
                  <b>"How many letters are between '&amp;' and '%'?"</b> find the two symbols, write down what lies between them, then count <b>only the kind asked</b> (letters, not digits or symbols) — and do not count the two end elements.
                </>,
              ],
            },
            {
              heading: 'Traps that cost seconds',
              points: [
                <>
                  A "which element" answer is a letter, digit or symbol from the row, never a count. A "how many" answer is a number from 0 up.
                </>,
                <>
                  Vowels are alphabets too: "alphabets followed by a number" includes vowels. Even and odd apply only to digits.
                </>,
                <>
                  When a question names a kind ("the 2nd consonant"), places are counted among that kind only. When it says "element", count everything.
                </>,
                <>
                  Before you tap, glance once at the neighbours of your answer. The options are close to each other, so one slip lands on a wrong option.
                </>,
              ],
            },
          ]}
        />
        <TipsCard
          title="Tips for number sequences"
          example={<WorkedExample />}
          sections={[
            {
              heading: 'Solve each number question in 10 seconds',
              points: [
                <>
                  <b>Write the new row once, as O and E letters</b> (and P for prime when asked): the row 7 8 6 5 7 7 becomes O E E O O O. Then every neighbour question is just reading letter patterns.
                </>,
                <>
                  <b>Dropped places:</b> put a tick under places k, 2k, 3k … counted from the end the question names, then copy the rest. Do not drop by eye.
                </>,
                <>
                  <b>Sorted row shortcut:</b> after sorting in ascending order, "an odd number is immediately followed by an even number" happens only at the end of each block of equal odd digits. Count the <b>different</b> digits present: each odd digit whose next digit present is even adds 1. No need to write the sorted row.
                </>,
                <>
                  <b>Know these by heart:</b> primes 2, 3, 5, 7, 11; squares 1, 4, 9, 16, 25; multiples of 3: 3, 6, 9, 12. After a change, judge each number by its <b>new</b> value.
                </>,
                <>
                  <b>"Between the first A and the last B":</b> mark both ends on the row first, then count only inside them.
                </>,
              ],
            },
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
        </>
      }
      groups={[
        {
          key: 'difficulty',
          title: 'Difficulty',
          defaultId: 'medium',
          options: [
            { id: 'easy', label: 'Easy', description: '14-20 elements, simple counts' },
            { id: 'medium', label: 'Medium', description: '18-25 elements, "3rd symbol from the right"' },
            { id: 'hard', label: 'Hard', description: '26-30 elements, dropped / reversed / half-reversed rows' },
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
            { id: 'modified', label: 'Dropped / reversed / half-reversed row' },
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
