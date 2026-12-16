import { BANKING_CHAPTERS, COMPUTER_CHAPTERS } from './meta'
import { INDIA_CHAPTERS } from './metaIndia'
import { GEOGRAPHY_CHAPTERS, INSURANCE_CHAPTERS, INTERNATIONAL_CHAPTERS, POLITY_CHAPTERS, STATIC_GK_CHAPTERS } from './metaStatic'
import type { CaChapterMeta } from './types'

/** A General Awareness book: its chapters plus the names, keys and URLs its pages use. */
export interface BookConfig {
  /** URL segment: /general-awareness/<id>/… */
  id: string
  /** "Computer Awareness" */
  name: string
  icon: string
  /** One-liner for the General Awareness hub card. */
  blurb: string
  /** Tagline in the hub banner. */
  tagline: string
  /** Favourites and quiz history are stored under these (and synced across devices like other banks). */
  bankKey: string
  gameId: string
  chapters: CaChapterMeta[]
  /** Gradient classes for the hub banner and the book cover. */
  heroGradient: string
  coverGradient: string
  /** Emoji on the cover spine. */
  coverIcon: string
  /** What one chapter is called on its card ("state / UT"); "chapter" when missing. */
  unit?: { one: string; many: string }
  /** The book has "Guess the State" clues in its chapters. */
  guessGame?: boolean
}

export const BOOKS: BookConfig[] = [
  {
    id: 'computer',
    name: 'Computer Awareness',
    icon: '💻',
    blurb: 'An illustrated book — hardware to AI — with a mind map at the end of every chapter, a big MCQ question bank, a play-quiz and starred favourites.',
    tagline: 'From the abacus to AI — read it, map it, then quiz yourself until it sticks.',
    bankKey: 'computer-awareness',
    gameId: 'computer-awareness',
    chapters: COMPUTER_CHAPTERS,
    heroGradient: 'from-indigo-500 via-violet-600 to-fuchsia-600',
    coverGradient: 'from-slate-900 via-indigo-900 to-violet-800',
    coverIcon: '💻',
  },
  {
    id: 'banking',
    name: 'Banking Awareness',
    icon: '🏦',
    blurb: 'RBI, banks, monetary policy, schemes and digital banking as an illustrated book with mnemonics, chapter mind maps, a big MCQ bank (with past-year questions), a play-quiz and favourites.',
    tagline: 'RBI to UPI — memory tricks, mind maps and past-year questions for banking exams.',
    bankKey: 'banking-awareness',
    gameId: 'banking-awareness',
    chapters: BANKING_CHAPTERS,
    heroGradient: 'from-emerald-600 via-teal-600 to-sky-700',
    coverGradient: 'from-slate-900 via-emerald-900 to-teal-800',
    coverIcon: '🏦',
  },
  {
    id: 'insurance',
    name: 'Insurance Awareness',
    icon: '🛡️',
    blurb: 'For LIC, NIACL, NICL, OICL, UIIC and GIC Re exams: insurance basics, life, health, motor, fire and marine cover, claims, reinsurance, laws, marketing and financial planning — with memory tricks, past-paper questions and a quiz.',
    tagline: 'Risk to reinsurance — the insurance and marketing paper of LIC and general insurance exams, in simple words.',
    bankKey: 'insurance-awareness',
    gameId: 'insurance-awareness',
    chapters: INSURANCE_CHAPTERS,
    heroGradient: 'from-blue-600 via-indigo-600 to-cyan-600',
    coverGradient: 'from-slate-900 via-blue-900 to-cyan-800',
    coverIcon: '🛡️',
  },
  {
    id: 'geography',
    name: 'Geography & Environment',
    icon: '🌏',
    blurb: 'Ramsar sites, national parks, UNESCO heritage, strategic straits, dams, ports and airports — with mind maps, a question bank and a quiz.',
    tagline: 'Wetlands to waterways — the places banking exams keep asking about.',
    bankKey: 'geography-awareness',
    gameId: 'geography-awareness',
    chapters: GEOGRAPHY_CHAPTERS,
    heroGradient: 'from-teal-500 via-cyan-600 to-blue-700',
    coverGradient: 'from-slate-900 via-teal-900 to-cyan-800',
    coverIcon: '🌏',
  },
  {
    id: 'polity',
    name: 'Polity, Schemes & Governance',
    icon: '⚖️',
    blurb: 'Constitution schedules and articles, Parliament, flagship schemes, Maharatna and Navratna PSEs, and regulators like PFRDA, IRDAI and IFSCA.',
    tagline: 'Articles, schedules, schemes and statutory bodies — the governance GA paper.',
    bankKey: 'polity-awareness',
    gameId: 'polity-awareness',
    chapters: POLITY_CHAPTERS,
    heroGradient: 'from-orange-500 via-amber-600 to-yellow-600',
    coverGradient: 'from-slate-900 via-orange-900 to-amber-800',
    coverIcon: '⚖️',
  },
  {
    id: 'international',
    name: 'International Organisations',
    icon: '🌐',
    blurb: 'UN agencies, global bodies, BRICS, QUAD, SCO and other blocs, climate accords and COP summits, and countries with capitals and currencies.',
    tagline: 'Headquarters, founding years and summits — the world in one book.',
    bankKey: 'international-awareness',
    gameId: 'international-awareness',
    chapters: INTERNATIONAL_CHAPTERS,
    heroGradient: 'from-sky-500 via-blue-600 to-indigo-700',
    coverGradient: 'from-slate-900 via-sky-900 to-indigo-800',
    coverIcon: '🌐',
  },
  {
    id: 'static-gk',
    name: 'Miscellaneous Static GK',
    icon: '📚',
    blurb: 'Important days, books and authors, awards, sports trophies and events, and the agricultural revolutions — quick facts with a bank and a quiz.',
    tagline: 'Days, books, awards, sports and revolutions — the fast-scoring static GK.',
    bankKey: 'static-gk-awareness',
    gameId: 'static-gk-awareness',
    chapters: STATIC_GK_CHAPTERS,
    heroGradient: 'from-rose-500 via-pink-600 to-fuchsia-700',
    coverGradient: 'from-slate-900 via-rose-900 to-fuchsia-800',
    coverIcon: '📚',
  },
  {
    id: 'india',
    name: 'Learn India',
    icon: '🧭',
    blurb: 'All 28 states and 8 union territories, one chapter each: symbols, rivers and dams, parks, dances, festivals, GI tags, heritage and power plants — with mind maps, a question bank, a quiz and a Guess the State game.',
    tagline: 'Every state and union territory, one chapter each — read it, map it, then guess it.',
    bankKey: 'learn-india',
    gameId: 'learn-india',
    chapters: INDIA_CHAPTERS,
    heroGradient: 'from-orange-500 via-rose-500 to-emerald-600',
    coverGradient: 'from-orange-800 via-slate-900 to-emerald-900',
    coverIcon: '🧭',
    unit: { one: 'state / UT', many: 'states & UTs' },
    guessGame: true,
  },
]

export function getBook(id: string | undefined): BookConfig | undefined {
  return BOOKS.find((b) => b.id === id)
}

export function basePath(book: BookConfig): string {
  return `/general-awareness/${book.id}`
}

export function chapterOf(book: BookConfig, chapterId: string): CaChapterMeta | undefined {
  return book.chapters.find((c) => c.id === chapterId)
}
