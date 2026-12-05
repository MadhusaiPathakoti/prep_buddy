// The arithmetic syllabus: chapters, their three levels, and a deterministic practice-set generator.
//
// Questions come from the verified template generators in src/lib/mocks/quant (each cross-checks its own answer a second way)
// plus the Boats & Streams templates in ./boats.ts; each question gets a 20-second shortcut from ./shortcuts.ts.
//
// `generatePractice(chapter, level, count, seed)` is a pure function of its arguments. That is what lets the server re-create a
// question to confirm it is genuine before it goes into the shared bank: a browser only ever sends (chapter, level, count, seed,
// which questions), never question text it could have made up (see api/_lib/qbAddPractice.js).
import { createRng } from '../mocks/rng'
import type { MockDifficulty, QuestionDraft } from '../mocks/types'
import { AGES_TPLS, PERCENTAGE_TPLS, PROFIT_TPLS, RATIO_TPLS } from '../mocks/quant/arith1'
import { INTEREST_TPLS, MIXTURE_TPLS, SPEED_TPLS, TIMEWORK_TPLS } from '../mocks/quant/arith2'
import { MENSURATION_TPLS, NUMBER_TPLS, PROB_TPLS } from '../mocks/quant/arith3'
import { Reject, type Tpl } from '../mocks/quant/util'
import type { BankTopicId } from '../qbank/types'
import { BOAT_TEMPLATES, type Drafted } from './boats'
import { GROUP as PERCENT_PROFIT } from './groups/percentProfit'
import { GROUP as RATIO_AGES } from './groups/ratioAges'
import { GROUP as MENS_NUMBER } from './groups/mensNumber'
import { GROUP as PROBABILITY } from './groups/probability'
import { GROUP as TRAINS_PIPES_RACES } from './groups/trainsPipesRaces'
import { GROUP as SURDS_CLOCKS } from './groups/surdsClocks'
import { shortcutFor, type Rule } from './shortcuts'

export type Level = 'easy' | 'medium' | 'hard'
export const LEVELS: Level[] = ['easy', 'medium', 'hard']

export const QUESTION_COUNTS = [5, 10, 15, 20, 30]
export const MAX_QUESTIONS = 30

export type ChapterId = string

/**
 * One group of chapters, kept in its own file under ./groups. `templates` are the group's own question templates (each carries its
 * own shortcut, like the Boats & Streams ones), `rules` are 20-second methods for questions made by the Quant mock generators, by
 * template name, and `chapters` name the templates each level asks. Template names are unique across every group.
 */
export interface ChapterGroup {
  chapters: Chapter[]
  templates: { name: string; gen: (rng: import('../mocks/rng').Rng, d: MockDifficulty) => QuestionDraft & Partial<Drafted> }[]
  rules: Record<string, Rule[]>
}

export interface Chapter {
  id: ChapterId
  title: string
  blurb: string
  icon: string
  /** The Quant Question Bank topic its questions are filed under. */
  topic: BankTopicId
  /** Template names asked at each level. */
  levels: Record<Level, string[]>
}

const BASE_CHAPTERS: Chapter[] = [
  {
    id: 'time-work',
    title: 'Time & Work',
    blurb: 'Work together, leaving midway, pipes and cisterns, efficiency, wages, men and women.',
    icon: '⚙',
    topic: 'time-work',
    levels: {
      easy: ['tw-together', 'tw-partial', 'tw-alternate', 'tw-mandays'],
      medium: ['tw-together', 'tw-leaves', 'tw-pipes', 'tw-efficiency', 'tw-wages', 'tw-alternate', 'tw-partial', 'tw-mandays'],
      hard: ['tw-together', 'tw-leaves', 'tw-pipes', 'tw-efficiency', 'tw-wages', 'tw-alternate', 'tw-mandays', 'tw-threepairs'],
    },
  },
  {
    id: 'time-speed-distance',
    title: 'Time, Speed & Distance',
    blurb: 'Trains and platforms, relative speed, meeting and chasing, average speed, late and early.',
    icon: '🚆',
    topic: 'speed-distance',
    levels: {
      easy: ['sd-trainplatform', 'sd-meeting', 'sd-chase'],
      medium: ['sd-trainplatform', 'sd-trains', 'sd-avgspeed', 'sd-meeting', 'sd-chase', 'sd-speedratio'],
      hard: ['sd-trainplatform', 'sd-trains', 'sd-avgspeed', 'sd-chase', 'sd-speedratio', 'sd-lateearly', 'sd-race'],
    },
  },
  {
    id: 'boats-streams',
    title: 'Boats & Streams',
    blurb: 'Upstream and downstream speeds, still water, the stream, time ratios and round trips.',
    icon: '⛵',
    topic: 'speed-distance',
    levels: {
      easy: ['bs-direct', 'sd-boat', 'bs-timeratio'],
      medium: ['sd-boat', 'bs-timeratio', 'bs-twojourneys', 'bs-upfromdown', 'bs-ntimes'],
      hard: ['sd-boat', 'bs-upfromdown', 'bs-ntimes', 'bs-roundtrip-average', 'bs-speedratio', 'bs-twojourneys'],
    },
  },
  {
    id: 'mixtures-alligation',
    title: 'Mixtures & Alligation',
    blurb: 'Alligation cross, milk and water, replacement, concentration, alloys and mixed vessels.',
    icon: '⚗',
    topic: 'mixture-alligation',
    levels: {
      easy: ['mx-weightedprice', 'mx-alligation', 'mx-milkwater'],
      medium: ['mx-alligation', 'mx-milkwater', 'mx-replacement', 'mx-concentration', 'mx-profitmix', 'mx-twovessels', 'mx-weightedprice'],
      hard: ['mx-alligation', 'mx-milkwater', 'mx-replacement', 'mx-concentration', 'mx-profitmix', 'mx-twovessels', 'mx-removeadd', 'mx-alloys'],
    },
  },
  {
    id: 'simple-interest',
    title: 'Simple Interest',
    blurb: 'Interest, amount, rate and time, doubling and tripling, two amounts, money split between rates.',
    icon: '₹',
    topic: 'interest',
    levels: {
      easy: ['si-basic', 'si-doubling'],
      medium: ['si-basic', 'si-twoamounts', 'si-doubling'],
      hard: ['si-basic', 'si-twoamounts', 'si-split'],
    },
  },
  {
    id: 'compound-interest',
    title: 'Compound Interest',
    blurb: 'CI and amount, half-yearly compounding, the CI − SI difference, instalments, rate from amounts.',
    icon: '％',
    topic: 'interest',
    levels: {
      easy: ['ci-basic', 'ci-rate-from-amounts'],
      medium: ['ci-basic', 'ci-si-diff', 'ci-halfyearly', 'ci-rate-from-amounts'],
      hard: ['ci-basic', 'ci-si-diff', 'ci-halfyearly', 'ci-instalments', 'ci-si-rate'],
    },
  },
]

const GROUPS: ChapterGroup[] = [PERCENT_PROFIT, RATIO_AGES, MENS_NUMBER, PROBABILITY, TRAINS_PIPES_RACES, SURDS_CLOCKS]

export const CHAPTERS: Chapter[] = [...BASE_CHAPTERS, ...GROUPS.flatMap((g) => g.chapters)]

export const CHAPTER_IDS = CHAPTERS.map((c) => c.id)
export const chapterById = (id: string): Chapter | undefined => CHAPTERS.find((c) => c.id === id)
export const isLevel = (v: unknown): v is Level => typeof v === 'string' && (LEVELS as string[]).includes(v)

/** Every template a chapter can use, by name. */
const TEMPLATES = new Map<string, Tpl['gen']>([
  ...[...INTEREST_TPLS, ...TIMEWORK_TPLS, ...SPEED_TPLS, ...MIXTURE_TPLS, ...PERCENTAGE_TPLS, ...PROFIT_TPLS, ...RATIO_TPLS, ...AGES_TPLS, ...MENSURATION_TPLS, ...NUMBER_TPLS, ...PROB_TPLS].map((t): [string, Tpl['gen']] => [t.name, t.gen]),
  ...BOAT_TEMPLATES.map((t): [string, Tpl['gen']] => [t.name, t.gen as Tpl['gen']]),
  ...GROUPS.flatMap((g) => g.templates).map((t): [string, Tpl['gen']] => [t.name, t.gen as Tpl['gen']]),
])

/** The difficulty the underlying generators know: they have two, medium and hard (easy asks the simplest templates at medium size). */
const GEN_DIFFICULTY: Record<Level, MockDifficulty> = { easy: 'medium', medium: 'medium', hard: 'hard' }

export interface PracticeQuestion {
  /** Unique inside a session, and the same every time the same session is regenerated. */
  id: string
  index: number
  chapter: ChapterId
  level: Level
  /** Which template made it (for tests and for choosing the shortcut). */
  template: string
  topic: BankTopicId
  stem: string
  /** Always five options (A to E). */
  options: string[]
  /** 0-based index of the correct option. */
  answer: number
  /** The standard worked solution, one step per line. */
  working: string
  /** The 20-second method, one short line per step, ending with the answer. */
  shortcut: string[]
  /** What the shortcut works out (compared with the real answer by scripts/verify-arithmetic.ts). */
  shortcutValue: number | string
}

const FALLBACK_SHORTCUT = ['Use the standard method shown in the working below.']

/**
 * A random practice set, fixed by `seed`: the same arguments always give the same questions in the same order. Questions never
 * repeat within a set, and the chapter's templates for the level are used in turn so a set is varied.
 */
export function generatePractice(chapter: ChapterId, level: Level, count: number, seed: number): PracticeQuestion[] {
  const info = chapterById(chapter)
  if (!info) throw new Error(`Unknown chapter "${chapter}".`)
  const n = Math.max(1, Math.min(MAX_QUESTIONS, Math.floor(count)))
  const rng = createRng(seed)
  const difficulty = GEN_DIFFICULTY[level]
  const names = info.levels[level]
  const out: PracticeQuestion[] = []
  const seen = new Set<string>()
  let order: string[] = []
  let guard = 0
  while (out.length < n) {
    if (++guard > n * 40) throw new Error(`Could not build ${n} different ${chapter} questions at ${level} level.`)
    if (!order.length) order = rng.shuffle(names)
    const name = order.pop() as string
    const gen = TEMPLATES.get(name)
    if (!gen) throw new Error(`Chapter "${chapter}" names an unknown template "${name}".`)
    let draft: (QuestionDraft & Partial<Drafted>) | null = null
    for (let tries = 0; tries < 300 && !draft; tries++) {
      try {
        const candidate = gen(rng, difficulty) as QuestionDraft & Partial<Drafted>
        if (!seen.has(candidate.stem)) draft = candidate
      } catch (err) {
        if (!(err instanceof Reject)) throw err
      }
    }
    if (!draft) continue
    seen.add(draft.stem)
    const sc = draft.shortcut ?? shortcutFor(name, draft.stem)
    out.push({
      id: `${chapter}-${level}-${seed}-${out.length}`,
      index: out.length,
      chapter,
      level,
      template: name,
      topic: info.topic,
      stem: draft.stem,
      options: draft.options,
      answer: draft.answer,
      working: draft.explanation,
      shortcut: sc ? sc.lines : FALLBACK_SHORTCUT,
      shortcutValue: sc ? sc.value : '',
    })
  }
  return out
}

/** A new random seed for a session. */
export const newSeed = (): number => (Math.random() * 0xffffffff) >>> 0
