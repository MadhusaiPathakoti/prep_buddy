import ReasoningSetup from '../../components/ReasoningSetup'
import TipsCard from '../../components/TipsCard'
import { answerOf, cellOf, fixedPlaces, generateWordSetQuestions, hasRepeat, letterNo, shiftWord, sortSteps, statusOf, swapWord, type LetterRef, type Spec, type WsDifficulty, type WsQType } from '../../lib/wordSet'

const WORDS = ['CLIP', 'GOES', 'PLAN', 'GRAD', 'LORE']

const GAP: Extract<Spec, { k: 'gap' }> = { k: 'gap', a: { w: 2, wFrom: 'L', l: 4, lFrom: 'L' }, b: { w: 2, wFrom: 'R', l: 3, lFrom: 'L' } }
const MID: Extract<Spec, { k: 'mid' }> = { k: 'mid', a: { w: 3, wFrom: 'L', l: 1, lFrom: 'L' }, b: { w: 2, wFrom: 'R', l: 4, lFrom: 'L' } }
const SORT: Extract<Spec, { k: 'sort' }> = { k: 'sort', letters: 'asc', words: 'asc', ask: { t: 'fixed' } }

const cap = (r: LetterRef) => {
  const c = cellOf(WORDS, r)
  return `${c.ch} (${WORDS[c.wi]}, place ${letterNo(c.ch)})`
}

/** Worked example: the five words of the exam page this game comes from, every answer worked out by the game's own engine. */
function WorkedExample() {
  const gap = answerOf(WORDS, GAP)
  const mid = answerOf(WORDS, MID)
  const shifted = WORDS.map((w) => shiftWord(w, 1, -1) as string)
  const swapped = WORDS.map((w) => swapWord(w, 0, 2))
  const { sorted, ordered } = sortSteps(WORDS, SORT)
  const keep = fixedPlaces(sorted, ordered)
  const mono = 'font-mono font-bold text-slate-800 dark:text-slate-100'
  const row = 'mt-1 text-slate-600 dark:text-slate-300'
  return (
    <div className="rounded-2xl bg-white/70 p-4 dark:bg-slate-900/40">
      <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">Worked example — five words</p>
      <p className={`mt-2 text-lg tracking-wide ${mono}`}>{WORDS.join('   ')}</p>
      <ul className="mt-3 space-y-3 text-sm text-slate-700 dark:text-slate-300">
        <li>
          <b>"How many letters are there between the fourth letter of the second word from the left end and the third letter of the second word from the right end, according to the English alphabetical series?"</b>
          <div className={row}>
            The 2nd word from the left is GOES, and its 4th letter is {cap(GAP.a)}. The 2nd word from the right is GRAD (words from the right: LORE, GRAD), and its 3rd letter is {cap(GAP.b)}. Between them:{' '}
            {Math.max(letterNo(cellOf(WORDS, GAP.a).ch), letterNo(cellOf(WORDS, GAP.b).ch))} − {Math.min(letterNo(cellOf(WORDS, GAP.a).ch), letterNo(cellOf(WORDS, GAP.b).ch))} − 1 = <b>{gap}</b>.
          </div>
        </li>
        <li>
          <b>"If each vowel is replaced by the next letter and each consonant by the previous letter, how many words will contain repeated letters?"</b>
          <div className={row}>
            {WORDS.map((w, i) => (
              <span key={w} className="mr-3 inline-block">
                {w} → <span className={mono}>{shifted[i]}</span>
                {hasRepeat(shifted[i]) ? ' ✓' : ''}
              </span>
            ))}
            <div>
              Only GOES → FPFR repeats a letter (E→F and G→F meet): <b>{shifted.filter(hasRepeat).length}</b>.
            </div>
          </div>
        </li>
        <li>
          <b>"If the first letter is interchanged with the third letter in each word, how many meaningful English words will be formed?"</b>
          <div className={row}>
            {WORDS.map((w, i) => (
              <span key={w} className="mr-3 inline-block">
                {w} → <span className={mono}>{swapped[i]}</span>
                {statusOf(swapped[i]) === 'word' ? ' ✓' : ''}
              </span>
            ))}
            <div>
              Only ROLE is a word: <b>{swapped.filter((s) => statusOf(s) === 'word').length}</b>.
            </div>
          </div>
        </li>
        <li>
          <b>"If the letters in each word are arranged alphabetically, and the resulting words are then arranged in dictionary order, how many words retain their original positions?"</b>
          <div className={row}>
            Sorted: <span className={mono}>{sorted.join('  ')}</span>. In dictionary order: <span className={mono}>{ordered.join('  ')}</span>. Compare place by place: only place {keep.map((i) => i + 1).join(', ')} ({sorted[keep[0]]}) is unchanged: <b>{keep.length}</b>.
          </div>
        </li>
        <li>
          <b>"Which letter lies exactly midway between the first letter of the third word from the left end and the fourth letter of the second word from the right end?"</b>
          <div className={row}>
            {cap(MID.a)} and {cap(MID.b)}: ({letterNo(cellOf(WORDS, MID.a).ch)} + {letterNo(cellOf(WORDS, MID.b).ch)}) ÷ 2 = {letterNo(String(mid))} → <b>{mid}</b>.
          </div>
        </li>
      </ul>
    </div>
  )
}

export default function WordSet() {
  return (
    <ReasoningSetup
      gameId="word-set"
      title="Five Words"
      counts={[5, 10, 15, 20]}
      defaultCount={10}
      intro={
        <p>
          Five four-letter words, then five questions on them — just like the exam. Count the letters between two letters of the alphabet, find the letter exactly midway, replace every vowel and consonant by its neighbour in the
          alphabet and count the words with repeated letters, interchange two letters and count the meaningful words, or sort the letters of every word and then the words themselves. Every question has one answer, and every answer shows the
          working.
        </p>
      }
      tips={
        <TipsCard
          title="How to play, and solve each question in 10 seconds"
          example={<WorkedExample />}
          sections={[
            {
              heading: 'How the game works',
              points: [
                <>
                  You get <b>five words and five questions on them</b>. Every question is about the same five words, so the work you write down once (the alphabet places, the new words) serves several questions.
                </>,
                <>
                  Tap an answer. A wrong tap counts as a mistake and you stay on the question; the hint tells you where to look and the results screen shows the full working.
                </>,
                <>
                  "Meaningful English word" means an ordinary dictionary word. Names, abbreviations and rare words are never used, and a question only appears when every swapped word is clearly a word or clearly not one.
                </>,
              ],
            },
            {
              heading: 'Between and midway (alphabet places)',
              points: [
                <>
                  <b>Know the landmarks:</b> E = 5, J = 10, O = 15, T = 20, Y = 25, Z = 26. Reach any letter from the nearest landmark instead of counting from A.
                </>,
                <>
                  <b>Between:</b> letters between two letters = <b>bigger place − smaller place − 1</b>. <b>Midway:</b> the letter at <b>(first + second) ÷ 2</b>, so both places must be odd or both even.
                </>,
                <>
                  <b>Words from the right:</b> with five words, "the 2nd word from the right" is the 4th from the left (6 − 2). <b>Letters from the right:</b> in a four-letter word the 3rd from the right is the 2nd from the left (5 − 3). Mirror letters add up to 27: A↔Z, B↔Y, C↔X.
                </>,
              ],
            },
            {
              heading: 'Replace every letter (repeated letters)',
              points: [
                <>
                  <b>Do not write all five new words.</b> After the change, two letters are equal only if they were equal before, or if they stood exactly as far apart as the two shifts bring them together.
                </>,
                <>
                  <b>Vowel to the next letter, consonant to the previous letter:</b> a repeat appears when a vowel and a consonant stand <b>two places apart in the alphabet</b>: A and C, E and G, I and K, O and Q, U and W (E → F and G → F, as in GOES). Look for those pairs inside each word.
                </>,
                <>
                  <b>Everything shifted the same way</b> (all next, or all previous): nothing new can repeat, so only words that already had a repeated letter count. <b>Only vowels (or only consonants) shifted:</b> a vowel and a consonant meet when the vowel moves onto the consonant's place, such as A → B beside a B.
                </>,
                <>
                  <b>Vowels in the new words:</b> a vowel always lands on a consonant (the letters beside A, E, I, O, U are never vowels), so only a consonant can become a vowel: going back from F, J, P or V (to E, I, O, U), or going forward from D, H, N or T.
                </>,
              ],
            },
            {
              heading: 'Interchange two letters (meaningful words)',
              points: [
                <>
                  <b>Swap, then say the word aloud.</b> Words that survive a swap come in pairs that are each other's swap: LORE and ROLE, TAME and MATE, DOGS and GODS. If the swap leaves a run of consonants at the end (CLIP → ILCP, GRAD → ARGD), it is not a word.
                </>,
                <>
                  Letter pairs such as BK, DT, KC, PN or GD never sit side by side in an ordinary English word, and neither do three consonants in a row at the start. Spot one, and you can say "not a word" at once.
                </>,
                <>
                  Check <b>every word</b>, but stop thinking about a swap as soon as it gives a stack of consonants: those are the quick "no" answers, so spend your seconds on the swaps that look like words.
                </>,
              ],
            },
            {
              heading: 'Sort the letters, then the words',
              points: [
                <>
                  <b>Sort each word first</b> (CLIP → CILP), then <b>order the new words by their first letter</b>; only on a tie look at the second letter. You can ignore the later letters of most words.
                </>,
                <>
                  <b>"Retain original positions":</b> write the sorted words in the order given, write the ordered list under it, and count the places where the two lists are the same word. Words that are already the first, or last, of the order are the easy ones to check first.
                </>,
                <>
                  <b>"Reverse alphabetical order"</b> means Z to A inside each word, <b>"reverse dictionary order"</b> means the whole list is read from the last word of the dictionary order to the first.
                </>,
              ],
            },
            {
              heading: 'The 10-second routine',
              points: [
                <>
                  <b>Once per set (10–15 seconds):</b> write the alphabet place under the first letter of each word and, for the position questions, number the five words.
                </>,
                <>
                  <b>Per question (under 10 seconds):</b> 2 seconds to name the type, 5 seconds for its shortcut above, 2 seconds to tap.
                </>,
                <>
                  <b>Before you tap,</b> check the end of the question: "how many" answers are counts (0 to 5 for words), while "which letter" and "which word" answers are taken from the options.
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
            { id: 'easy', label: 'Easy', description: 'letters counted from the left, simple replacements' },
            { id: 'medium', label: 'Medium', description: 'letters from either end, more kinds of replacement' },
            { id: 'hard', label: 'Hard', description: 'every kind of reference, reverse orders, all letter pairs' },
            { id: 'mixed', label: 'Mixed', description: 'a blend of all three' },
          ],
        },
        {
          key: 'type',
          title: 'Question type',
          defaultId: 'mixed',
          options: [
            { id: 'mixed', label: 'All types', description: 'one of each in every set' },
            { id: 'position', label: 'Between / midway', description: 'letters of the alphabet' },
            { id: 'replace', label: 'Replace letters', description: 'repeated letters, vowels' },
            { id: 'swap', label: 'Interchange letters', description: 'meaningful words' },
            { id: 'sort', label: 'Sort letters and words', description: 'dictionary order' },
          ],
        },
      ]}
      generate={(c, count) => generateWordSetQuestions(c.difficulty as WsDifficulty, c.type as WsQType, count)}
    />
  )
}
