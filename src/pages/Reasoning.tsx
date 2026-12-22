import { Link } from 'react-router-dom'
import { getSummary } from '../lib/storage'

export const REASONING_GAMES = [
  {
    id: 'alpha-numeric-test',
    title: 'Alpha Numeric Test',
    description: 'Convert letters to position numbers and back, e.g. C = 3 or Y = -2.',
    to: '/reasoning/alpha-numeric-test',
    icon: 'A1',
  },
  {
    id: 'alpha-num-series',
    title: 'Alphanumeric Series',
    description: 'A row of letters, numbers and symbols — e.g. which element is 12th to the left of the 15th from the right, or how many even numbers sit between a vowel and a consonant.',
    to: '/reasoning/alpha-num-series',
    icon: 'D2@',
  },
  {
    id: 'element-finder',
    title: 'Element Finder',
    description: 'A speed drill on one skill: name the element at a place in a row of letters, numbers and symbols — the 8th to the right of the 2nd number from the left end, or the same after the row is reversed. Four options, no counting.',
    to: '/reasoning/element-finder',
    icon: '5th',
  },
  {
    id: 'letter-arrangement',
    title: 'Letter Arrangement',
    description: 'Type the new word: IMMEDIATE in reverse alphabetical order (Z to A), with neighbours swapped in pairs, or with the first and last letters swapped inwards. No options — build it letter by letter.',
    to: '/reasoning/letter-arrangement',
    icon: 'ZYX',
  },
  {
    id: 'letter-pairs',
    title: 'Letter Pairs',
    description: 'In FINANCIAL, how many pairs of letters have the same gap as in the alphabet? Plus alphabetical-order word puzzles, with quick-solve tips.',
    to: '/reasoning/letter-pairs',
    icon: 'A·C',
  },
  {
    id: 'word-rearrangement',
    title: 'Word Rearrangement',
    description: 'Swap the letters of a word end to end, in pairs or in halves, sort or rotate them — then count the consonants or vowels beside each other, find a letter, or count the letters that stayed put. Step-by-step explanations.',
    to: '/reasoning/word-rearrangement',
    icon: 'ABC',
  },
  {
    id: 'meaningful-words',
    title: 'Meaningful Words',
    description: 'How many meaningful English words can be formed from the letters E, R, A and N, each used once? Or which of five words can be formed? Every arrangement is tried for you, one starting letter at a time. Also: letters picked from a word (the 2nd, 3rd, 5th and 8th of CATHOLIC) — which letter of the word they make, X if none, Y if more than one; and which of five words can be formed using only the letters of a long word.',
    to: '/reasoning/meaningful-words',
    icon: 'EARN',
  },
  {
    id: 'word-set',
    title: 'Five Words',
    description: 'CLIP GOES PLAN GRAD LORE — letters between two letters of the alphabet, the letter midway, replace every vowel and consonant, interchange letters to make meaningful words, sort letters and words. Quick-solve tips included.',
    to: '/reasoning/word-set',
    icon: 'W5',
  },
  {
    id: 'number-arrangement',
    title: 'Number Arrangement',
    description: 'Five three-digit numbers: the third lowest, the one beside it, digit tests, "if 3 is added to each…", swapped digits, a digit of "highest − lowest" — with quick-solve tips.',
    to: '/reasoning/number-arrangement',
    icon: '123',
  },
  {
    id: 'digit-operations',
    title: 'Digit Operations',
    description: 'Add or subtract from odd, even or prime digits of a long number, delete repeats or sort — then find the Nth digit, a sum or a product. Quick-solve tips included.',
    to: '/reasoning/digit-operations',
    icon: '±7',
  },
  {
    id: 'digit-positions',
    title: 'Digit Positions',
    description: 'Arrange the digits of a number in ascending or descending order, then form the smallest or largest number from the digits at chosen places — or count the digits that stay put. Quick-solve tips included.',
    to: '/reasoning/digit-positions',
    icon: '1st',
  },
  {
    id: 'family-tree',
    title: 'Family Tree',
    description: 'A family of seven in two generations — "N is the brother-in-law of A, who has only one daughter…". Work out how people are related; open the Puzzle Solver to see the tree, then come back. Easy, medium and hard.',
    to: '/reasoning/family-tree',
    icon: '🌳',
  },
  {
    id: 'statement-conclusions',
    title: 'Statement & Conclusions',
    description: 'Coded inequality chains, e.g. F > R ≥ T = E — decide which conclusions definitely follow.',
    to: '/reasoning/statement-conclusions',
    icon: '≥',
  },
  {
    id: 'statement-arguments',
    title: 'Statement & Arguments',
    description: 'Mains level · "Should X be banned?" with two or three arguments — decide which are strong. Quick exam tips, and every argument explained after the session.',
    to: '/reasoning/statement-arguments',
    icon: '⚖️',
  },
  {
    id: 'statement-effect',
    title: 'Statement & Effect',
    description: 'Mains level · an event or decision is described — pick its likely effect and dodge the causes, "should" suggestions and exaggerations. Every option explained after the session.',
    to: '/reasoning/statement-effect',
    icon: '⇢',
  },
  {
    id: 'course-of-action',
    title: 'Statement & Course of Action',
    description: 'Mains level · a problem and two or three suggested steps — decide which are practical and fair enough to follow. Every course explained after the session.',
    to: '/reasoning/course-of-action',
    icon: '🛠️',
  },
  {
    id: 'statement-inference',
    title: 'Statement & Inference',
    description: 'Mains level · a statement or passage with two or three inferences — decide which can be deduced from the facts alone. Every inference explained after the session.',
    to: '/reasoning/statement-inference',
    icon: '∴',
  },
  {
    id: 'coded-inequality',
    title: 'Coded Inequality',
    description: 'Symbols like @ # % $ & ^ stand for "greater than", "not less than", "neither greater nor less than"… Decode the statements (clauses sharing a letter) and decide which of two or three conclusions follow.',
    to: '/reasoning/coded-inequality',
    icon: '@#%',
  },
  {
    id: 'number-letter-series',
    title: 'Number & Letter Series',
    description: 'Find the next term or spot the wrong one, e.g. 3, 6, 12, 24, ? or B, D, G, K, ?',
    to: '/reasoning/number-letter-series',
    icon: '→?',
  },
  {
    id: 'coding-decoding',
    title: 'Coding–Decoding',
    description: 'Coded statements share words and codes — work out which code is which — or a word and its letter code, e.g. CASTLE is XZHGOV, so how is SILVER written?',
    to: '/reasoning/coding-decoding',
    icon: '⌗',
  },
  {
    id: 'syllogism',
    title: 'Syllogism',
    description: 'Which conclusions follow from the statements? Venn-checked verdicts, possibilities and "Only a few" at SBI PO level.',
    to: '/reasoning/syllogism',
    icon: '◐',
  },
  {
    id: 'blood-relations',
    title: 'Blood Relations',
    description: 'Pointing statements, coded relation symbols and whole-family puzzles, with every chain of relations worked out.',
    to: '/reasoning/blood-relations',
    icon: '👪',
  },
  {
    id: 'direction-sense',
    title: 'Direction Sense',
    description: 'Follow turns and walks to find the final direction and distance — plus two-person and point puzzles.',
    to: '/reasoning/direction-sense',
    icon: '🧭',
  },
  {
    id: 'ranking-order',
    title: 'Ranking & Order',
    description: 'Positions in a row or class, plus ordering sets with comparisons — each puzzle has exactly one answer.',
    to: '/reasoning/ranking-order',
    icon: '🏅',
  },
  {
    id: 'input-output',
    title: 'Input–Output',
    description: 'Decode a machine from one worked example, then predict its steps for a new input.',
    to: '/reasoning/input-output',
    icon: '⚙️',
  },
  {
    id: 'puzzle-solver',
    title: 'Puzzle Solver',
    description: 'Paste a floor or seating puzzle (text or screenshot) and watch it solved step by step — why that clue first, why nobody fits elsewhere, and what breaks if a step is changed.',
    to: '/reasoning/puzzle-solver',
    icon: '🧩',
    tool: true,
  },
  {
    id: 'syllogism-solver',
    title: 'Syllogism Solver',
    description: 'Paste a syllogism (text or screenshot) and watch the Venn diagram build, check each conclusion with animated pictures, and see why any answer you pick is right or wrong.',
    to: '/reasoning/syllogism-solver',
    icon: '◎',
    tool: true,
  },
]

export default function Reasoning() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link to="/" className="text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600">
        ← All modules
      </Link>
      <div className="mb-8 mt-2">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">Reasoning</h1>
        <p className="mt-2 text-slate-500 dark:text-slate-400">Choose a game to start practicing.</p>
        <Link to="/study/reasoning" className="mt-3 inline-block text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
          📖 New to a game? Read its study guide first →
        </Link>
      </div>

      <Link
        to="/reasoning/pyq"
        className="group mb-6 flex items-center gap-4 rounded-3xl bg-gradient-to-r from-indigo-600 to-violet-600 p-6 text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
      >
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-2xl">📚</div>
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-bold">Previous Year Questions</h2>
          <p className="mt-1 text-sm text-indigo-100">
            SBI, IBPS &amp; IBPS RRB PO / Clerk — Prelims and Mains. Filter by exam and year, star and mark questions learnt, revise later, with step-by-step solutions.
          </p>
        </div>
        <span className="font-semibold transition group-hover:translate-x-0.5">Open →</span>
      </Link>

      <div className="grid gap-5 sm:grid-cols-2">
        {REASONING_GAMES.map((g) => {
          const summary = getSummary(g.id)
          return (
            <Link
              key={g.id}
              to={g.to}
              className="group rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700 transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 text-xl font-bold text-indigo-600 dark:text-indigo-400">
                {g.icon}
              </div>
              <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-slate-100">{g.title}</h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{g.description}</p>
              <div className="mt-4 flex items-center justify-between text-sm">
                {'tool' in g && g.tool ? (
                  <span className="font-medium text-indigo-500 dark:text-indigo-300">Solver · any puzzle</span>
                ) : summary.bestAccuracy !== null ? (
                  <span className="font-medium text-emerald-600 dark:text-emerald-400">Best {Math.round(summary.bestAccuracy)}%</span>
                ) : (
                  <span className="font-medium text-slate-400 dark:text-slate-500">Not played yet</span>
                )}
                <span className="font-semibold text-indigo-600 dark:text-indigo-400 group-hover:translate-x-0.5 transition">Play →</span>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
