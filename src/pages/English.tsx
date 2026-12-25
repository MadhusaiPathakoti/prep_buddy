import { Link } from 'react-router-dom'
import { getSummary } from '../lib/storage'

export const ENGLISH_GAMES = [
  {
    id: 'english-subject',
    title: 'Learn English',
    description: 'The most asked English topics of SBI and IBPS exams, one chapter at a time: simple rules, exam traps, examples and new AI practice questions. Mark chapters as learnt, then revise them in a game.',
    to: '/english/subject',
    icon: '🎓',
  },
  {
    id: 'daily-checklist',
    title: 'Daily Checklist',
    description: "Upload each day's checklist PDF and learn its synonyms, antonyms, vocabulary, idioms, phrasal verbs and one-word substitutes. Play any day again, with your full history.",
    to: '/english/daily-checklist',
    icon: '🗓️',
  },
  {
    id: 'daily-editorial',
    title: 'Daily Editorial Analysis',
    description: "Upload each day's editorial PDF and learn its vocabulary (meaning, synonyms, antonyms, example), one-word substitutes, phrasal verbs and idioms, each with its picture. Play picture, meaning, synonym and fill-the-blank games, with your full history.",
    to: '/english/daily-editorial',
    icon: '📰',
  },
  {
    id: 'perfection-vocab',
    title: 'Perfection Vocab',
    description: "Upload each day's Vocab of Perfection PDF and learn its words with meanings and example sentences. Mark a day as learnt to add its words to your bank, then revise with flashcards, a quiz and six games.",
    to: '/english/perfection-vocab',
    icon: '💎',
  },
  {
    id: 'my-words-daily',
    title: 'My Words',
    description: 'Revise everything you learnt or starred in every English game: Daily Mixed Review, Fill the Blank, Match Pairs and Use It Right.',
    to: '/english/my-words',
    icon: '⭐',
  },
  {
    id: 'root-words-revise',
    title: 'Root Words',
    description: 'Learn 3 to 5 Latin and Greek roots a day, each with every word built from it: pronunciation, usage, examples, synonyms and antonyms. Then revise them in a quiz.',
    to: '/english/root-words',
    icon: '🌳',
  },
  {
    id: 'descriptive-writing',
    title: 'Descriptive Writing',
    description: 'SBI PO Mains level email, report, précis, situation analysis, essay and letter writing: past-paper analysis, a prep guide, timed practice with model answers and AI feedback, and a 30-minute mock.',
    to: '/english/descriptive',
    icon: '🖋️',
  },
  {
    id: 'grammar-rules',
    title: 'Grammar Rules',
    description: 'Learn all 120 rules one by one, name the rule behind a sentence, and track mastery with spaced-repetition reviews.',
    to: '/english/grammar-rules',
    icon: '📐',
  },
  {
    id: 'vocabulary',
    title: 'Vocabulary',
    description: 'Learn words from the bank, then test yourself at easy, medium, or hard.',
    to: '/english/vocabulary',
    icon: '📚',
  },
  {
    id: 'mnemonic-vocab',
    title: 'Mnemonic Vocabulary',
    description: 'Learn 1000+ words a few a day with cartoons and memory tricks, star them, then revise your freshest favourites with a picture game.',
    to: '/english/mnemonic-vocab',
    icon: '🧠',
  },
  {
    id: 'confusing-words',
    title: 'Homophones & Confusing Words',
    description: 'Advice or advise, principal or principle? Learn 10 random pairs a day with a memory trick for each, star them, then revise the favourites of any dates.',
    to: '/english/confusing-words',
    icon: '👯',
  },
  {
    id: 'hindu-vocab',
    title: 'The Hindu Vocabulary',
    description: '1700+ power words from The Hindu editorials with Hindi meanings, synonyms, antonyms and two examples each — learn a few random ones daily, then play a practice game.',
    to: '/english/hindu-vocab',
    icon: '📰',
  },
  {
    id: 'idioms',
    title: 'Idioms',
    description: 'Learn common idioms and phrases, then test yourself at easy, medium, or hard.',
    to: '/english/idioms',
    icon: '💬',
  },
  {
    id: 'one-word-substitution',
    title: 'One Word Substitution',
    description: 'Learn phrases and their one-word replacements, then test yourself at easy, medium, or hard.',
    to: '/english/one-word-substitution',
    icon: '🔤',
  },
  {
    id: 'phrasal-verbs',
    title: 'Phrasal Verbs',
    description: 'Learn common phrasal verbs, then test yourself at easy, medium, or hard.',
    to: '/english/phrasal-verbs',
    icon: '🔀',
  },
  {
    id: 'synonyms',
    title: 'Synonyms',
    description: 'Learn words and their synonyms, then test yourself at easy, medium, or hard.',
    to: '/english/synonyms',
    icon: '🟰',
  },
  {
    id: 'antonyms',
    title: 'Antonyms',
    description: 'Learn words and their opposites, then test yourself at easy, medium, or hard.',
    to: '/english/antonyms',
    icon: '↔️',
  },
  {
    id: 'phrase-rearrangement',
    title: 'Phrase Rearrangement',
    description: 'Reorder 5 jumbled parts of a sentence against the clock. Pick your genre, question count, and time per question.',
    to: '/english/phrase-rearrangement',
    icon: '🧩',
  },
  {
    id: 'fillers',
    title: 'Fillers',
    description: 'Judge which of 3 candidate words fit a sentence\'s blank, against the clock. Pick your genre, question count, and time per question.',
    to: '/english/fillers',
    icon: '✏️',
  },
  {
    id: 'error-detection',
    title: 'Error Detection',
    description: 'Spot the one part with a grammar error in a 4-part sentence, against the clock — then learn why from a full explanation.',
    to: '/english/error-detection',
    icon: '🔍',
  },
  {
    id: 'cloze-test',
    title: 'Cloze Test',
    description: 'Fill each blank in a passage with the word that keeps it coherent, against the clock, or judge words I, II and III in the mains style, with the grammar explained for each.',
    to: '/english/cloze-test',
    icon: '📝',
  },
  {
    id: 'word-usage',
    title: 'Word Usage',
    description: 'A word and three sentences: find the ones that use it properly, and see why each is right or wrong. Star words, revise the learned ones and play from your favourites.',
    to: '/english/word-usage',
    icon: '✅',
  },
  {
    id: 'word-sequence',
    title: 'Word Sequence',
    description: 'Four bold words in a sentence are in the wrong places. Pick the sequence, such as DCBA, that puts them right, and see why each word belongs where it does.',
    to: '/english/word-sequence',
    icon: '🔡',
  },
  {
    id: 'column-match',
    title: 'Match the Columns',
    description: 'Join the sentence parts in Column I to those in Column II and pick the best combination. The solution gives each full sentence and the grammar that joins it.',
    to: '/english/column-match',
    icon: '🔗',
  },
  {
    id: 'para-jumble',
    title: 'Para Jumbles',
    description: 'Put 5-6 shuffled sentences back into a coherent paragraph, against the clock — with the clues explained afterward.',
    to: '/english/para-jumble',
    icon: '📑',
  },
  {
    id: 'sentence-improvement',
    title: 'Sentence Improvement',
    description: 'Replace the underlined part to fix the sentence — or spot that it needs no correction — against the clock.',
    to: '/english/sentence-improvement',
    icon: '🛠️',
  },
  // keep the dictionary last
  {
    id: 'dictionary',
    title: 'PrepBuddy Dictionary',
    description: 'Search any word for its meaning, pronunciation, synonyms, antonyms, two examples and a picture to remember it. Star words and revise them in a game.',
    to: '/english/dictionary',
    icon: '📕',
  },
]

export default function English() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link to="/" className="text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600">
        ← All modules
      </Link>
      <div className="mb-8 mt-2">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">English</h1>
        <p className="mt-2 text-slate-500 dark:text-slate-400">Choose a game to start practicing.</p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {ENGLISH_GAMES.map((g) => {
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
                {summary.bestAccuracy !== null ? (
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
