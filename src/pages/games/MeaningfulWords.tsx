import ReasoningSetup from '../../components/ReasoningSetup'
import TipsCard from '../../components/TipsCard'
import { classifyPick, explainFor, generateMeaningfulWordsQuestions, placesText, whyNot, type WordFormDifficulty, type WordFormType } from '../../lib/meaningfulWords'

const LETTERS = ['E', 'R', 'A', 'N']

/** Worked example, calculated with the game's own word list so it can never disagree with the questions. */
function WorkedExample() {
  const ex = explainFor(LETTERS)
  return (
    <div className="rounded-2xl bg-white/70 p-4 dark:bg-slate-900/40">
      <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">
        Worked example — "How many meaningful English words can be formed using the letters E, R, A and N, with each letter used only once in each word?"
      </p>
      <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
        Four letters → 4 × 3 × 2 × 1 = <b>{ex.total}</b> arrangements. Take them one starting letter at a time (6 each):
      </p>
      <div className="mt-2 overflow-x-auto">
        <table className="text-sm">
          <tbody>
            {ex.groups.map((g) => (
              <tr key={g.first}>
                <th className="pr-3 text-left font-mono text-sm font-bold text-slate-700 dark:text-slate-200">{g.first}…</th>
                <td className="pr-3 font-mono text-xs text-slate-500 dark:text-slate-400">{g.arrangements.join(' ')}</td>
                <td className="whitespace-nowrap text-xs font-bold text-emerald-700 dark:text-emerald-300">{g.words.length ? `✓ ${g.words.join(', ')}` : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
        Meaningful words: <b>{ex.words.join(', ')}</b> → <b>{ex.words.length}</b>.
      </p>
    </div>
  )
}

/** The exam question about CATHOLIC, worked with the game's own word lists. */
function PickExample() {
  const places = [1, 2, 4, 7]
  const c = classifyPick('CATHOLIC', places)
  if (!c) return null
  return (
    <div className="mt-4 rounded-2xl bg-white/70 p-4 dark:bg-slate-900/40">
      <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">
        Worked example — "…a meaningful word with the {placesText(places)} letters of CATHOLIC: which is its fourth letter? X if no word, Y if more than one."
      </p>
      <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
        Count the places: <span className="font-mono">C₁ A₂ T₃ H₄ O₅ L₆ I₇ C₈</span> → 2nd = A, 3rd = T, 5th = O, 8th = C, so the letters are <b className="font-mono">A, T, O, C</b>.
      </p>
      <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
        They make <b>{c.words.join(' and ')}</b> — more than one word, so the answer is <b>Y</b> (the fourth letter does not matter).
      </p>
    </div>
  )
}

/** The exam question about BACKTICKLES, worked with the same letter check the game uses. */
function WithinExample() {
  const source = 'BACKTICKLES'
  const options = ['CELIBATES', 'CELIBATICS', 'SEATBACK', 'KICKBACK', 'BACKLIST']
  return (
    <div className="mt-4 rounded-2xl bg-white/70 p-4 dark:bg-slate-900/40">
      <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">Worked example — "Which of the following words can be formed using only the letters of the word BACKTICKLES?"</p>
      <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
        First count the letters of BACKTICKLES: <span className="font-mono">B A C×2 K×2 T I L E S</span>. Then check each option against that count:
      </p>
      <ul className="mt-2 space-y-1 text-sm text-slate-700 dark:text-slate-300">
        {options.map((o) => (
          <li key={o}>
            <span className="font-mono font-bold">{o}</span> —{' '}
            {o === 'BACKLIST' ? <b className="text-emerald-700 dark:text-emerald-300">✓ every letter is available, none needed twice (only C and K appear twice, and it needs each once)</b> : <span>✗ {whyNot(o, source)}</span>}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function MeaningfulWords() {
  return (
    <ReasoningSetup
      gameId="meaningful-words"
      title="Meaningful Words"
      counts={[3, 5, 10, 15, 20]}
      defaultCount={10}
      intro={
        <p>
          You are given a few letters and asked how many meaningful English words can be formed from them — or which of five words can be formed — with <em>every</em> letter used exactly once. A word counts if it is an ordinary dictionary
          word; names, abbreviations and rare or old-fashioned words never do. The review tries every arrangement for you, one starting letter at a time, and lights up the meaningful words. A third kind picks letters from a longer word — “the 2nd, 3rd, 5th and 8th letters of CATHOLIC” — and asks for a letter of the word they make, with X if no word can be made and Y if more than one can. And a fourth asks which of five words can be formed using only the letters of a long word (BACKTICKLES), where a letter may not be used more often than the word has it.
        </p>
      }
      tips={
        <TipsCard
          example={
            <>
              <WorkedExample />
              <PickExample />
              <WithinExample />
            </>
          }
          sections={[
            {
              heading: 'Do it in an order, so nothing is missed',
              points: [
                <>
                  <b>Fix the first letter, then arrange the rest.</b> Do every arrangement that starts with the first letter, then every one that starts with the next, and so on. 3 letters make 6 arrangements, 4 make 24, 5 make 120.
                </>,
                <>
                  Tick the meaningful ones and <b>count only those</b>. Never stop at the first word you find: sets of letters often make two, three or four words.
                </>,
              ],
            },
            {
              heading: 'Cut the work with the vowels',
              points: [
                <>
                  A word needs a vowel, and vowels and consonants usually take turns. <b>Skip impossible starts</b>: words do not begin with RN, NR, or a vowel pair like AE.
                </>,
                <>
                  <b>Look for common patterns:</b> starts such as ST, TR, PL, CR; endings such as -ER, -ED, -ES, -NG, -ST; and words made by moving one letter (EARN → NEAR).
                </>,
                <>
                  For 5 or 6 letters, do not write all the arrangements: <b>build from a pattern</b> (a likely beginning and ending), then check the middle.
                </>,
              ],
            },
            {
              heading: 'What counts as a word here',
              points: [
                <>
                  A word must use <b>all</b> the given letters, <b>once each</b> — no letter left out, no letter added.
                </>,
                <>
                  Only <b>everyday dictionary words</b> count: not names, abbreviations or rare words. Plurals and other forms count when they are real words (STEAM → TEAMS, MEATS).
                </>,
              ],
            },
            {
              heading: '"Letters of a word" questions (X / Y)',
              points: [
                <>
                  <b>Count the places carefully</b> and write the letters down: <span className="font-mono">C₁ A₂ T₃ H₄ O₅ L₆ I₇ C₈</span>. A letter that appears twice in the word is two different places.
                </>,
                <>
                  Then try to arrange <b>all</b> of those letters into words. <b>More than one word → Y.</b> <b>No word → X.</b> Only <b>exactly one</b> word means you need the letter asked for — read the 1st, 2nd, 3rd… letter of <i>that</i> word.
                </>,
                <>
                  <b>Quick X test:</b> letters with <b>no vowel</b> (A, E, I, O, U) cannot make a word. Check this first — it is the fastest way to X.
                </>,
                <>
                  <b>Do not stop at the first word:</b> COAT hides TACO, SEAL hides SALE. If you find one word, spend a few seconds looking for a second before you pick the letter.
                </>,
                <>
                  The option letters are all from the same set of letters, so a wrong answer looks tempting — only pick one after you have ruled out X and Y.
                </>,
              ],
            },
            {
              heading: '"Using only the letters of a word" questions',
              points: [
                <>
                  <b>Count the long word's letters first</b>, especially the ones that appear <b>twice</b> (here C and K). Write them as <span className="font-mono">B A C×2 K×2 …</span>.
                </>,
                <>
                  An option is wrong as soon as it needs a letter <b>more times than the word has it</b> (a second E, a third K) or a letter that <b>is not in the word at all</b>. You do not have to use every letter of the long word.
                </>,
                <>
                  <b>Scan for the repeated letters first</b>: the wrong options are usually one repeat away (CELIBATES: two E's; SEATBACK: two A's; KICKBACK: three K's). Cross them out quickly and keep the one left.
                </>,
              ],
            },
            {
              heading: '"Which word can be formed?" questions',
              points: [
                <>
                  Check each option <b>letter by letter</b> against the given letters. One extra letter, one missing letter or one letter used twice rules it out — the wrong options are often one letter away.
                </>,
                <>
                  Sort the given letters alphabetically and do the same for each option: the right one gives exactly the same letters.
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
            { id: 'easy', label: 'Easy', description: '3 letters, or 4 letters with two words' },
            { id: 'medium', label: 'Medium', description: '4–5 letters, two to four words' },
            { id: 'hard', label: 'Hard', description: '5–6 letters, or four-word sets of 4 letters' },
            { id: 'mixed', label: 'Mixed', description: 'a blend of all three' },
          ],
        },
        {
          key: 'type',
          title: 'Question type',
          defaultId: 'mixed',
          options: [
            { id: 'mixed', label: 'All types' },
            { id: 'count', label: 'How many words?' },
            { id: 'which', label: 'Which word can be formed?' },
            { id: 'pick', label: 'Letters of a word (X / Y)' },
            { id: 'within', label: 'Using only the letters of a word' },
          ],
        },
      ]}
      generate={(c, count) => generateMeaningfulWordsQuestions(c.difficulty as WordFormDifficulty, c.type as WordFormType, count)}
    />
  )
}
