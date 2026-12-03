import ReasoningSetup from '../../components/ReasoningSetup'
import TipsCard from '../../components/TipsCard'
import { adjCount, classOf, rearranged, generateWordRearrangementQuestions, type Ask, type WordDifficulty, type WordQType } from '../../lib/wordRearrange'

const WORD = 'BENEVOLENT'
const ASK: Extract<Ask, { t: 'adj' }> = { t: 'adj', target: 'consonant', dir: 'preceded', other: 'consonant' }

/** Worked example, calculated with the game's own engine so it can never disagree with the rules. */
function WorkedExample() {
  const { text } = rearranged(WORD, [{ t: 'reverse' }])
  const counts = text.split('').map((ch, i) => classOf(ch) === 'consonant' && i > 0 && classOf(text[i - 1]) === 'consonant')
  const total = adjCount(text, ASK)
  const cell = 'px-1.5 py-1 text-center font-mono'
  const label = 'pr-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400'
  return (
    <div className="rounded-2xl bg-white/70 p-4 dark:bg-slate-900/40">
      <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">
        Worked example — "In the word '{WORD}', if the first letter is interchanged with the last letter, the second letter with the second last letter and so on, then how many consonants will be immediately preceded by another consonant?"
      </p>
      <div className="mt-3 overflow-x-auto">
        <table className="mx-auto text-sm">
          <tbody>
            <tr>
              <th className={label}>Place</th>
              {text.split('').map((_, i) => (
                <td key={i} className={[cell, 'text-xs text-slate-400'].join(' ')}>
                  {i + 1}
                </td>
              ))}
            </tr>
            <tr>
              <th className={label}>Word</th>
              {WORD.split('').map((ch, i) => (
                <td key={i} className={[cell, 'text-slate-500 dark:text-slate-400'].join(' ')}>
                  {ch}
                </td>
              ))}
            </tr>
            <tr>
              <th className={label}>New word</th>
              {text.split('').map((ch, i) => (
                <td key={i} className={[cell, 'text-base font-bold', counts[i] ? 'rounded bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300' : 'text-slate-800 dark:text-slate-100'].join(' ')}>
                  {ch}
                </td>
              ))}
            </tr>
            <tr>
              <th className={label}>V / C</th>
              {text.split('').map((ch, i) => (
                <td key={i} className={[cell, 'text-xs font-bold', classOf(ch) === 'vowel' ? 'text-amber-600 dark:text-amber-300' : 'text-slate-500 dark:text-slate-400'].join(' ')}>
                  {classOf(ch) === 'vowel' ? 'V' : 'C'}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-slate-700 dark:text-slate-300">
        Writing it backwards gives <span className="font-mono font-bold">{text}</span>. Only the consonant with a consonant just before it counts (green): <b>{total}</b>.
      </p>
    </div>
  )
}

export default function WordRearrangement() {
  return (
    <ReasoningSetup
      gameId="word-rearrangement"
      title="Word Rearrangement"
      counts={[3, 5, 10, 15, 20]}
      defaultCount={10}
      intro={
        <p>
          A word is rearranged by a stated rule — its letters swapped end to end, neighbours interchanged, halves exchanged, sorted, or moved round. Then you are asked about the <em>new</em> word: how many consonants or vowels stand next to a
          consonant or vowel, which letter is at a place, or how many letters did not move. A, E, I, O and U are the vowels, every other letter is a consonant, and words with Y are not used. The review shows the word being rearranged step by step, then how the
          answer is counted.
        </p>
      }
      tips={
        <TipsCard
          example={<WorkedExample />}
          sections={[
            {
              heading: 'The 4-step method',
              points: [
                <>
                  <b>Step 1:</b> write the word with its places numbered under it. <b>Step 2:</b> write the new word on the line below. <b>Step 3:</b> put <b>V</b> or <b>C</b> under every letter of the new word. <b>Step 4:</b> count from that line only.
                </>,
                <>
                  Never count on the original word — the question is always about the <b>new</b> word.
                </>,
              ],
            },
            {
              heading: 'Rearrangement shortcuts',
              points: [
                <>
                  <b>First ↔ last, second ↔ second last, and so on</b> = just write the word <b>backwards</b>. In an odd-length word the middle letter stays.
                </>,
                <>
                  <b>1st ↔ 2nd, 3rd ↔ 4th …</b>: swap neighbours in pairs (<span className="font-mono">AB CD EF → BA DC FE</span>). With an odd length the last letter stays.
                </>,
                <>
                  <b>Halves exchanged:</b> cut the word into a left block and a right block and swap the blocks; an odd word keeps its middle letter in the middle.
                </>,
                <>
                  <b>Sorted / last k letters to the front:</b> write the letters in the new order in one go. If a question does two steps, do them in the order given.
                </>,
              ],
            },
            {
              heading: 'Counting what stands next to what',
              points: [
                <>
                  <b>"Immediately preceded by"</b> = the letter just to the <b>left</b>. <b>"Immediately followed by"</b> = the letter just to the <b>right</b>. The first letter has nothing before it; the last has nothing after it, so neither can count for that side.
                </>,
                <>
                  <b>Shortcut for "consonant preceded by another consonant":</b> in a run of k consonants in a row, k − 1 of them count. Add up (k − 1) over every run. The same works for vowels and for "followed by".
                </>,
                <>
                  <b>Both sides:</b> check the left neighbour <em>and</em> the right neighbour; a letter counts only when both fit.
                </>,
              ],
            },
            {
              heading: 'Which letter, and how many stay put',
              points: [
                <>
                  <b>"From the right end":</b> the 1st place from the right is the <b>last</b> letter. In an n-letter word the kth from the right is the (n − k + 1)th from the left.
                </>,
                <>
                  <b>Letters that stay in the same place:</b> write the old and new word one under the other and compare place by place. Only an exact match counts.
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
            { id: 'easy', label: 'Easy', description: '6–7 letters, one simple rearrangement' },
            { id: 'medium', label: 'Medium', description: '8–9 letters, sorting too, letters that stay put' },
            { id: 'hard', label: 'Hard', description: '9–11 letters, two rearrangements in a row, both-sided neighbours' },
            { id: 'mixed', label: 'Mixed', description: 'a blend of all three' },
          ],
        },
        {
          key: 'type',
          title: 'Question type',
          defaultId: 'mixed',
          options: [
            { id: 'mixed', label: 'All types' },
            { id: 'adj', label: 'Count by neighbours' },
            { id: 'nth', label: 'Which letter' },
            { id: 'same', label: 'Letters that stay put' },
          ],
        },
      ]}
      generate={(c, count) => generateWordRearrangementQuestions(c.difficulty as WordDifficulty, c.type as WordQType, count)}
    />
  )
}
