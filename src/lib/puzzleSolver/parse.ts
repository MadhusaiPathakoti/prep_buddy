// Text → Puzzle. Reads the usual bank-exam wording of a "people on floors / in a row, each with a city / colour / …" puzzle:
//   header   "Eight persons - A, B, D … live on eight different floors …"       → people, floors or a row
//   category "Each of them is from a different city - Nagpur, Delhi, …"          → one extra category per such sentence
//   clues    "T lives two floors below the person from Bhopal." and friends     → atoms (see types.ts)
// Anything it cannot read is returned in `unparsed` rather than guessed at, so the solver never works from a wrong clue silently.
import { sameTerm } from './core'
import { enumerate } from './engine'
import { MAX_N, type Atom, type Axis, type Category, type CountRule, type Clue, type Puzzle, type Term, type VarTerm } from './types'

export interface ParseSummary {
  people: string[]
  axis: Axis
  topDown: boolean
  cats: Category[]
  labels?: string[]
  unit?: string
  facing?: 'in' | 'out'
  cols?: number
  flats?: string[]
  noun?: string
  place?: string
  rowLen?: number
  /** some people face north and some south (left / right are as seen by the second person named) */
  mixed?: boolean
  /** a table with corners and sides (square, pentagon-shaped …) */
  square?: boolean
  hierarchy?: { unit: string; up: string; down: string }
  mirror?: boolean
  shape?: string
  cornersIn?: boolean
  /** no seating or order at all: people are only matched with attributes */
  unordered?: boolean
  /** the only attribute is one that people share: nothing is arranged */
  pinned?: boolean
  /** more dates than people: every date of every month, in order (the unused ones stay vacant) */
  dates?: string[]
  slotUnit?: string
}

export interface ParseResult {
  puzzle: Puzzle | null
  summary: ParseSummary | null
  errors: string[] // problems that stop the solver
  warnings: string[]
  unparsed: string[] // clue sentences that were not understood
  questions: string[] // question lines found in the text (not solved here)
}

const NUM: Record<string, number> = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 }
const ORD: Record<string, number> = { first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7, eighth: 8, ninth: 9, tenth: 10 }
const COUNT_NOUN = '(?:persons?|people|events?|ones?|floors?|seats?|boxes|box|others?|friends?|students?|members?|boys?|girls?|men|women|individuals?|days?|dates?|weeks?|months?|years?|places?)'
const ENT = '@(\\d+)'
const ARTICLE_NOUNS = new Set(['person', 'man', 'woman', 'boy', 'girl', 'friend', 'student', 'floor', 'seat', 'row', 'few', 'couple', 'number', 'different', 'certain', 'particular', 'lot', 'building', 'group', 'member', 'colleague', 'child'])

// ─── text clean-up and sentence splitting ────────────────────────────────────

function normalizeText(raw: string): string {
  return raw
    .replace(/\r/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[‐-―−]/g, '-')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\$\s*(\d+)\s*\^\s*\{?\s*(?:\\(?:text|mathrm)\s*)?\{?\s*(st|nd|rd|th)\s*\}?\s*\}?\s*\$/g, '$1$2') // a screenshot read as LaTeX: "$1^{\text{st}}$" → "1st"
    .replace(/\$([^$\n]*)\$/g, '$1')
    .replace(/\bviz\.?\s*,?\s*/gi, ' - ') // "Seven persons viz. A, B, C" / "different profession viz. Dentist, Farmer"
    .replace(/\bi\.\s*e\.\s*,?/gi, ' - ') // "different fruits i.e., Banana, Cherry …" introduces the list like a dash would
    .replace(/(\d)\s+(st|nd|rd|th)\b/gi, '$1$2') // "sits 4 th to the right" copied with a gap
    .replace(/([a-z]{3,}[.?!])(?=[A-Z][a-z])/g, '$1 ') // "same order.Two persons sit between D and F" (no space after the full stop)
    .replace(/ /g, ' ')
}

function splitSentences(text: string): string[] {
  const chunks: string[] = []
  let cur = ''
  for (const line of text.split('\n').map((l) => l.trim())) {
    if (!line) {
      if (cur) chunks.push(cur)
      cur = ''
      continue
    }
    cur = cur ? `${cur} ${line}` : line
    if (/[.?!:]\)?$/.test(line)) {
      chunks.push(cur)
      cur = ''
    }
  }
  if (cur) chunks.push(cur)
  const out: string[] = []
  for (const ch of chunks)
    for (const s of ch.split(/(?<=[.?!]\)?)\s+(?=[A-Z0-9("])/)) {
      const t = s
        .trim()
        .replace(/^(?:\d+[.)]|\([a-z0-9]{1,3}\)|[-*•])\s+/i, '')
        .trim()
      if (t) out.push(t)
    }
  return out
}

const isBoilerplate = (s: string): boolean =>
  /^(?:directions?|study|read|answer|refer|based on|solve)\b/i.test(s) || (/[:]$/.test(s) && /\b(?:following|below|given|information|questions?)\b/i.test(s)) || /^q(?:uestion)?\s*\d+/i.test(s)
const isQuestion = (s: string): boolean => /\?\s*$/.test(s) || /^(?:who|which|what|how many|where|whose|whom|when)\b.*\?/i.test(s)

// ─── header: people, axis, categories ────────────────────────────────────────

/** "Some of them face the centre, while the remaining face away from it": a table where each person faces their own way */
const MIXED_CIRCLE = /\b(?:some|remaining|rest|others?)\b[^.]*?\bfacing\b[^.]*?\b(?:cent(?:re|er)|inside)\b[^.]*?\b(?:some|remaining|rest|others?)\b[^.]*?\bfacing\b[^.]*?\b(?:away|outside)/i

const NAME_LIST = /\b([A-Z][A-Za-z]*(?:\s*(?:,\s*and|,|\band\b|&)\s*[A-Z][A-Za-z]*){2,})\b/

function parseNames(list: string): string[] {
  return list
    .split(/\s*(?:,\s*and|,|\band\b|&)\s*/)
    .map((s) => s.trim())
    .filter(Boolean)
}

const singular = (w: string): string => {
  const s = w.trim().toLowerCase()
  if (s.endsWith('ies')) return `${s.slice(0, -3)}y`
  if (/(?:ss|x|ch|sh|z)es$/.test(s)) return s.slice(0, -2)
  if (s.endsWith('s') && !s.endsWith('ss')) return s.slice(0, -1)
  return s
}

interface CatSentence {
  name: string
  values: string[]
}

/** "class 1, class 2, … class 8" / "1, 2, … 8": a list that is just the numbers 1 … n (with a common noun) */
function numberedFromList(values: string[], n: number, catName: string): { noun: string } | null {
  const parsed = values.map((v) => v.trim().match(/^([A-Za-z]+)?\s*(\d+)$/))
  if (parsed.some((m) => !m)) return null
  const nouns = new Set(parsed.map((m) => (m as RegExpMatchArray)[1]?.toLowerCase() ?? ''))
  if (nouns.size !== 1) return null
  const nums = parsed.map((m) => Number((m as RegExpMatchArray)[2])).sort((a, b) => a - b)
  if (!nums.every((v, i) => v === i + 1) || nums.length !== n) return null
  const noun = [...nouns][0] || catName
  return /^(?:class|floor|level|grade|standard|rank|step|stage|tier|year)$/.test(noun) ? { noun } : null
}

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']
const ordSuffix = (k: number) => (k % 100 >= 11 && k % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][k % 10 < 4 ? k % 10 : 0])

/**
 * "Each person holds different ranks from I to VI": the values are I … VI, never listed one by one. The text then says "IIIrd rank",
 * "Vth rank", "top rank" (= rank I), "lowest rank" (= the last one).
 */
function parseRankRange(s: string, n: number): (Category & { aliases: string[][] }) | { error: string } | null {
  const m = s.match(/\b(?:different|distinct)\s+([a-z]+)\s+from\s+([IVXivx]+|\d+)\s+to\s+([IVXivx]+|\d+)\b/)
  if (!m) return null
  const num = (w: string) => (/^\d+$/.test(w) ? Number(w) : ROMAN.indexOf(w.toUpperCase()))
  const from = num(m[2])
  const to = num(m[3])
  if (from < 1 || to < from) return null
  if (to - from + 1 !== n) return { error: `"${m[1]}" run from ${m[2]} to ${m[3]} (${to - from + 1} values) but there are ${n} people — they must match.` }
  const roman = !/^\d+$/.test(m[2])
  const name = singular(m[1])
  const values = Array.from({ length: n }, (_, i) => (roman ? ROMAN[from + i] : String(from + i)))
  const aliases = values.map((v, i) => {
    const k = from + i
    const base = roman ? [`${v}${ordSuffix(k)}`, `${v}th`, `${v}st`, `${v}nd`, `${v}rd`] : [`${k}${ordSuffix(k)}`]
    const out = [...new Set(base)].flatMap((b) => [`${b} ${name}`, b])
    if (i === 0) out.push(`top ${name}`, `topmost ${name}`, `highest ${name}`, `first ${name}`)
    if (i === n - 1) out.push(`lowest ${name}`, `bottom ${name}`, `last ${name}`)
    return out
  })
  return { name, values, aliases }
}

/** "born in 8 different years i.e. 1998, 2005, …": the positions are those years, earliest first (and the numbers are kept for age clues) */
function yearOrder(cs: { name: string; values: string[] }): { labels: string[]; values: number[] } | null {
  if (cs.name !== 'year' || !cs.values.every((v) => /^\d{4}$/.test(v.trim()))) return null
  const values = cs.values.map((v) => Number(v.trim())).sort((a, b) => a - b)
  return { labels: values.map(String), values }
}

/** a test on a number from words such as "a perfect square number", "a multiple of 11", "odd", "more than 30" */
function numberPredicate(txt: string): ((v: number) => boolean) | null {
  const t = txt.replace(/\b(?:number|age|year)\b/g, ' ').replace(/\s+/g, ' ').trim()
  const isPrime = (k: number) => k > 1 && Array.from({ length: Math.max(0, Math.floor(Math.sqrt(k)) - 1) }, (_, i) => i + 2).every((d) => k % d !== 0)
  let m: RegExpMatchArray | null
  if (/^(?:a |an )?perfect square$/.test(t)) return (v) => v >= 0 && Number.isInteger(Math.sqrt(v))
  if (/^(?:a |an )?perfect cube$/.test(t)) return (v) => v >= 0 && Number.isInteger(Math.round(Math.cbrt(v))) && Math.round(Math.cbrt(v)) ** 3 === v
  if (/^(?:a |an )?prime$/.test(t)) return isPrime
  if (/^(?:a |an )?(?:composite)$/.test(t)) return (v) => v > 3 && !isPrime(v)
  if (/^(?:an )?odd$/.test(t)) return (v) => v % 2 === 1
  if (/^(?:an )?even$/.test(t)) return (v) => v % 2 === 0
  if ((m = t.match(/^(?:a )?multiple of (\d+)$/) ?? t.match(/^divisible by (\d+)$/))) return (v) => v % Number(m![1]) === 0
  if ((m = t.match(/^(?:more|greater|higher|older) than (\d+)$/))) return (v) => v > Number(m![1])
  if ((m = t.match(/^(?:less|lower|smaller|fewer|younger) than (\d+)$/))) return (v) => v < Number(m![1])
  if ((m = t.match(/^(?:at least|not less than) (\d+)$/))) return (v) => v >= Number(m![1])
  if ((m = t.match(/^(?:at most|not more than) (\d+)$/))) return (v) => v <= Number(m![1])
  if ((m = t.match(/^between (\d+) and (\d+)$/))) return (v) => v > Number(m![1]) && v < Number(m![2])
  return null
}

function parseCategorySentence(s: string): CatSentence | null {
  const m = s.match(/\bdifferent\s+([a-z][a-z' ]*?)\s*,?\s*(?:-|:|\(|\bamong\b|\bnamely\b)\s*(.+)$/i)
  if (!m) return null
  let rest = m[2].replace(/\([^)]*\)/g, ' ').replace(/[.)]+\s*$/, '')
  rest = rest.replace(/\s+/g, ' ').trim()
  rest = rest.replace(/[,;]?\s*(?:(?:but|though|although)\s+)?not\s+(?:necessarily\s+)?in\s+the\s+same\s+order\.?\s*$/i, '').trim() // "… but not in the same order"
  rest = rest.replace(/[,;]?\s*with\s+(?:one|two|three|four|\d+)\s+[a-z ]+?(?:working|living|staying|liking|having)?\s*(?:in|at|for)?\s*(?:each|every|a)\s+[a-z]+\.?\s*$/i, '').trim() // "… with two friends working in each city"
  rest = rest.replace(/[\s-]+(?:in|within|during|over|of)\s+(?:a|an|the|one)\s+(?:same\s+)?(?:week|month|year|day)\b.*$/i, '').trim().replace(/^(?:namely|viz\.?)\s+/i, '') // "… Bajaj and Benelli in a week"
  if (!rest.includes(',') && !/\band\b/i.test(rest)) return null
  // "₹55,000, ₹70,000": a comma between digit groups of three is a thousands separator, not a list separator
  const SEP = '\u0001'
  const values = rest
    .replace(/(\d),(\d{3})(?!\d)/g, `$1${SEP}$2`)
    .split(/\s*(?:,\s*and\s+|,|;|\band\b)\s*/i)
    .map((v) => v.trim().replace(/[.]+$/, '').split(SEP).join(','))
    .filter(Boolean)
  if (values.length < 3) return null
  return { name: singular(m[1]), values }
}

// ─── mentions ────────────────────────────────────────────────────────────────

interface Lexicon {
  n: number
  axis: Axis
  topDown: boolean
  people: string[]
  cats: Category[]
  valueRe: RegExp | null
  valueIndex: Map<string, { c: number; i: number }>
  personRe: RegExp
  /** round table: everyone faces the centre ('in') or away from it ('out'), which decides what clockwise means */
  facing?: 'in' | 'out'
  /** axis 'order' with named positions ("July"): the names, matched like values but standing for a fixed position */
  labels?: string[]
  posRe: RegExp | null
  /** axis 'grid': flats per floor, their letters west → east, and a matcher for "flat B" */
  cols?: number
  flats?: string[]
  flatRe: RegExp | null
  /** axis 'tworow': people per row */
  rowLen?: number
  /** axis 'order' made of (month, date) slots: the months in calendar order and the dates; slot = month * dates + date */
  birth?: { months: string[]; dates: number[]; slotMode?: boolean }
  /** a category split by rows (two facing rows): category of row 1 → category of row 2; a plain value name means "in either row" */
  splitAlt?: Map<number, number>
  /** people face north or south: index (within the categories) of the 'direction' category */
  dirCat?: number
  /** axis 'order' made of numbers (birth years) or calendar names (months, weekdays): the number of every position on the calendar, and the base year that turns a year into an age */
  values?: number[]
  baseYear?: number
  /** the calendar unit clues count in ("month", "year", "day"): "three months before" is then the real gap on the calendar */
  calendarUnit?: string
  /** fewer people than the floors of a building ("a nine-storied building", 8 people): the floors, each person on one, some stay vacant */
  floorSlots?: { labels: string[] }
  /** fewer people than the seven days of a week: the days (from the named first day), each person on one, one or more days vacant */
  daySlots?: { labels: string[] }
  /** everyone faces south: left and right are swapped relative to the positions (west → east) */
  mirror?: boolean
  /** a table with corners and sides: even seats are corners, odd seats the middles of the sides */
  square?: boolean
  /** true when the people at the corners face the centre (the people on the sides then face outside) */
  cornersIn?: boolean
}

const isVar = (t: Term): t is VarTerm => t.k !== 'r'

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

function buildLexicon(people: string[], cats: Category[], axis: Axis, topDown: boolean, labels?: string[], building?: { cols: number; flats: string[] }, rowLen?: number): Lexicon {
  const valueIndex = new Map<string, { c: number; i: number }>()
  const all: string[] = []
  cats.forEach((cat, c) =>
    cat.values.forEach((v, i) => {
      if (cat.aliases) {
        for (const al of cat.aliases[i]) {
          valueIndex.set(al.toLowerCase(), { c, i })
          all.push(al)
        }
        return
      }
      valueIndex.set(v.toLowerCase(), { c, i })
      all.push(v)
    }),
  )
  // the list says "Bananas" but a clue says "the box which contains Banana": a plural / singular spelling means the same value
  cats.forEach((cat, c) =>
    cat.values.forEach((v, i) => {
      const w = v.toLowerCase()
      if (!/^[a-z]{4,}$/.test(w)) return
      const forms = new Set<string>([`${w}s`, `${w}es`])
      if (w.endsWith('y')) forms.add(`${w.slice(0, -1)}ies`)
      if (w.endsWith('ies')) forms.add(`${w.slice(0, -3)}y`)
      if (w.endsWith('es')) forms.add(w.slice(0, -2))
      if (w.endsWith('s')) forms.add(w.slice(0, -1))
      for (const f of forms) {
        if (f.length < 4 || valueIndex.has(f)) continue
        valueIndex.set(f, { c, i })
        all.push(f)
      }
    }),
  )
  // the list says "VicePresident" but a clue says "the Vice-President" / "Vice President": the same value in another spelling
  cats.forEach((cat, c) =>
    cat.values.forEach((v, i) => {
      const parts = v.match(/[A-Z][a-z]+|[a-z]+|\d+/g)
      const joined = v.replace(/[\s-]+/g, '')
      const variants = new Set<string>()
      if (/^[A-Z][a-z]+(?:[A-Z][a-z]+)+$/.test(v) && parts && parts.length === 2) {
        variants.add(parts.join('-'))
        variants.add(parts.join(' '))
      } else if (/^[A-Za-z]+[\s-][A-Za-z]+$/.test(v)) {
        variants.add(v.replace(/[\s-]+/, '-'))
        variants.add(v.replace(/[\s-]+/, ' '))
        variants.add(joined)
      }
      for (const f of variants) {
        if (valueIndex.has(f.toLowerCase())) continue
        valueIndex.set(f.toLowerCase(), { c, i })
        all.push(f)
      }
    }),
  )
  all.sort((a, b) => b.length - a.length)
  const valueRe = all.length ? new RegExp(`(?<![A-Za-z0-9])(?:${all.map(escapeRe).join('|')})(?![A-Za-z0-9])`, 'gi') : null
  const personRe = new RegExp(`(?<![A-Za-z0-9'])(${[...people].sort((a, b) => b.length - a.length).map(escapeRe).join('|')})(?![A-Za-z0-9])`, 'g')
  const posRe = labels ? new RegExp(`(?<![A-Za-z0-9])(?:${[...labels].sort((a, b) => b.length - a.length).map(escapeRe).join('|')})(?![A-Za-z0-9])`, 'gi') : null
  const flatRe = building ? /\b[Ff]lats?\s+([A-Z])\b/g : null
  return { n: people.length, axis, topDown, people, cats, valueRe, valueIndex, personRe, labels, posRe, cols: building?.cols, flats: building?.flats, flatRe, rowLen }
}

/** "may" / "march" in lower case are ordinary English words, not months */
const LOWER_WORDS = new Set(['may', 'march'])

/** Replaces every person / value in the sentence by an @k placeholder and returns the mentions in order. */
function extract(sentence: string, lex: Lexicon): { text: string; ments: Term[] } {
  const ments: Term[] = []
  let t = sentence
  if (lex.valueRe) {
    t = t.replace(lex.valueRe, (m) => {
      const hit = lex.valueIndex.get(m.toLowerCase())
      if (!hit) return m
      ments.push({ k: 'v', c: hit.c, i: hit.i })
      return ` @${ments.length - 1} `
    })
  }
  if (lex.posRe && lex.labels) {
    const labels = lex.labels
    t = t.replace(lex.posRe, (m) => {
      if (m === m.toLowerCase() && LOWER_WORDS.has(m)) return m
      const f = labels.findIndex((l) => l.toLowerCase() === m.toLowerCase())
      if (f < 0) return m
      ments.push({ k: 'f', f })
      return ` @${ments.length - 1} `
    })
  }
  if (lex.flatRe && lex.flats) {
    const flats = lex.flats
    t = t.replace(lex.flatRe, (m, letter: string) => {
      const c = flats.indexOf(letter.toUpperCase())
      return c < 0 ? m : ` colx${c} `
    })
  }
  t = t.replace(lex.personRe, (m: string, _g: string, offset: number, whole: string) => {
    const i = lex.people.indexOf(m)
    if (i < 0) return m
    if (m.length === 1 && /^[AI]$/.test(m)) {
      const before = whole.slice(0, offset).trim()
      const atStart = before === '' || /[,.;:(]$/.test(before)
      const next = whole.slice(offset + 1).trim().split(/\s+/)[0]?.toLowerCase().replace(/[^a-z]/g, '') ?? ''
      if (atStart && ARTICLE_NOUNS.has(next)) return m
    }
    ments.push({ k: 'p', i })
    return ` @${ments.length - 1} `
  })
  return { text: t.replace(/\s+/g, ' ').trim(), ments }
}

// ─── skeleton and clause patterns ────────────────────────────────────────────

/**
 * "the one who stands third to the right of @3" / "the one who faces @5": a person described by where they are, not by name.
 * Each becomes a derived mention appended to `ments` (see Term kind 'r'); the clause then reads as if it named that person.
 */
function foldDerived(sIn: string, ments: Term[], axis: Axis): string {
  let s = sIn
  const WHO = '(?:the\\s+)?(?:one|person|man|woman|boy|girl|friend|student)\\s+(?:(?:who|that|which)\\s+)?(?:[a-z]+\\s+){0,2}?'
  const opp = new RegExp(`\\b${WHO}(?:opposite|faces?|facing)\\s+@(\\d+)`, 'g')
  const shift = new RegExp(`\\b${WHO}(?:the\\s+)?(#\\d+|\\d+|immediately)\\s+(?:(?:seats?|places?|positions?|persons?)\\s+)?(left|right)\\s+of\\s+@(\\d+)`, 'g')
  for (let round = 0; round < 2; round++) {
    if (axis === 'tworow')
      s = s.replace(opp, (_m, b: string) => {
        ments.push({ k: 'r', base: ments[Number(b)], op: 'opp', d: 0 })
        return ` @${ments.length - 1} `
      })
    s = s.replace(shift, (_m, dist: string, side: string, b: string) => {
      const k = dist === 'immediately' ? 1 : Number(dist.replace('#', ''))
      ments.push({ k: 'r', base: ments[Number(b)], op: 'shift', d: side === 'left' ? -k : k })
      return ` @${ments.length - 1} `
    })
  }
  return s
}

function norm(t: string, ments?: Term[], axis?: Axis, mirror?: boolean): string {
  let s = t.toLowerCase()
  // everyone faces south: a person's left is the east, so every "left" in the text is a higher position and every "right" a lower one
  if (mirror) s = s.replace(/\b(left|right)(most)?\b/g, (_m, d: string, most?: string) => (d === 'left' ? 'right' : 'left') + (most ?? ''))
  s = s.replace(/\b(north|south)[\s-]*(east|west)\b/g, '$1$2')
  s = s.replace(/\bit is not (?:true|the case) that\b/g, ' not ')
  s = s.replace(/\bsenior (?:to|than)\b/g, 'above').replace(/\bjunior (?:to|than)\b/g, 'below') // a higher class is more senior
  s = s.replace(/\bper (?:month|year|annum)\b/g, ' ')
  s = s.replace(/\b(?:immediate(?:ly)?|directly|just) (?:before or after|after or before)\b/g, 'adjacent to') // "born immediately before or after X" = right next to X
  s = s.replace(/\b(?:does not|doesn't|do not|don't|is not|isn't|are not|aren't|cannot|can't|never|was not|wasn't)\b/g, ' not ')
  s = s.replace(/\bimmediate(?:ly)?\b/g, 'immediately').replace(/\b(?:directly|just)\b/g, 'immediately')
  s = s.replace(/(?<!\bnot\s+)\b(?:holds?|holding)\s+the\s+(?:designation|post|profession|rank|role|job)\s+of\b/g, 'is') // "neither P nor W holds the designation of HR or Manager"
  s = s.replace(/\b(higher|lower|taller|shorter)\s+(?:floor|seat|position)\s+than\b/g, '$1 than')
  s = s.replace(/\b(?:on|to|at) the immediately (left|right) of\b/g, 'immediately $1 of')
  s = s.replace(/\bimmediately (?:on|to|at) the (left|right) of\b/g, 'immediately $1 of')
  s = s.replace(/\b(?:on|to|at) the (left|right) (?=@\d)/g, '$1 of ') // "sits to the right O": the "of" was left out
  s = s.replace(/\b(?:on|to|at) the (left|right) of\b/g, '$1 of')
  s = s.replace(/\b(?:exactly )?opposite(?: to)?\b/g, 'opposite')
  s = s.replace(/[^a-z0-9@#' ]+/g, ' ')
  s = s.replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten)\b(?=\s+(?:floors?|places?|seats?|positions?|classes|class|levels?|persons?|people|boxes|box|events?|months?|days?|weeks?|years?|persons?|people|steps?|others?|friends?|students?|members?|boys?|girls?))/g, (w) => String(NUM[w]))
  s = s.replace(/\b(first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth)\b/g, (w) => `#${ORD[w]}`)
  s = s.replace(/\b(\d+)(?:st|nd|rd|th)\b/g, '#$1')
  s = s.replace(/'s\b/g, '')
  s = s.replace(/\bbetween\s+(?:the\s+)?(?:[a-z]+\s+){1,2}(?:in\s+which|of)\s+(@\d+)\s+and\s+(@\d+)\b/g, 'between $1 and $2') // "between the classes in which @F and @H studies"
  if (ments && axis && axis !== 'grid') s = foldDerived(s, ments, axis)
  // "the Azure color box" → "the Azure"; "between boxes L and M" → "between L and M"
  s = s.replace(/(@\d+)\s+colou?r\b(?:\s+(?:box|one))?/g, '$1')
  s = s.replace(/\b(?:boxes|persons|people|friends|students|members|individuals)\s+(?=@\d)/g, '')
  // "the person from @3" / "the one who likes @3" → "@3";  "@3 person" → "@3"
  s = s.replace(/\b(?:the\s+)?(?:persons?|people|ones?|man|woman|friends?|students?|employees?|boys?|girls?|individuals?|members?|box|events?)\s+(?:(?:who|that|which)\s+(?:[a-z]+\s+){0,2}?|to be sent to\s+|(?:working|living|staying|sitting|seated|standing|placed)\s+)?(?:from|in|at|of|with|for)?\s*(?=@\d)/g, '')
  s = s.replace(/(@\d+)\s+(?:person|one|man|woman|friend|student|employee|boy|girl|box|event)\b/g, '$1')
  s = s.replace(/(@\d+)\s+(?:years?\s+)?old\b/g, '$1') // "the person who is 29 years old"
  s = s.replace(/\bthe\s+(?=@)/g, '')
  return s.replace(/\s+/g, ' ').trim()
}

const HI_WORDS = ['above', 'over', 'higher than', 'right of', 'taller than', 'after', 'later than']
const POSITION_WORDS = /\b(?:floors?|seats?|rows?|above|below|between|left|right|top|topmost|bottom|lowest|lowermost|highest|numbered|odd|even|prime|multiple|weekend|weekday|ends?|adjacent|next|beside|neighbou?rs?|opposite|counted|storey|ground|uppermost)\b|#\d/

const DAYS_IN: Record<string, number> = { january: 31, february: 28, march: 31, april: 30, may: 31, june: 30, july: 31, august: 31, september: 30, october: 31, november: 30, december: 31 }

/** "in the month of January", "in the month having 31 days", "on the 16th": the (month, date) slots a clue allows */
function birthCells(sIn: string, lex: Lexicon): number[] | 'bad' | null {
  // "neither in October nor on the 16th": the slots of either part
  if (/\bneither\b/.test(sIn) && /\bnor\b/.test(sIn)) {
    const parts = sIn.replace(/\bneither\b/g, ' ').split(/\bnor\b/)
    const sets = parts.map((part) => birthCells(part, lex))
    if (sets.some((x) => x === 'bad' || x === null)) return 'bad'
    return [...new Set((sets as number[][]).flat())].sort((a, b) => a - b)
  }
  const { months, dates } = lex.birth as { months: string[]; dates: number[] }
  let s = sIn.replace(/@\d+/g, ' ')
  const rows = new Set<number>()
  const cols = new Set<number>()
  const isWord = (name: string) => (name === 'may' ? /\b(?:in|of|on|during|and|or|from|to|before|after|than)\s+may\b/.test(s) : new RegExp(`\\b${name}\\b`).test(s))
  for (const name of Object.keys(DAYS_IN)) {
    if (!isWord(name)) continue
    const r = months.findIndex((mo) => mo.toLowerCase() === name)
    if (r < 0) return 'bad'
    rows.add(r)
    s = s.replace(new RegExp(`\\b${name}\\b`, 'g'), ' ')
  }
  const days = s.match(/\b(28|29|30|31)\s+days\b/)
  if (days) {
    const want = Number(days[1])
    const hit = months.map((mo, r) => (DAYS_IN[mo.toLowerCase()] === want || (want === 29 && DAYS_IN[mo.toLowerCase()] === 28) ? r : -1)).filter((r) => r >= 0)
    if (!hit.length) return 'bad'
    hit.forEach((r) => rows.add(r))
    s = s.replace(days[0], ' ')
  }
  // "a month having even numbered total days": February and April (28 / 30 days), not July or August (31)
  const mp = s.match(/\b(even|odd)\s*(?:-?numbered\s+)?(?:number\s+of\s+total\s+days|number\s+of\s+days|total\s+days)\b/)
  if (mp) {
    const hit = months.map((mo, r) => ((DAYS_IN[mo.toLowerCase()] % 2 === 0) === (mp[1] === 'even') ? r : -1)).filter((r) => r >= 0)
    if (!hit.length) return 'bad'
    hit.forEach((r) => rows.add(r))
    s = s.replace(mp[0], ' ')
  }
  // "an even-numbered date": the date numbers 16, 20, … (not the position in the list)
  const parity = s.match(/\b(odd|even)\s*(?:numbered\s+)?(?:dates?|days?)\b/)
  if (parity) {
    dates.forEach((d, c) => {
      if (d % 2 === (parity[1] === 'odd' ? 1 : 0)) cols.add(c)
    })
    if (!cols.size) return 'bad'
    s = s.replace(parity[0], ' ')
  }
  // "Anku was not the first person to visit Mumbai", "the last person to visit": the place in the order, not a month or a date
  // (the word "first" has already become "#1")
  if (!lex.birth?.slotMode && !lex.daySlots && !lex.floorSlots && !rows.size) {
    const firstOne = s.match(/#1\b(?=\s+(?:person|one|man|woman|boy|girl|friend|student|member|candidate|to)\b|\s*$)/)
    const lastOne = s.match(/\b(?:last|latest|final)\b(?=\s+(?:person|one|man|woman|boy|girl|friend|student|member|candidate|to)\b|\s*$)/)
    if (firstOne) return [0]
    if (lastOne) return [months.length * dates.length - 1]
  }
  for (const m of s.matchAll(/#?(\d+)/g)) {
    const c = dates.indexOf(Number(m[1]))
    if (c < 0) return 'bad'
    cols.add(c)
  }
  if (!rows.size && !cols.size) return null
  const out: number[] = []
  for (let r = 0; r < months.length; r++) for (let c = 0; c < dates.length; c++) if ((!rows.size || rows.has(r)) && (!cols.size || cols.has(c))) out.push(r * dates.length + c)
  return out
}

/** Birthdays on a few dates of a few months: "same month", "same date but different months", "born before B on the 16th" */
/** with vacant dates a clue about a month or a date is about the person's date slot, not about their place in the order */
const onSlot = (lex: Lexicon): { on?: 'slot' } => (lex.birth?.slotMode || lex.daySlots || lex.floorSlots ? { on: 'slot' } : {})

const isSquareNum = (k: number) => k >= 0 && Number.isInteger(Math.sqrt(k))
const isCubeNum = (k: number) => k >= 0 && Math.round(Math.cbrt(k)) ** 3 === k

/** the floors a clue allows in a building with a vacant floor: "on floor 4", "on the perfect cube numbered floor", "a prime numbered floor", "the top floor" */
function floorSlotCells(sIn: string, lex: Lexicon): number[] | 'bad' | null {
  const F = (lex.floorSlots as { labels: string[] }).labels.length
  let t = sIn.replace(/@\d+/g, ' ')
  const out = new Set<number>()
  const isPrime = (k: number) => k > 1 && Array.from({ length: k - 2 }, (_, i) => i + 2).every((d) => k % d !== 0)
  const every = (pred: (k: number) => boolean) => {
    for (let k = 1; k <= F; k++) if (pred(k)) out.add(k - 1)
  }
  if (/\bperfect square\b/.test(t)) {
    every(isSquareNum)
    t = t.replace(/\bperfect square\b/g, ' ')
  }
  if (/\bperfect cube\b/.test(t)) {
    every(isCubeNum)
    t = t.replace(/\bperfect cube\b/g, ' ')
  }
  if (/\bprime\b/.test(t)) {
    every(isPrime)
    t = t.replace(/\bprime\b/g, ' ')
  }
  const mult = t.match(/\bmultiple of (\d+)\b/)
  if (mult) {
    every((k) => k % Number(mult[1]) === 0)
    t = t.replace(mult[0], ' ')
  }
  const par = t.match(/\b(odd|even)\b/)
  if (par) {
    every((k) => k % 2 === (par[1] === 'odd' ? 1 : 0))
    t = t.replace(/\b(?:odd|even)\b/g, ' ')
  }
  const fromEnd = t.match(/#?(\d+)\s*(?:floor)?\s+from\s+the\s+(top|bottom)\b/)
  if (fromEnd) {
    const k = Number(fromEnd[1])
    if (k < 1 || k > F) return 'bad'
    out.add(fromEnd[2] === 'top' ? F - k : k - 1)
    t = t.replace(fromEnd[0], ' ')
  }
  if (/\b(?:ground|lowest|lowermost|bottom|bottommost)\b/.test(t)) out.add(0)
  if (/\b(?:topmost|top|highest|uppermost)\b/.test(t)) out.add(F - 1)
  if (/\bmiddle\b/.test(t)) {
    out.add(Math.floor((F - 1) / 2))
    out.add(Math.ceil((F - 1) / 2))
  }
  for (const m of t.matchAll(/#?(\d+)/g)) {
    const k = Number(m[1])
    if (k < 1 || k > F) return 'bad'
    out.add(k - 1)
  }
  return out.size ? [...out].sort((a, b) => a - b) : null
}

/** the days a clue about the week allows: "on Friday", "on the penultimate day", "right in the middle of the week", "the last day", "on a weekend" */
function daySlotCells(sIn: string, lex: Lexicon): number[] | 'bad' | null {
  const labels = (lex.daySlots as { labels: string[] }).labels
  const len = labels.length
  const t = sIn.replace(/@\d+/g, ' ')
  const out = new Set<number>()
  labels.forEach((l, i) => {
    if (new RegExp(`\\b${l.toLowerCase()}\\b`).test(t)) out.add(i)
  })
  if (/\b(?:penultimate|second last|second to last)\b/.test(t)) out.add(len - 2)
  if (/\bmiddle\b/.test(t)) {
    out.add(Math.floor((len - 1) / 2))
    out.add(Math.ceil((len - 1) / 2))
  }
  if (/\b(?:last|final|latest)\s+day\b/.test(t)) out.add(len - 1)
  for (const m of t.matchAll(/#(\d+)\s+day\b/g)) {
    if (Number(m[1]) < 1 || Number(m[1]) > len) return 'bad'
    out.add(Number(m[1]) - 1)
  }
  if (/\bweekends?\b/.test(t)) labels.forEach((l, i) => (l === 'Saturday' || l === 'Sunday') && out.add(i))
  if (/\bweekdays?\b/.test(t)) labels.forEach((l, i) => l !== 'Saturday' && l !== 'Sunday' && out.add(i))
  return out.size ? [...out].sort((a, b) => a - b) : null
}

function interpretBirth(s: string, ments: Term[], lex: Lexicon): Atom[] | null {
  const M = (k: string): Term => ments[Number(k)]
  const ids = s.match(/@\d+/g) ?? []
  const neg = /\bnot\b/.test(s) || undefined
  if (ids.length === 2) {
    // "Birth months of A and D are same", "The birth dates of A and D are different"
    const mWord = /\bmonths?\b/.test(s)
    const dWord = /\b(?:dates?|days?)\b/.test(s)
    const sameWord = /\b(?:are|is)\s+(?:the\s+)?same\b/.test(s)
    const diffWord = /\b(?:are|is)\s+different\b/.test(s)
    const row = /\bsame month\b/.test(s) || (mWord && !dWord && sameWord) ? 'eq' : /\bdifferent months?\b/.test(s) || (mWord && !dWord && diffWord) ? 'ne' : undefined
    const col = /\bsame (?:date|day)\b/.test(s) || (dWord && !mWord && sameWord) ? 'eq' : /\bdifferent (?:dates?|days?)\b/.test(s) || (dWord && !mWord && diffWord) ? 'ne' : undefined
    // (a sentence that also says "immediately before" is a relation plus a month statement, read by the clause splitter)
    if ((row || col) && !/\b(?:before|after|between|immediately|than|above|below)\b/.test(s)) {
      if (neg && row && col) return null
      return [{ t: 'grid', x: M(ids[0].slice(1)), y: M(ids[1].slice(1)), row, col, neg, ...onSlot(lex) }]
    }
  }
  // "D was born before B on the 16th of a month": both people were born on that date (D in an earlier month than B)
  const tail = s.match(/^(.*@\d+.*?)\s+on the #?(\d+)(?: of (?:a|the|any|that) month)?$/)
  if (tail && ids.length >= 2) {
    const head = interpretClause(tail[1], ments, lex)
    const cells = birthCells(`#${tail[2]}`, lex)
    const named = [...new Set((tail[1].match(/@\d+/g) ?? []).map((t) => t.slice(1)))]
    if (head && cells && cells !== 'bad') return [...head, ...named.map((k) => ({ t: 'set', x: M(k), fs: cells, ...onSlot(lex) }) as Atom)]
  }
  return null
}

/** Clues about a building with several flats per floor: same floor, different lettered flats, north-east of, above in the same flat … */
function interpretGrid(s: string, ments: Term[], lex?: Lexicon): Atom[] | null {
  const M = (k: string): Term => ments[Number(k)]
  // two statements in one sentence: "U and R live on the same floor, and U lives to the east of R"
  const parts = s.split(/(?<=[a-z])\s+and\s+(?=@\d+\s+(?:lives?|stays?|is|are)\b)/)
  if (parts.length > 1) {
    const all: Atom[] = []
    for (const part of parts) {
      const r = interpretGrid(part, ments, lex)
      if (!r) return null
      all.push(...r)
    }
    return all
  }
  // a trailing statement about the flats: "…, but not in same type of flat", "…, but in different type of flats", "… and both live in the same flat", "… and both live in the flat X"
  const tail = s.match(/^(.*?)\s*,?\s+(?:but|and)\s+(?:both\s+)?(?:(?:live|lives|are|is|stay|stays)\s+)?(not\s+)?in\s+(?:the\s+)?(?:(same|different)\s+(?:type\s+of\s+|lettered\s+)?flats?(?:\s+type)?|(?:flat\s+)?colx(\d+))\s*$/)
  if (tail && !/\bnot\b/.test(tail[1])) {
    const main = interpretGrid(tail[1], ments, lex)
    const first = main?.[0]
    if (main && first && first.t === 'grid') {
      if (tail[3]) {
        const same = (tail[3] === 'same') !== !!tail[2]
        return [...main, { t: 'grid', x: first.x, y: first.y, col: same ? 'eq' : 'ne' }]
      }
      const cols = lex?.cols ?? 0
      if (cols) {
        const col = Number(tail[4])
        const fs = Array.from({ length: lex ? lex.n : 0 }, (_, f) => f).filter((f) => f % cols === col)
        const set = (x: Term): Atom => ({ t: 'set', x, fs, neg: tail[2] ? true : undefined })
        return [...main, set(first.x), ...(isVar(first.y) ? [set(first.y)] : [])]
      }
    }
  }
  const neg = /\bnot\b/.test(s) || undefined
  const sameFlat = /\bsame (?:type of |lettered )?flats?\b|\bsame (?:type of )?(?:lettered )?flat\b/.test(s)
  let m = s.match(new RegExp(`^${ENT}\\s+and\\s+${ENT}\\b.*\\bsame floor\\b`))
  if (m) return [{ t: 'grid', x: M(m[1]), y: M(m[2]), row: 'eq', neg }]
  m = s.match(new RegExp(`^${ENT}\\b.*\\bsame floor as\\s+${ENT}`))
  if (m) return [{ t: 'grid', x: M(m[1]), y: M(m[2]), row: 'eq', neg }]
  m = s.match(new RegExp(`^${ENT}\\s+and\\s+${ENT}\\b.*\\bdifferent floors?\\b`))
  if (m) return [{ t: 'grid', x: M(m[1]), y: M(m[2]), row: 'ne', neg }]
  m = s.match(new RegExp(`^${ENT}\\s+and\\s+${ENT}\\b.*\\b(different|same)\\b.*\\bflats?\\b`))
  if (m && !/\bfloor/.test(s)) return [{ t: 'grid', x: M(m[1]), y: M(m[2]), col: m[3] === 'same' ? 'eq' : 'ne', neg }]
  // "U's flat is to the south-east of E's flat"
  m = s.match(new RegExp(`${ENT}\\b(?:\\s+flat)?\\s+(?:[a-z]+\\s+){0,4}?(northeast|northwest|southeast|southwest|north|south|east|west)\\s+(?:of\\s+)?${ENT}`))
  if (m) {
    const d = m[2]
    const row = d.startsWith('north') ? 'gt' : d.startsWith('south') ? 'lt' : undefined
    const col = d.endsWith('east') ? 'gt' : d.endsWith('west') ? 'lt' : undefined
    return [{ t: 'grid', x: M(m[1]), y: M(m[3]), row, col, neg }]
  }
  // "L lives above R in the same type of flat", "X lives immediately below Y", "X lives two floors above Y"
  m = s.match(new RegExp(`${ENT}\\b.*?(?:\\b(immediately)\\s+)?(?:(\\d+)\\s+floors?\\s+)?\\b(above|below|higher than|lower than)\\s+${ENT}(.*)$`))
  if (m && !/floor number/.test(s)) {
    // groups: 1 = x, 2 = "immediately", 3 = N floors, 4 = above / below, 5 = y, 6 = the rest of the sentence
    const up = m[4] === 'above' || m[4] === 'higher than'
    const k = m[3] ? Number(m[3]) : m[2] ? 1 : undefined
    return [{ t: 'grid', x: M(m[1]), y: M(m[5]), row: up ? 'gt' : 'lt', rowDiff: k === undefined ? undefined : up ? k : -k, col: sameFlat || m[2] ? 'eq' : undefined, neg }]
  }
  // "The floor number of O's flat is more than the floor number of A's flat"
  m = s.match(new RegExp(`floor number of\\s+${ENT}\\b(?:\\s+flat)?\\s+(?:is\\s+)?(more|greater|higher|less|lower)\\s+than\\s+(?:the\\s+)?floor number of\\s+${ENT}`))
  if (m) return [{ t: 'grid', x: M(m[1]), y: M(m[3]), row: m[2] === 'more' || m[2] === 'greater' || m[2] === 'higher' ? 'gt' : 'lt', neg }]
  return null
}

/** In a line of people who face north or south, "x is to the left of y" is as seen by y: mark every such relation. */
function markFacing(a: Atom): Atom | null {
  if (a.t === 'logic') {
    const x = markFacing(a.a)
    const y = markFacing(a.b)
    return x && y ? { ...a, a: x, b: y } : null
  }
  if (a.t === 'diff' || a.t === 'rank') return isVar(a.y) ? { ...a, ref: true } : null
  return a
}

/**
 * Atoms that count the date / floor slots themselves rather than the people. `strong`: next-slot and N-slots-apart clues always do
 * ("immediately above" in a building with an empty floor means the next floor); `weak`: counts ("N floors between", "number of floors above")
 * do only when the sentence says floors / days.
 */
const markValue = (a: Atom): Atom => (a.t === 'diff' || a.t === 'gap' ? (a.on ? a : { ...a, by: 'value' }) : a.t === 'logic' ? { ...a, a: markValue(a.a), b: markValue(a.b) } : a)
const markSlots = (a: Atom, strong: boolean, weak: boolean): Atom =>
  a.t === 'diff' || a.t === 'adj' ? (strong || weak ? { ...a, on: 'slot' } : a) : a.t === 'gap' || a.t === 'same' || a.t === 'cnt' ? (weak ? { ...a, on: 'slot' } : a) : a.t === 'logic' ? { ...a, a: markSlots(a.a, strong, weak), b: markSlots(a.b, strong, weak) } : a

function interpretClause(s: string, ments: Term[], lex: Lexicon): Atom[] | null {
  let raw = interpretClauseRaw(s, ments, lex)
  // in a week with a vacant day, "N days after / between" counts days (the vacant one too), not people
  if (raw && lex.daySlots && /\b(?:days?|dates?)\b/.test(s)) raw = raw.map((a) => markSlots(a, false, true))
  if (raw && lex.floorSlots) raw = raw.map((a) => markSlots(a, true, /\bfloors?\b/.test(s)))
  // months / years / days counted on the calendar, not by the listed ones ("three months before" with Jan, March, May, August listed)
  if (raw && lex.values && lex.calendarUnit && new RegExp(`\\b\\d+\\s+${lex.calendarUnit}s?\\b`).test(s)) raw = raw.map(markValue)
  if (!raw || lex.dirCat === undefined) return raw
  const marked = raw.map(markFacing)
  return marked.every(Boolean) ? (marked as Atom[]) : null
}

function interpretClauseRaw(s: string, ments: Term[], lex: Lexicon): Atom[] | null {
  const M = (k: string): Term => ments[Number(k)]
  const neg = /\bnot\b/.test(s.replace(/\bbut not both\b/g, '')) || undefined
  const grid = lex.axis === 'grid'
  if (lex.birth) {
    const b = interpretBirth(s, ments, lex)
    if (b) return b
  }
  if (grid) {
    const g = interpretGrid(s, ments, lex)
    if (g) return g
  }
  if (!grid) {

  // "T and R sit together", "the persons working in Tata and Reliance sit together": next to each other
  const together = s.match(new RegExp(`^${ENT}\\s+and\\s+${ENT}\\s+(?:are\\s+)?(?:sit|sits|sitting|stand|stands|standing|seated|placed)?\\s*together$`))
  if (together) return [{ t: 'adj', x: M(together[1]), y: M(together[2]), neg }]

  // "Birthdays of C and E are on consecutive turns": next to each other in the order
  const consec = s.match(new RegExp(`${ENT}\\s+and\\s+${ENT}\\s+(?:are|is)\\s+(?:[a-z]+\\s+){0,3}?consecutive\\s+(?:turns?|dates?|days?|places?|positions?|birthdays?)`))
  if (consec) return [{ t: 'adj', x: M(consec[1]), y: M(consec[2]), neg }]

  // "The number of persons between x and y is (not) the same as the number of persons between z and w"
  let m = s.match(new RegExp(`(?:number of|as many) (?:[a-z]+\\s+){1,3}?between\\s+${ENT}\\s+and\\s+${ENT}\\s+(?:(?:is|are)\\s+)?(not\\s+)?(?:the\\s+)?same as\\s+(?:(?:the\\s+)?number of (?:[a-z]+\\s+){1,3}?)?between\\s+${ENT}\\s+and\\s+${ENT}`))
  if (m) return [{ t: 'same', x: M(m[1]), y: M(m[2]), z: M(m[4]), w: M(m[5]), neg: m[3] ? true : undefined }]

  // "... when counted clockwise from x" on a round table: clockwise is each person's left when everyone faces the centre (right when facing away)
  if (lex.axis === 'circle' && lex.facing) {
    s = s.replace(/\bcounted\s+(?:in\s+)?(?:the\s+)?(clockwise|(?:anti|counter)\s*clockwise)(?:\s+direction)?\s+from\s+(?:the\s+)?(@\d+)/, (_m, way: string, ent: string) => {
      const clockwise = !/anti|counter/.test(way)
      const left = clockwise === (lex.facing === 'in')
      return `counted from the ${left ? 'left' : 'right'} of ${ent}`
    })
  }

  // "Two people sit between x and y when counted from the left / right of x": a direction and a distance
  m = s.match(new RegExp(`((?:not\\s+)?(?:more|less|fewer)\\s+than\\s+|at\\s+(?:most|least)\\s+)?(?:(?:exactly|only)\\s+)?(\\d+|no)\\s+${COUNT_NOUN}\\s+(?:[a-z]+\\s+){0,3}?between\\s+${ENT}\\s+and\\s+${ENT}\\s+(?:when\\s+)?counted\\s+from\\s+(?:the\\s+)?(left|right)\\s+of\\s+${ENT}`))
  if (m) {
    const k = m[2] === 'no' ? 0 : Number(m[2])
    const a = M(m[3])
    const b = M(m[4])
    const from = M(m[6])
    const dir = m[5] === 'left' ? -1 : 1
    if (m[1]) {
      // a range of counts: "not more than six persons between U and V, counted from the right of U"
      const phrase = m[1].replace(/\s+/g, ' ').trim()
      const ok = (c: number) => (/^not more than$|^at most$/.test(phrase) ? c <= k : /^not (?:less|fewer) than$|^at least$/.test(phrase) ? c >= k : /^more than$/.test(phrase) ? c > k : c < k)
      const ds = Array.from({ length: lex.n - 1 }, (_, c) => c).filter(ok).map((c) => dir * (c + 1))
      if (!ds.length) return null
      const rest = /^not (?:more|less|fewer) than$/.test(phrase) ? undefined : neg
      if (sameTerm(from, a)) return [{ t: 'diff', x: b, y: a, d: ds[0], ds, neg: rest }]
      if (sameTerm(from, b)) return [{ t: 'diff', x: a, y: b, d: ds[0], ds, neg: rest }]
      return null
    }
    if (sameTerm(from, a)) return [{ t: 'diff', x: b, y: a, d: dir * (k + 1), neg }]
    if (sameTerm(from, b)) return [{ t: 'diff', x: a, y: b, d: dir * (k + 1), neg }]
    return null
  }

  // positions that are numbers (birth years): "The age of G is a multiple of 11", "the year of birth of F is a leap year"
  if (lex.values) {
    m = s.match(new RegExp(`^(?:the\\s+)?(age|year)(?:\\s+of\\s+birth)?(?:\\s+of)?\\s+${ENT}\\s+(?:(?:is|was)\\s+)?(not\\s+)?(.+)$`))
    if (m) {
      const leap = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0
      const pred = /^(?:a |an )?leap(?: year)?$/.test(m[4].replace(/\\s+/g, ' ').trim()) ? (m[1] === 'year' ? leap : null) : numberPredicate(m[4])
      const base = lex.baseYear
      if (pred && (m[1] === 'year' || base !== undefined)) {
        const val = (y: number) => (m![1] === 'age' ? (base as number) - y : y)
        const fs = lex.values.map((y, f) => (pred(val(y)) ? f : -1)).filter((f) => f >= 0)
        const ages = m[1] === 'age' && fs.length ? fs.map((f) => (base as number) - (lex.values as number[])[f]) : null
        const note = ages ? `age ${ages.join(' or ')}: ${m[4].replace(/\s+/g, ' ').trim()}` : undefined
        return [{ t: 'set', x: M(m[2]), fs, neg: m[3] || neg ? true : undefined, note }]
      }
    }
    // "A was born in an odd numbered year", "born in a leap year"
    m = s.match(new RegExp(`^${ENT}\\s+(?:[a-z]+\\s+){0,3}?(?:in\\s+)?(?:a\\s+|an\\s+)?(odd|even|leap)(?:[\\s-]*numbered)?\\s+year$`))
    if (m) {
      const leap = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0
      const fs = lex.values.map((y, f) => ((m![2] === 'leap' ? leap(y) : y % 2 === (m![2] === 'odd' ? 1 : 0)) ? f : -1)).filter((f) => f >= 0)
      return [{ t: 'set', x: M(m[1]), fs, neg }]
    }
    // "The difference between the ages of G and A is the same as the difference between the ages of F and C"
    m = s.match(new RegExp(`difference between\\s+(?:the\\s+)?(?:[a-z]+\\s+){0,2}?${ENT}\\s+and\\s+${ENT}\\s+(?:(?:is|are)\\s+)?(not\\s+)?(?:the\\s+)?(?:same as|equal to)\\s+(?:the\\s+)?difference between\\s+(?:the\\s+)?(?:[a-z]+\\s+){0,2}?${ENT}\\s+and\\s+${ENT}`))
    if (m) return [{ t: 'vsame', x: M(m[1]), y: M(m[2]), z: M(m[4]), w: M(m[5]), neg: m[3] ? true : undefined }]
  }

  // "I sits immediate right and immediate left of A and C respectively": one person, two relations, one to each named person
  const REL = '(?:(immediately)\\s+|#(\\d+)\\s+)?(left|right)'
  m = s.match(new RegExp(`^${ENT}\\s+(?:[a-z]+\\s+){0,2}?${REL}\\s+and\\s+${REL}\\s+of\\s+${ENT}\\s+and\\s+${ENT}\\s+respectively$`))
  if (m) {
    const rel = (imm: string | undefined, num: string | undefined, side: string, y: Term): Atom | null =>
      imm || num ? { t: 'diff', x: M(m![1]), y, d: (side === 'right' ? 1 : -1) * (num ? Number(num) : 1) } : lex.axis === 'circle' ? null : { t: 'rank', x: M(m![1]), y, hi: side === 'right' }
    const a1 = rel(m[2], m[3], m[4], M(m[8]))
    const a2 = rel(m[5], m[6], m[7], M(m[9]))
    return a1 && a2 ? [a1, a2] : null
  }

  // "Mayank buys either KTM or Yamaha": one of the two
  m = s.match(new RegExp(`^${ENT}\\s+(?:[a-z]+\\s+){0,3}?either\\s+${ENT}\\s+or\\s+${ENT}$`))
  if (m) {
    const x = M(m[1])
    const a = M(m[2])
    const b = M(m[3])
    const cat = (t: Term) => (t.k === 'p' ? -1 : t.k === 'v' ? t.c : -2)
    if (isVar(x) && a.k === 'v' && b.k === 'v' && cat(x) !== cat(a) && cat(x) !== cat(b)) return [{ t: 'logic', op: 'or', a: { t: 'link', x, y: a }, b: { t: 'link', x, y: b } }]
  }

  // "Mayank purchased after two days of the one who purchased Ducati": exactly that many days after / before
  m = s.match(new RegExp(`${ENT}\\s+(?:[a-z]+\\s+){0,3}?(after|before)\\s+(\\d+)\\s+(?:days?|floors?|seats?|places?|months?|weeks?|years?|steps?)\\s+(?:of|from)\\s+${ENT}`))
  if (m) return [{ t: 'diff', x: M(m[1]), y: M(m[4]), d: (m[2] === 'after' ? 1 : -1) * Number(m[3]), neg }]

  // "The number of persons to the left of x is the same as the number of persons to the right of y"
  // ("the number of floors above G is the same as the number of floors below the Fireman")
  const SIDE = '(left of|right of|above|below|before|after)'
  m = s.match(new RegExp(`(?:number(?:\\s+of)?|as many) (?:[a-z]+\\s+){1,5}?${SIDE}\\s+${ENT}\\s+(?:(?:is|are)\\s+)?(not\\s+)?(?:the\\s+)?(?:same as|equal to)\\s+(?:(?:the\\s+)?number(?:\\s+of)?\\s+(?:[a-z]+\\s+){0,5}?)?${SIDE}\\s+${ENT}`))
  if (m) {
    if (lex.axis === 'circle') return null
    const low = (w: string) => w === 'left of' || w === 'below' || w === 'before'
    return [{ t: 'cnt', x: M(m[2]), xs: low(m[1]) ? 'l' : 'r', y: M(m[5]), ys: low(m[4]) ? 'l' : 'r', neg: m[3] || neg ? true : undefined }]
  }

  // two facing rows: "x sits in the same row as y", "x and y sit in different rows"
  if (lex.axis === 'tworow') {
    // "Q faces north": the row facing north (row 2; row 1 faces south) — the people of one row all face the same way
    m = s.match(new RegExp(`^${ENT}\\s+(?:is\\s+)?(?:[a-z]+\\s+){0,2}?(?:faces?|facing)\\s+(?:towards?\\s+)?(?:the\\s+)?(north|south)(?:\\s+direction)?$`))
    if (m && lex.rowLen) {
      const x = M(m[1])
      const len = lex.rowLen
      const row = m[2] === 'north' ? 1 : 0
      return [{ t: 'set', x, fs: Array.from({ length: len }, (_, i) => row * len + i), neg }]
    }
    m = s.match(new RegExp(`^${ENT}\\s+and\\s+${ENT}\\s+(?:[a-z]+\\s+){0,3}?(?:in\\s+)?(?:the\\s+)?(same|different)\\s+rows?\\b`))
    if (m) return [{ t: 'samerow', x: M(m[1]), y: M(m[2]), neg: (m[3] === 'different') !== !!neg ? true : undefined }]
    m = s.match(new RegExp(`${ENT}\\s+(?:[a-z]+\\s+){0,3}?(?:in\\s+)?(?:the\\s+)?same row as\\s+${ENT}`))
    if (m) return [{ t: 'samerow', x: M(m[1]), y: M(m[2]), neg }]
    m = s.match(new RegExp(`${ENT}\\s+(?:[a-z]+\\s+){0,3}?(?:in\\s+)?(?:a\\s+)?different rows? (?:from|than)\\s+${ENT}`))
    if (m) return [{ t: 'samerow', x: M(m[1]), y: M(m[2]), neg: neg ? undefined : true }]
  }

  // people who face north or south: "B and I face the same direction", "L faces towards south"
  if (lex.dirCat !== undefined) {
    // "The person immediately left of X and C face opposite directions to each other": whoever that person is, as an if-then for every possible person
    m = s.match(new RegExp(`^(?:the\\s+)?(?:one|person)\\s+(?:(?:who|that)\\s+(?:sits|is|stands)\\s+)?(?:(?:sitting|seated)\\s+)?(immediately|#?\\d+)\\s+(?:(?:seats?|places?|positions?|persons?)\\s+)?(?:to\\s+the\\s+)?(left|right)\\s+of\\s+${ENT}\\s+and\\s+${ENT}\\s+(?:[a-z]+\\s+){0,3}?(?:faces?|facing)\\s+(?:towards?\\s+)?(?:the\\s+)?(same|opposite|different)\\s+(?:direction|way)s?(?:\\s+to\\s+each\\s+other)?$`))
    if (m) {
      const x = M(m[3])
      const y = M(m[4])
      if (x.k !== 'p' || !isVar(y)) return null
      const k = m[1] === 'immediately' ? 1 : Number(m[1].replace('#', ''))
      const d = m[2] === 'left' ? -k : k
      const opp = (m[5] !== 'same') !== !!neg
      const out: Atom[] = []
      for (let i = 0; i < lex.n; i++) {
        if (i === x.i) continue
        const z: VarTerm = { k: 'p', i }
        const there: Atom = { t: 'diff', x: z, y: x, d }
        // the person there cannot be C herself: she would be compared with herself
        if (y.k === 'p' && y.i === i) out.push({ ...there, neg: true })
        else out.push({ t: 'logic', op: 'imp', a: there, b: { t: 'sdir', x: z, y, neg: opp ? true : undefined } })
      }
      return out
    }
    // "The immediate neighbours of A face the same direction": for every two people, if both sit next to A they face the same (opposite) way
    m = s.match(new RegExp(`^(?:the\\s+)?(?:two\\s+)?(?:immediate(?:ly)?\\s+)?(?:neighbou?rs?|persons?\\s+sitting\\s+next\\s+to|persons?\\s+sitting\\s+adjacent\\s+to)\\s+(?:of\\s+)?${ENT}\\s+(?:are\\s+)?(?:[a-z]+\\s+){0,2}?(?:faces?|facing)\\s+(?:towards?\\s+)?(?:the\\s+)?(same|opposite|different)\\s+(?:direction|way)s?$`))
    if (m && lex.axis === 'circle') {
      const x = M(m[1])
      if (x.k !== 'p') return null
      const opp = (m[2] !== 'same') !== !!neg
      const out: Atom[] = []
      for (let i = 0; i < lex.n; i++)
        for (let j = i + 1; j < lex.n; j++) {
          if (i === x.i || j === x.i) continue
          const z1: VarTerm = { k: 'p', i }
          const z2: VarTerm = { k: 'p', i: j }
          out.push({ t: 'logic', op: 'imp', a: { t: 'adj', x: z1, y: x }, b: { t: 'logic', op: 'imp', a: { t: 'adj', x: z2, y: x }, b: { t: 'sdir', x: z1, y: z2, neg: opp ? true : undefined } } })
        }
      return out
    }
    // "F faces the opposite direction to B", "B faces the same direction as D"
    m = s.match(new RegExp(`^${ENT}\\s+(?:[a-z]+\\s+){0,2}?(?:faces?|facing)\\s+(?:towards?\\s+)?(?:the\\s+)?(same|opposite|different)\\s+(?:direction|way)s?\\s+(?:to|as|of|than|from)\\s+${ENT}$`))
    if (m) {
      const x = M(m[1])
      const y = M(m[3])
      if (!isVar(x) || !isVar(y)) return null
      return [{ t: 'sdir', x, y, neg: (m[2] !== 'same') !== !!neg ? true : undefined }]
    }
    m = s.match(new RegExp(`${ENT}\\s+and\\s+${ENT}\\s+(?:[a-z]+\\s+){0,3}?(?:faces?|facing)\\s+(?:towards?\\s+)?(?:the\\s+)?(same|opposite|different)\\s+(?:direction|way)`))
    if (m) {
      const x = M(m[1])
      const y = M(m[2])
      if (!isVar(x) || !isVar(y)) return null
      return [{ t: 'sdir', x, y, neg: (m[3] !== 'same') !== !!neg ? true : undefined }]
    }
    // "Two persons facing opposite directions are sitting between T and Q"
    m = s.match(new RegExp(`^(\\d+)\\s+(?:persons?|people)\\s+facing\\s+(opposite|different|same)\\s+directions?\\s+(?:are\\s+)?(?:[a-z]+\\s+){0,2}?between\\s+${ENT}\\s+and\\s+${ENT}$`))
    if (m && Number(m[1]) === 2 && lex.axis === 'row') return [{ t: 'gapdir', x: M(m[3]), y: M(m[4]), k: 2, same: m[2] === 'same' ? true : undefined, neg }]
    // "The persons sitting at the corners are facing opposite directions": the two ends of the row
    m = s.match(/^(?:the\s+)?(?:persons?|people)\s+(?:[a-z]+\s+){0,2}?(?:at|on)\s+(?:the\s+)?(?:corners?|ends?|extreme ends?)(?:\s+of\s+the\s+row)?\s+(?:are|is)\s+facing\s+(opposite|different|same)\s+directions?$/)
    if (m && lex.axis === 'row' && lex.n >= 2) return [{ t: 'sdir', x: { k: 'f', f: 0 }, y: { k: 'f', f: lex.n - 1 }, neg: m[1] === 'same' ? neg : true }]
    // "A likes the same colour only as E": A and E share it, and nobody else has it
    m = s.match(new RegExp(`^${ENT}\\s+(?:plays?|likes?|prefers?|chooses?|has|have|owns?)\\s+(?:the\\s+)?same\\s+[a-z]+\\s+only\\s+(?:as|with)\\s+${ENT}$`))
    if (m && !neg) {
      const x = M(m[1])
      const y = M(m[2])
      if (x.k !== 'p' || y.k !== 'p') return null
      const out: Atom[] = [{ t: 'sdir', x, y }]
      for (let i = 0; i < lex.n; i++) if (i !== x.i && i !== y.i) out.push({ t: 'sdir', x, y: { k: 'p', i }, neg: true })
      return out
    }
    // "T doesn't play same sport as O", "P plays the same sport as U", "O doesn't play same sport as S and M": the same value as each of those
    m = s.match(new RegExp(`^${ENT}\\s+(?:not\\s+)?(?:plays?|likes?|prefers?|chooses?|has|have)\\s+(?:the\\s+)?same\\s+[a-z]+\\s+as\\s+${ENT}((?:\\s+and\\s+${ENT})*)$`))
    if (m) {
      const x = M(m[1])
      const ys = [m[2], ...[...m[3].matchAll(/@(\d+)/g)].map((g) => g[1])].map(M)
      const vars = ys.filter(isVar)
      if (isVar(x) && vars.length === ys.length) return vars.map((y): Atom => ({ t: 'sdir', x, y, neg }))
    }
    // "N plays neither the same sport as U nor Cricket"
    m = s.match(new RegExp(`^${ENT}\\s+(?:plays?|likes?|prefers?|chooses?|has|have)\\s+neither\\s+(?:the\\s+)?same\\s+[a-z]+\\s+as\\s+${ENT}\\s+nor\\s+${ENT}$`))
    if (m) {
      const x = M(m[1])
      const y = M(m[2])
      const z = M(m[3])
      if (isVar(x) && isVar(y) && isVar(z)) return [{ t: 'sdir', x, y, neg: true }, z.k === 'v' ? { t: 'link', x, y: z, neg: true } : { t: 'sdir', x, y: z, neg: true }]
    }
    // "Both C and E like same activities", "one who likes Guava and one who likes Banana like the same activities"
    m = s.match(new RegExp(`^(?:both\\s+)?${ENT}\\s+and\\s+${ENT}\\s+(?:[a-z]+\\s+){0,2}?(?:likes?|prefers?|chooses?|plays?|has|have)\\s+(?:the\\s+)?(same|different)\\s+[a-z]+$`))
    if (m) {
      const x = M(m[1])
      const y = M(m[2])
      if (!isVar(x) || !isVar(y)) return null
      return [{ t: 'sdir', x, y, neg: (m[3] !== 'same') !== !!neg ? true : undefined }]
    }
    m = s.match(new RegExp(`${ENT}\\s+(?:[a-z]+\\s+){0,2}?(?:faces?|facing)\\s+(?:towards?\\s+)?(?:the\\s+)?${ENT}`))
    if (m) {
      const x = M(m[1])
      const y = M(m[2])
      if (isVar(x) && isVar(y) && y.k === 'v' && y.c === lex.dirCat && x.k !== 'f') return [{ t: 'link', x, y, neg }]
    }
  }

  // "The one who likes Lemon and the one who likes Fig sit opposite to each other"
  m = s.match(new RegExp(`^${ENT}\\s+and\\s+${ENT}\\s+(?:[a-z]+\\s+){0,3}?opposite\\s+(?:to\\s+)?each other$`))
  if (m) return lex.axis === 'circle' ? [{ t: 'diff', x: M(m[1]), y: M(m[2]), d: lex.n / 2, neg }] : lex.axis === 'tworow' ? [{ t: 'opp', x: M(m[1]), y: M(m[2]), neg }] : null

  // "N doesn't sit immediate right of M and S": the denial holds for each of the people named
  m = s.match(new RegExp(`^${ENT}\\s+(?:[a-z]+\\s+){0,3}?(?:(immediately)\\s+|#(\\d+)\\s+)?(left|right) of\\s+${ENT}\\s+(?:and|or|nor)\\s+${ENT}$`))
  if (m && neg) {
    const mk = (y: string): Atom | null => (m![2] || m![3] ? { t: 'diff', x: M(m![1]), y: M(y), d: (m![4] === 'right' ? 1 : -1) * (m![3] ? Number(m![3]) : 1), neg: true } : lex.axis === 'circle' ? null : { t: 'rank', x: M(m![1]), y: M(y), hi: m![4] === 'right', neg: true })
    const a1 = mk(m[5])
    const a2 = mk(m[6])
    if (a1 && a2) return [a1, a2]
  }

  // "x sits exactly opposite y" (round table: across the table; two rows: the person facing x)
  m = s.match(new RegExp(`${ENT}\\s+(?:[a-z]+\\s+){0,4}?opposite\\s+${ENT}`))
  if (m) return lex.axis === 'circle' ? [{ t: 'diff', x: M(m[1]), y: M(m[2]), d: lex.n / 2, neg }] : lex.axis === 'tworow' ? [{ t: 'opp', x: M(m[1]), y: M(m[2]), neg }] : null

  // "x faces y": on a round table, the person across the table
  m = s.match(new RegExp(`${ENT}\\s+(?:[a-z]+\\s+){0,3}?faces?\\s+${ENT}`))
  // on a square table only people on the sides face the centre: "x faces y" = x is across the table from y and sits on a side
  if (m && lex.square) return [{ t: 'opp', x: M(m[1]), y: M(m[2]), neg }]
  if (m) return lex.axis === 'circle' ? [{ t: 'diff', x: M(m[1]), y: M(m[2]), d: lex.n / 2, neg }] : lex.axis === 'tworow' ? [{ t: 'opp', x: M(m[1]), y: M(m[2]), neg }] : null

  // "more than one person between x and y", "at most two people between …": any gap that fits the bound
  m = s.match(new RegExp(`((?:not\\s+)?(?:more|less|fewer)\\s+than|at\\s+(?:most|least))\\s+(\\d+)\\s+${COUNT_NOUN}\\s+(?:[a-z]+\\s+){0,3}?(?:in\\s+)?between\\s+${ENT}\\s+and\\s+${ENT}`))
  if (m && lex.axis !== 'circle') {
    const k = Number(m[2])
    const phrase = m[1].replace(/\\s+/g, ' ')
    const ok = (c: number) => (/^not more than|^at most/.test(phrase) ? c <= k : /^not (?:less|fewer) than|^at least/.test(phrase) ? c >= k : /^more than/.test(phrase) ? c > k : c < k)
    const gaps = Array.from({ length: Math.max(0, lex.n - 1) }, (_, c) => c).filter(ok)
    if (gaps.length) return [{ t: 'gap', x: M(m[3]), y: M(m[4]), k: gaps[0], hi: gaps[gaps.length - 1] }]
  }

  // exactly k people between x and y
  m = s.match(new RegExp(`(?:(?:exactly|only)\\s+)?(?:there (?:are|is)\\s+)?(?:(?:exactly|only)\\s+)?(\\d+|no)\\s+${COUNT_NOUN}\\s+(?:[a-z]+\\s+){0,3}?(?:exactly\\s+)?(?:in\\s+)?between\\s+${ENT}\\s+and\\s+${ENT}`))
  if (m) return [{ t: 'gap', x: M(m[2]), y: M(m[3]), k: m[1] === 'no' ? 0 : Number(m[1]), neg }]
  m = s.match(new RegExp(`${ENT}\\s+and\\s+${ENT}\\s+(?:have|has)\\s+(\\d+|no)\\s+${COUNT_NOUN}\\s+between\\s+them`))
  if (m) return [{ t: 'gap', x: M(m[1]), y: M(m[2]), k: m[3] === 'no' ? 0 : Number(m[3]), neg }]

  // "Not more than four persons were born before E", "at least two people sit to the left of X": a range of positions
  m = s.match(new RegExp(`((?:not\\s+|no\\s+)?(?:more|less|fewer)\\s+than|at\\s+(?:most|least))\\s+(\\d+)\\s+${COUNT_NOUN}\\s+(?:[a-z]+\\s+){0,3}?(above|below|after|before|higher than|lower than|left of|right of)\\s+${ENT}`))
  if (m && !/@\d/.test(s.slice(0, m.index)) && lex.axis !== 'circle') {
    const k = Number(m[2])
    const phrase = m[1].replace(/\s+/g, ' ')
    const ok = (c: number) => (/^(?:not|no) more than|^at most/.test(phrase) ? c <= k : /^(?:not|no) (?:less|fewer) than|^at least/.test(phrase) ? c >= k : /^more than/.test(phrase) ? c > k : c < k)
    const fs = Array.from({ length: lex.n }, (_, c) => c)
      .filter(ok)
      .map((c) => (HI_WORDS.includes(m![3]) ? lex.n - 1 - c : c))
      .sort((a, b) => a - b)
    if (fs.length && fs.length < lex.n) return [{ t: 'set', x: M(m[4]), fs }]
  }

  // "N people above / after / below / before x": exactly N people on that side, so x has one exact position
  m = s.match(new RegExp(`(?:(?:exactly|only)\\s+)?(\\d+|no)\\s+${COUNT_NOUN}\\s+(?:[a-z]+\\s+){0,3}?(above|below|after|before|higher than|lower than|left of|right of)\\s+${ENT}`))
  if (m && !/@\d/.test(s.slice(0, m.index))) {
    const count = m[1] === 'no' ? 0 : Number(m[1])
    const idx = HI_WORDS.includes(m[2]) ? lex.n - 1 - count : count
    if (idx < 0 || idx >= lex.n) return null
    return [{ t: 'set', x: M(m[3]), fs: [idx], neg }]
  }

  // x between y and z
  m = s.match(new RegExp(`^${ENT}\\s+(?:[a-z]+\\s+){0,3}?(immediately\\s+)?between\\s+${ENT}\\s+and\\s+${ENT}$`))
  if (m) {
    const x = M(m[1])
    const y = M(m[3])
    const z = M(m[4])
    const base: Atom = { t: 'btw', x, y, z, neg }
    if (lex.axis === 'circle' && !m[2]) return null // "between" on a circle is ambiguous unless it means right next to both
    if (m[2] && !neg)
      return [base, { t: 'adj', x, y }, { t: 'adj', x, y: z }]
    return [base]
  }

  // x (immediately | N floors) above / below y
  m = s.match(new RegExp(`${ENT}\\s+(?:[a-z]+\\s+){0,8}?(?:(immediately)\\s+)?(?:#?(\\d+)\\s+(?:(?:floors?|places?|seats?|positions?|classes|class|levels?|persons?|people|boxes|box|steps?|months?|days?|weeks?|years?)\\s+)?)?(above|below|over|under|higher than|lower than|left of|right of|taller than|shorter than|after|before|later than|earlier than)\\s+(?:(?:the\\s+)?(?:floor|seat|month|day) of\\s+)?${ENT}`))
  if (m) {
    const hi = HI_WORDS.includes(m[4])
    const x = M(m[1])
    const y = M(m[5])
    if (m[3]) return [{ t: 'diff', x, y, d: hi ? Number(m[3]) : -Number(m[3]), neg }]
    if (m[2]) return [{ t: 'diff', x, y, d: hi ? 1 : -1, neg }]
    if (lex.axis === 'circle') return null // "to the left of" with no distance means nothing on a round table
    return [{ t: 'rank', x, y, hi, neg }]
  }

  // neighbours
  m = s.match(new RegExp(`${ENT}\\s+(?:[a-z]+\\s+){0,6}?(?:next to|adjacent to|beside|immediately to|neighbou?r of|neighbouring|adjoining)\\s+${ENT}`))
  if (m) return [{ t: 'adj', x: M(m[1]), y: M(m[2]), neg }]
  m = s.match(new RegExp(`${ENT}\\s+and\\s+${ENT}\\s+(?:[a-z]+\\s+){0,4}?(?:adjacent|neighbou?rs?|next to each other|beside each other)`))
  if (m) return [{ t: 'adj', x: M(m[1]), y: M(m[2]), neg }]

  }

  const count = (s.match(/@\d+/g) ?? []).length

  // "Neither F nor B likes Bajaj and Hero": every person named is denied every value named
  const cross = s.match(/^(?:neither\s+)?((?:@\d+\s+(?:nor|and|or)\s+)*@\d+)\s+(?:[a-z]+\s+){0,2}?((?:@\d+\s+(?:nor|and|or)\s+)+@\d+)$/)
  if (cross && (/^neither\b/.test(s) || /\bnot\b/.test(s))) {
    const who = (cross[1].match(/@(\d+)/g) ?? []).map((t) => M(t.slice(1)))
    const what = (cross[2].match(/@(\d+)/g) ?? []).map((t) => M(t.slice(1)))
    const cat = (t: Term) => (t.k === 'p' ? -1 : t.k === 'v' ? t.c : -2)
    if (who.every(isVar) && what.every(isVar) && who.every((x) => what.every((y) => cat(x) !== cat(y)))) {
      return who.flatMap((x) => what.map((y) => ({ t: 'link', x: x as VarTerm, y: y as VarTerm, neg: true }) as Atom))
    }
  }

  // "Neither A nor B lives on the top floor", "Both A and B live on odd floors", "A and B do not live on the lowest floor"
  const listed = s.match(/(?:^|\s)(?:neither\s+|both\s+)?((?:@\d+)(?:\s+(?:and|nor)\s+@\d+)+)(?=\s)/)
  if (count >= 2 && listed && (listed[1].match(/@/g) ?? []).length === count) {
    const who = (s.match(/@(\d+)/g) ?? []).map((t) => M(t.slice(1)))
    if (who.every((t) => t.k !== 'f')) {
      const fs = positionSet(s, lex)
      if (fs && fs !== 'bad' && fs.length) {
        const no = neg || /\bneither\b/.test(s) ? true : undefined
        return who.map((x) => ({ t: 'set', x, fs, neg: no, ...onSlot(lex) }) as Atom)
      }
    }
  }

  // a person / value and one or more named positions: "V was born in July", "not in May or June"
  {
    const all = (s.match(/@(\d+)/g) ?? []).map((t) => M(t.slice(1)))
    const named = all.filter((t): t is Extract<Term, { k: 'f' }> => t.k === 'f')
    const others = all.filter((t) => t.k !== 'f')
    const chain = others.every(isVar) && (others.length === 1 || /^(?:neither\s+|both\s+)?@\d+(?:\s+(?:and|nor)\s+@\d+)+\s/.test(s))
    if (named.length >= 1 && others.length >= 1 && chain) {
      // "neither in January nor in a month having 30 days": the named months together with the months of that length
      const byLength = lex.labels && /\b(?:28|29|30|31)\s+days\b/.test(s) ? positionSet(s, lex) : null
      if (byLength === 'bad') return null
      const fs = [...new Set([...named.map((t) => t.f), ...(byLength ?? [])])].sort((a, b) => a - b)
      const either = /\b(?:either|neither)\b/.test(s) || byLength !== null
      return others.map((x) => (fs.length === 1 && !either ? { t: 'link', x, y: named[0], neg } : { t: 'set', x, fs, neg: neg || (/\bneither\b/.test(s) ? true : undefined) }) as Atom)
    }
    // "Virat buys Honda on Friday": the two are the same person, and that person is on that day
    if (named.length >= 1 && others.length === 2 && !neg && !/\b(?:either|neither)\b/.test(s) && others.every(isVar)) {
      const cat = (t: Term) => (t.k === 'p' ? -1 : t.k === 'v' ? t.c : -2)
      if (cat(others[0]) !== cat(others[1])) {
        const fs = [...new Set(named.map((t) => t.f))].sort((a, b) => a - b)
        const pos: Atom = fs.length === 1 ? { t: 'link', x: others[0] as VarTerm, y: named[0] } : { t: 'set', x: others[0], fs }
        return [{ t: 'link', x: others[0] as VarTerm, y: others[1] as VarTerm }, pos]
      }
    }
  }

  // "Hardik buys Benelli on the penultimate day": the two are the same person, and that person is at that position
  if (count === 2 && !neg && lex.axis !== 'grid') {
    const ids2 = (s.match(/@(\d+)/g) ?? []).map((t) => M(t.slice(1)))
    const fs2 = ids2.every((t) => t.k !== 'f') ? positionSet(s, lex) : null
    const cat2 = (t: Term) => (t.k === 'p' ? -1 : t.k === 'v' ? t.c : -2)
    if (fs2 && fs2 !== 'bad' && fs2.length && ids2.every(isVar) && cat2(ids2[0]) !== cat2(ids2[1])) return [{ t: 'link', x: ids2[0] as VarTerm, y: ids2[1] as VarTerm }, { t: 'set', x: ids2[0], fs: fs2, ...onSlot(lex) }]
  }

  // one person / value and a position: "topmost", "floor 3", "either the topmost or the lowest", "an odd-numbered floor" …
  if (count === 1 && (lex.axis !== 'circle' || lex.square)) {
    const x = M((s.match(/@(\d+)/) as RegExpMatchArray)[1])
    const fs = positionSet(s, lex)
    if (fs === 'bad') return null
    if (fs && fs.length) return [{ t: 'set', x, fs, neg: neg || (/\bneither\b/.test(s) ? true : undefined), ...onSlot(lex) }]
    return null
  }

  // link: "x is from y", "x likes y", "x is neither y nor z"
  if (count >= 2 && !POSITION_WORDS.test(s)) {
    const ids = (s.match(/@(\d+)/g) ?? []).map((t) => M(t.slice(1)))
    const cat = (t: Term) => (t.k === 'p' ? -1 : t.k === 'v' ? t.c : -2)
    const vars = ids.filter(isVar)
    // "the person facing U works in Delhi": the derived person (across from U) is the one with that value, i.e. the same place
    if (ids.length === 2 && vars.length === 1 && lex.axis === 'tworow') {
      const d = ids.find((t) => !isVar(t)) as Term
      return [{ t: 'diff', x: d, y: vars[0], d: 0, neg }]
    }
    if (vars.length !== ids.length) return null // "the one who faces E" has no row of its own in the tables, so it cannot be linked directly
    if (/\bneither\b/.test(s) && /\bnor\b/.test(s) && vars.length === 3) {
      const [a, b, c] = vars
      if (cat(a) === cat(b) || cat(a) === cat(c)) return null
      return [{ t: 'link', x: a, y: b, neg: true }, { t: 'link', x: a, y: c, neg: true }]
    }
    if (vars.length === 2 && cat(vars[0]) !== cat(vars[1])) return [{ t: 'link', x: vars[0], y: vars[1], neg }]
  }
  return null
}

/** The set of heights a unary clue allows ('bad' when it names a floor that does not exist). */
/** The cells of a building a unary clue allows: "in flat A", "on floor 3", "on an even-numbered floor", "in flat B on floor 2". */
function gridCells(sIn: string, lex: Lexicon): number[] | 'bad' | null {
  const cols = lex.cols ?? 1
  const rows = lex.n / cols
  let s = sIn.replace(/@\d+/g, ' ')
  const colSel = new Set<number>()
  for (const m of s.matchAll(/\bcolx(\d+)\b/g)) colSel.add(Number(m[1]))
  s = s.replace(/\bcolx\d+\b/g, ' ')
  const rowSel = new Set<number>()
  for (const m of s.matchAll(/#?(\d+)/g)) {
    const r = Number(m[1]) - 1
    if (r < 0 || r >= rows) return 'bad'
    rowSel.add(r)
  }
  if (/\b(?:topmost|top|highest|uppermost)\b/.test(s)) rowSel.add(rows - 1)
  if (/\b(?:ground|lowest|lowermost|bottom|bottommost)\b/.test(s)) rowSel.add(0)
  const par = s.match(/\b(odd|even)\b/)
  if (par) for (let r = 0; r < rows; r++) if ((r + 1) % 2 === (par[1] === 'odd' ? 1 : 0)) rowSel.add(r)
  if (!colSel.size && !rowSel.size) return null
  const cells: number[] = []
  for (let f = 0; f < lex.n; f++) if ((!rowSel.size || rowSel.has(Math.floor(f / cols))) && (!colSel.size || colSel.has(f % cols))) cells.push(f)
  return cells
}

/**
 * Two facing rows: the cells a unary clue allows — "in row 1", "at either end of the row", "third from the left end of row 2".
 * Seats are counted inside a row, so a seat clue without a row names that seat in both rows.
 */
function twoRowCells(sIn: string, lex: Lexicon): number[] | 'bad' | null {
  const m = lex.rowLen ?? lex.n / 2
  let s = sIn.replace(/@\d+/g, ' ')
  const rows = new Set<number>()
  for (const r of s.matchAll(/\brow\s*#?([12])\b|#([12])\s+row\b/g)) rows.add(Number(r[1] ?? r[2]) - 1)
  s = s.replace(/\brow\s*#?[12]\b|#[12]\s+row\b/g, ' ')
  const END = /(?<!left\s)(?<!right\s)\bends?\b/
  const ends = END.test(s)
  if (ends) s = s.replace(new RegExp(END.source, 'g'), ' ')
  const idx = positionSet(s, { ...lex, n: m, axis: 'row', topDown: false, labels: undefined, posRe: null })
  if (idx === 'bad') return 'bad'
  const seats = new Set<number>(idx ?? [])
  if (ends) {
    seats.add(0)
    seats.add(m - 1)
  }
  if (!seats.size && !rows.size) return null
  const cells: number[] = []
  for (let r = 0; r < 2; r++) {
    if (rows.size && !rows.has(r)) continue
    for (let i = 0; i < m; i++) if (!seats.size || seats.has(i)) cells.push(r * m + i)
  }
  return cells
}

/** square table: "at one of the corners" (even seats), "at the middle of a side" / "faces the centre" (odd seats) */
function squareSeats(s: string, lex: Lexicon): number[] | 'bad' | null {
  const faceOut = /\bfac(?:e|es|ing)\s+(?:towards?\s+)?(?:the\s+)?outside\b|\bfac(?:e|es|ing)\s+away\b/.test(s)
  const faceIn = /\bfac(?:e|es|ing)\s+(?:towards?\s+)?(?:the\s+)?(?:centre|center|inside)\b/.test(s)
  const corner = /\bcorners?\b/.test(s) || (lex.cornersIn ? faceIn : faceOut)
  const side = /\b(?:middle|centre|center)\s+of\s+(?:a|an|the|each|any)\s+sides?\b|\bmiddles?\b|\bsides?\b/.test(s.replace(/\bcorners? of the table\b/g, '')) || (lex.cornersIn ? faceOut : faceIn)
  if (corner === side) return null
  return Array.from({ length: lex.n }, (_, f) => f).filter((f) => (corner ? f % 2 === 0 : f % 2 === 1))
}

function positionSet(sIn: string, lex: Lexicon): number[] | 'bad' | null {
  if (lex.axis === 'grid') return gridCells(sIn, lex)
  if (lex.square) return squareSeats(sIn, lex)
  if (lex.axis === 'tworow') return twoRowCells(sIn, lex)
  if (lex.birth) return birthCells(sIn, lex)
  if (lex.daySlots) return daySlotCells(sIn, lex)
  if (lex.floorSlots) return floorSlotCells(sIn, lex)
  // "neither in a month having 31 days nor in a month having 30 days": the positions of either part (the clue itself denies them)
  if (/\bneither\b/.test(sIn) && /\bnor\b/.test(sIn)) {
    const sets = sIn.replace(/\bneither\b/g, ' ').split(/\bnor\b/).map((part) => positionSet(part, lex))
    if (sets.every((x) => x !== 'bad' && x !== null)) return [...new Set((sets as number[][]).flat())].sort((a, b) => a - b)
  }
  const n = lex.n
  let s = sIn.replace(/@\d+/g, ' ') // the @k mention placeholders are not floor numbers
  const set = new Set<number>()
  let any = false
  const add = (f: number) => {
    set.add(f)
    any = true
  }
  const label2idx = (k: number) => (lex.topDown ? n - k : k - 1)
  const daysIn = s.match(/\b(31|30|28|29)\s+days\b/)
  if (daysIn && lex.labels) {
    const want: Record<string, string[]> = {
      '31': ['January', 'March', 'May', 'July', 'August', 'October', 'December'],
      '30': ['April', 'June', 'September', 'November'],
      '28': ['February'],
      '29': ['February'],
    }
    lex.labels.forEach((l, f) => {
      if (want[daysIn[1]].includes(l)) add(f)
    })
    if (!any) return 'bad'
    s = s.replace(daysIn[0], ' ')
  }
  // "a prime-numbered floor", "a floor whose number is a multiple of 3", "a weekend day"
  const label = (f: number) => (lex.topDown ? n - f : f + 1)
  const isPrime = (k: number) => k > 1 && Array.from({ length: k - 2 }, (_, i) => i + 2).every((d) => k % d !== 0)
  if (/\bprime\b/.test(s)) {
    for (let f = 0; f < n; f++) if (isPrime(label(f))) add(f)
    s = s.replace(/\bprime\b/g, ' ')
  }
  for (const [word, test] of [['square', isSquareNum], ['cube', isCubeNum]] as const) {
    if (new RegExp(`\\bperfect ${word}\\b`).test(s)) {
      for (let f = 0; f < n; f++) if (test(label(f))) add(f)
      s = s.replace(new RegExp(`\\bperfect ${word}\\b`, 'g'), ' ')
    }
  }
  const mult = s.match(/\bmultiple of (\d+)\b/)
  if (mult) {
    for (let f = 0; f < n; f++) if (label(f) % Number(mult[1]) === 0) add(f)
    s = s.replace(mult[0], ' ')
  }
  if (lex.labels && /\bweek(?:end|day)\b/.test(s)) {
    const end = /\bweekend\b/.test(s)
    lex.labels.forEach((l, f) => {
      const weekend = l === 'Saturday' || l === 'Sunday'
      if (end ? weekend : !weekend) add(f)
    })
    s = s.replace(/\bweek(?:end|day)\b/g, ' ')
  }
  // "second from one of the ends": that seat counted from either end
  // "on the penultimate day", "in the middle of the week"
  if (/\b(?:penultimate|second last|second to last)\b/.test(s)) {
    if (n < 2) return 'bad'
    add(n - 2)
    s = s.replace(/\b(?:penultimate|second last|second to last)\b/g, ' ')
  }
  if (/\bmiddle\b/.test(s) && !lex.square) {
    add(Math.floor((n - 1) / 2))
    add(Math.ceil((n - 1) / 2))
    s = s.replace(/\bmiddle\b/g, ' ')
  }
  const fromEnds = s.match(/#?(\d+)\s*(?:seat|place|position)?\s+from\s+(?:one of|both|either of)\s+(?:the\s+)?(?:two\s+)?ends\b/)
  if (fromEnds) {
    const k = Number(fromEnds[1])
    if (k < 1 || k > n) return 'bad'
    add(k - 1)
    add(n - k)
    s = s.replace(fromEnds[0], ' ')
  }
  const fromEnd = s.match(/#?(\d+)\s*(?:floor|seat|place|position|month|day)?\s+from\s+the\s+(?:extreme\s+)?(top|bottom|left|right|end|last|first)/)
  if (fromEnd) {
    const k = Number(fromEnd[1])
    const idx = fromEnd[2] === 'top' || fromEnd[2] === 'right' || fromEnd[2] === 'last' ? n - k : k - 1
    if (idx < 0 || idx >= n) return 'bad'
    add(idx)
    s = s.replace(fromEnd[0], ' ')
  }
  if (lex.axis === 'floor') {
    if (/\b(?:topmost|top|highest|uppermost)\b/.test(s)) add(n - 1)
    if (/\b(?:lowest|lowermost|bottom|bottommost|ground)\b/.test(s)) add(0)
  } else if (lex.axis === 'order') {
    if (/\b(?:last|latest|final)\b/.test(s)) add(n - 1)
    if (/\b(?:earliest|first)\b/.test(s)) {
      add(0)
      s = s.replace(/#1\b/g, ' ') // "first" already counted as position 1
    } else {
      // "Anku was not the first person to visit Mumbai": the word "first" has already become "#1" here
      const firstOne = s.match(/#1\b(?=\s+(?:person|one|man|woman|boy|girl|friend|student|member|candidate|to)\b|\s*$)/)
      if (firstOne) {
        add(0)
        s = s.replace(firstOne[0], ' ')
      }
    }
  } else {
    if (/\b(?:leftmost|left end|left most)\b/.test(s)) add(0)
    if (/\b(?:rightmost|right end|right most)\b/.test(s)) add(n - 1)
    if (/\b(?:either end|both ends|one of the ends|extreme ends?|any end|one end|an end|the ends|the corners?|a corner|corners?)\b/.test(s)) {
      add(0)
      add(n - 1)
    }
  }
  for (const num of s.matchAll(/#?(\d+)/g)) {
    const idx = label2idx(Number(num[1]))
    if (idx < 0 || idx >= n) return 'bad'
    add(idx)
  }
  const par = s.match(/\b(odd|even)\b/)
  if (par) {
    for (let f = 0; f < n; f++) {
      const label = lex.topDown ? n - f : f + 1
      if (label % 2 === (par[1] === 'odd' ? 1 : 0)) add(f)
    }
  }
  return any ? [...set].sort((a, b) => a - b) : null
}

/** a clause that must read as exactly one position clue (no links, no conjunctions) so it can sit inside "if … then …" */
function single(s: string, ments: Term[], lex: Lexicon): Atom | null {
  const atoms = interpretClause(s.trim(), ments, lex)
  return atoms && atoms.length === 1 ? atoms[0] : null
}

/**
 * "If x then y", "Either x or y, but not both", "Either x or y", "Neither x nor y <relation>":
 * each half is an ordinary clause over the same mentions.
 */
function compoundClause(s: string, ments: Term[], lex: Lexicon): Atom[] | null {
  let m = s.match(/^if (.+?) then (.+)$/)
  if (m) {
    const a = single(m[1], ments, lex)
    const b = single(m[2], ments, lex)
    return a && b ? [{ t: 'logic', op: 'imp', a, b }] : null
  }
  // "Either M or K sits at one of the extreme ends": the same statement about one or the other person
  m = s.match(/^(either )?(@\d+) or (@\d+) (.+)$/)
  if (m && !/\b(?:or|nor|and|but|between)\b/.test(m[4])) {
    const a = single(`${m[2]} ${m[4]}`, ments, lex)
    const b = single(`${m[3]} ${m[4]}`, ments, lex)
    if (a && b) return [{ t: 'logic', op: m[1] ? 'xor' : 'or', a, b }]
  }
  // "T does not face K or M": the denial holds for both
  m = s.match(/^(@\d+) ((?:[a-z]+ ){0,4}?not (?:[a-z]+ ){0,3}?(?:faces?|opposite|adjacent to|next to|beside|above|below|before|after|left of|right of)) (@\d+) or (@\d+)$/)
  if (m) {
    const parts = [m[3], m[4]].map((w) => single(`${m![1]} ${m![2]} ${w}`, ments, lex))
    return parts.every(Boolean) ? (parts as Atom[]) : null
  }
  m = s.match(/^either (.+?)(?: but not both)?$/)
  if (m) {
    const exclusive = / but not both$/.test(s)
    const body = m[1]
    // the "or" that separates the two statements is the one where both sides read as clauses on their own
    const pieces = body.split(/\s+or\s+/)
    const cuts = Array.from({ length: Math.max(0, pieces.length - 1) }, (_, i) => i + 1)
    // an "or" that starts a new statement (next word is a person or value) is the real separator; try those first
    cuts.sort((x, y) => Number(/^@\d/.test(pieces[y])) - Number(/^@\d/.test(pieces[x])) || x - y)
    for (const cut of cuts) {
      const left = pieces.slice(0, cut).join(' or ')
      const right = pieces.slice(cut).join(' or ')
      // "… at either the top or the bottom of its stack or …": an "either" with its own "or" still to come must not be cut in half
      if (/\beither\b/.test(left) && !/\bor\b/.test(left)) continue
      const a = single(left, ments, lex)
      const b = single(right, ments, lex)
      if (a && b) return [{ t: 'logic', op: exclusive ? 'xor' : 'or', a, b }]
    }
    return null
  }
  // "O and E are held after R": the same statement about each of two people; "A sits before C and D": one person against two others
  m = s.match(/^(@\d+) and (@\d+) ((?:[a-z]+ ){0,4}?(?:immediately )?(?:above|below|before|after|left of|right of|higher than|lower than|taller than|shorter than)) (@\d+)$/)
  if (m && !/\b(?:between|either|neither|both)\b/.test(s)) {
    const parts = [m[1], m[2]].map((w) => single(`${w} ${m![3]} ${m![4]}`, ments, lex))
    return parts.every(Boolean) ? (parts.flat() as Atom[]) : null
  }
  m = s.match(/^(@\d+) ((?:[a-z]+ ){0,4}?(?:immediately )?(?:above|below|before|after|left of|right of|higher than|lower than|taller than|shorter than)) (@\d+) and (@\d+)$/)
  if (m && !/\b(?:between|either|neither|both|not)\b/.test(s)) {
    const parts = [m[3], m[4]].map((w) => single(`${m![1]} ${m![2]} ${w}`, ments, lex))
    return parts.every(Boolean) ? (parts.flat() as Atom[]) : null
  }
  // "Y is neither neighbour of W nor X" / "Z is neighbour of neither X nor W": not next to either
  m = s.match(/^(@\d+) (?:is|are) neither (?:an? )?(?:immediately )?neighbou?r of (@\d+) nor (@\d+)$/) ?? s.match(/^(@\d+) (?:is|are) (?:an? )?(?:immediately )?neighbou?r of neither (@\d+) nor (@\d+)$/)
  if (m) {
    const parts = [m[2], m[3]].map((w) => single(`${m![1]} not next to ${w}`, ments, lex))
    return parts.every(Boolean) ? (parts as Atom[]) : null
  }
  // "I is neither Hex nor placed above K": the subject denied of a value and of a relation
  m = s.match(/^(@\d+) (?:is|are) neither (@\d+) nor ((?:(?:placed|situated|located|kept|sitting|seated|living|staying)\s+)?(?:immediately |somewhere )?(?:above|below|before|after|left of|right of|adjacent to|next to) @\d+)$/)
  if (m) {
    const parts = [m[2], m[3]].map((w) => single(`${m![1]} is not ${w}`, ments, lex))
    return parts.every(Boolean) ? (parts as Atom[]) : null
  }
  // "O neither stands opposite C nor F": one subject, the same relation denied of two others
  m = s.match(/^(@\d+) neither ((?:[a-z]+ ){0,3}?(?:opposite|faces?|next to|adjacent to|beside|left of|right of|above|below|in the same row as)) (@\d+) nor (@\d+)$/)
  if (m) {
    const parts = [m[3], m[4]].map((w) => single(`${m![1]} not ${m![2]} ${w}`, ments, lex))
    return parts.every(Boolean) ? (parts as Atom[]) : null
  }
  // "Neither x nor y is next to z": the same statement denied of both, i.e. two "not" clauses
  m = s.match(/^neither ((?:@\d+\s+)+)nor (@\d+) (.+)$/)
  if (m) {
    const who = [...(m[1].match(/@\d+/g) ?? []), m[2]]
    const parts = who.map((w) => single(`${w} not ${m![3]}`, ments, lex))
    return parts.every(Boolean) ? (parts as Atom[]) : null
  }
  return null
}

/**
 * Clues about people in two facing rows where an attribute is split by rows ("the person working in Delhi" is one person in each row;
 * "the immediate neighbour of U" is the one on the left or the one on the right): every reading is tried, and the clue says
 * "one of them" (an either-or) when it is positive and "all of them" (every reading is denied) when it is negative.
 * The readings that cannot hold (a neighbour in the other row, a seat that does not exist) are false for every arrangement, so they drop out.
 */
function parseClueText(sentence: string, lex: Lexicon): Atom[] | null {
  // "The CEO is an immediate neighbour of both the Clerk and the President": the same statement about each of them
  const bothTwo = sentence.match(/^(.+?\b(?:neighbou?rs?|next to|adjacent to)\s+(?:of\s+)?)(?:both\s+)?(.+?)\s+and\s+(.+?)(\.?)$/i)
  if (bothTwo && !/\b(?:not|who|whose|which|that|between)\b|\band\b/i.test(bothTwo[1]) && !/\b(?:who|whose|which|that)\b/i.test(bothTwo[2] + ' ' + bothTwo[3]) && !/\b(?:each other|together)\b/i.test(sentence)) {
    const a = parseClueText(`${bothTwo[1]}${bothTwo[2]}.`, lex)
    const b = parseClueText(`${bothTwo[1]}${bothTwo[3]}.`, lex)
    if (a && b) return [...a, ...b]
  }
  const split = lex.splitAlt
  const hasNeighbour = lex.axis === 'tworow' && /\bthe\s+immediate\s+neighbou?rs?\s+of\b/i.test(sentence)
  if (!split && !hasNeighbour) return parseClueTextOne(sentence, lex)
  const cityNames = split ? lex.cats[[...split.keys()][0]].values.slice(0, lex.rowLen ?? 0) : []
  const names = cityNames.map(escapeRe).join('|')
  const cityRe = cityNames.length ? new RegExp(`\\b(${names})\\b(?!\\s+(?:in|of)\\s+(?:the\\s+)?(?:both\\s+rows|row\\s*[12]|first row|second row))`, 'gi') : null
  const both = cityNames.length ? sentence.match(new RegExp(`^(.*?)\\b(${names})\\s+in\\s+both\\s+rows\\b(.*)$`, 'i')) : null
  if (both) {
    // "The persons working in Delhi in both rows sit at the extreme ends of their respective rows": the same statement for each row
    const one = (row: number) =>
      `${both[1]}${both[2]} in Row ${row}${both[3].replace(/\s+of\s+their\s+respective\s+rows?/i, ' of the row').replace(/\bsit\b/, 'sits').replace(/\bends\b/, 'end')}`.replace(/\bThe persons\b/, 'The person').replace(/\bthe persons\b/, 'the person')
    const a = parseClueText(one(1), lex)
    const b = parseClueText(one(2), lex)
    return a && b ? [...a, ...b] : null
  }
  // two statements in one sentence: "T and R sit together, and R faces the person working in Kanpur"
  const parts = sentence.split(/,\s+and\s+(?=[A-Z]\b|the\s)/)
  if (parts.length > 1) {
    const all: Atom[] = []
    for (const part of parts) {
      const r = parseClueText(part, lex)
      if (!r) return null
      all.push(...r)
    }
    return all
  }
  // readings: every plain city name → "in Row 1" / "in Row 2"; "the immediate neighbour of" → the one on the left / on the right
  let variants: string[] = [sentence]
  if (cityRe) variants = variants.flatMap((v) => (v.match(cityRe) ? [1, 2].map((row) => v.replace(cityRe, (m) => `${m} in Row ${row}`)) : [v]))
  if (hasNeighbour) variants = variants.flatMap((v) => ['left', 'right'].map((side) => v.replace(/\bthe\s+immediate\s+neighbou?rs?\s+of\b/i, `the one immediately to the ${side} of`)))
  if (variants.length === 1) return parseClueTextOne(variants[0], lex)
  variants = [...new Set(variants)].slice(0, 8)
  const results = variants.map((v) => parseClueTextOne(v, lex)).filter((r): r is Atom[] => !!r && r.length > 0)
  if (!results.length) return null
  const negative = /\b(?:not|neither|nor|never)\b|n't/i.test(sentence)
  if (negative) {
    const seen = new Set<string>()
    return results.flat().filter((a) => !seen.has(JSON.stringify(a)) && !!seen.add(JSON.stringify(a)))
  }
  if (results.some((r) => r.length !== 1)) return null
  return [results.slice(1).reduce<Atom>((acc, r) => ({ t: 'logic', op: 'or', a: acc, b: r[0] }), results[0][0])]
}

function parseClueTextOne(sentence: string, lex: Lexicon): Atom[] | null {
  const { text, ments } = extract(sentence.replace(/[.]+$/, ''), lex)
  if (ments.length === 0) {
    // "The persons sitting at the corners are facing opposite directions": the two ends of a row of people who face either way
    const cornersFace = lex.dirCat !== undefined && lex.axis === 'row' ? norm(text, [], lex.axis, lex.mirror).match(/^(?:the\s+)?(?:persons?|people)\s+(?:[a-z]+\s+){0,2}?(?:at|on)\s+(?:the\s+)?(?:corners?|ends?|extreme ends?)(?:\s+of\s+the\s+row)?\s+(?:are|is)\s+facing\s+(opposite|different|same)\s+directions?$/) : null
    if (cornersFace && lex.n >= 2) return [{ t: 'sdir', x: { k: 'f', f: 0 }, y: { k: 'f', f: lex.n - 1 }, neg: cornersFace[1] === 'same' ? undefined : true }]
    // "No bike is purchased on the day in the middle of the week": nobody has that day
    if (lex.daySlots || lex.floorSlots || lex.birth?.slotMode) {
      const s0 = norm(text, [], lex.axis, lex.mirror)
      const cells = /\bno\b/.test(s0) && !/\bnot\b/.test(s0) ? positionSet(s0, lex) : null
      if (cells && cells !== 'bad' && cells.length) return lex.people.map((_, i) => ({ t: 'set', x: { k: 'p', i }, fs: cells, neg: true, ...onSlot(lex) }) as Atom)
    }
    return null
  }
  const atoms: Atom[] = []
  // "A, who is from Kolkata, lives on …" → a link plus the rest
  const rest = text.replace(
    new RegExp(`${ENT}\\s*,?\\s*(?:who|which|that)\\s+((?:[a-z']+\\s+){1,6}?)(?:(?:a|an|the)\\s+)?${ENT}(?:\\s+(?:old|per\\s+(?:month|year|annum)))?\\s*,?(?=\\s|$)`, 'gi'),
    (m0: string, a: string, mid: string, b: string) => {
      const x = ments[Number(a)]
      const y = ments[Number(b)]
      if (!isVar(x) || !isVar(y)) return m0
      const cx = x.k === 'p' ? -1 : x.k === 'v' ? x.c : -2
      const cy = y.k === 'p' ? -1 : y.k === 'v' ? y.c : -2
      // only "who is from Kolkata" / "who likes Fig" / "who does not like Apple": a relation ("who lives above B") is a clause of its own
      if (cx === cy || /\b(?:above|below|left|right|before|after|between|next|adjacent|neighbou?rs?|opposite|than|beside|faces?|facing|floors?|seats?|places?)\b/i.test(mid)) return m0
      atoms.push({ t: 'link', x, y, neg: /\b(?:not|never)\b|n't/i.test(mid) ? true : undefined })
      return `@${a} `
    },
  )
  const s = norm(rest, ments, lex.dirCat === undefined ? lex.axis : undefined, lex.mirror)
  if (s) {
    // "D was not born immediately before B, who was born in April": a second statement about the person just named
    // "B is before G, whose birthday is on the 11th of …": a statement about G
    const whose = s.match(/^(.+@(\d+))\s+whose\s+(?:birthday|birth\s*day|date of birth)\s+(.+)$/)
    if (whose) {
      const a1 = interpretClause(whose[1], ments, lex)
      const a2 = interpretClause(`@${whose[2]} ${whose[3]}`, ments, lex)
      if (a1 && a2) return [...atoms, ...a1, ...a2]
    }
    const who = s.match(/^(.+@(\d+))\s+(?:who|which)\s+(.+)$/)
    if (who) {
      const a1 = compoundClause(who[1], ments, lex) ?? interpretClause(who[1], ments, lex)
      const a2 = interpretClause(`@${who[2]} ${who[3]}`, ments, lex)
      if (a1 && a2) return [...atoms, ...a1, ...a2]
    }
    // "T lives above S but not immediately above": the relation, then its immediate case denied
    const notImm = s.match(/^(.+?)\s+(above|below|left of|right of|after|before)\s+(@\d+)\s+but\s+not\s+immediately\s+(?:above|below|left of|right of|after|before)$/)
    if (notImm) {
      const a1 = interpretClause(`${notImm[1]} ${notImm[2]} ${notImm[3]}`, ments, lex)
      const a2 = interpretClause(`${notImm[1]} not immediately ${notImm[2]} ${notImm[3]}`, ments, lex)
      if (a1 && a2) return [...atoms, ...a1, ...a2]
    }
    // "S is held immediately before U, but in different months": the relation, then the same / different month of the two people it names
    // "A who is sitting at corner is sitting fifth to the left of C": a place for A, then the relation
    const whoAt = s.match(/^(@\d+)\s+who\s+((?:is|are)\s+(?:sitting|placed|seated)\s+(?:at|on|in)\s+[a-z ]+?)\s+(?:is|are)\s+((?:sitting|placed|seated)\s+.+)$/)
    if (whoAt) {
      const a1 = interpretClause(`${whoAt[1]} ${whoAt[2]}`, ments, lex)
      const a2 = interpretClause(`${whoAt[1]} is ${whoAt[3]}`, ments, lex)
      if (a1 && a2) return [...atoms, ...a1, ...a2]
    }
    // "B and D are sitting immediately next to each other facing same direction": the relation, then the same direction
    const sameDir = lex.dirCat !== undefined ? s.match(/^(.+?)\s+(?:and\s+)?facing\s+(?:the\s+)?same\s+direction$/) : null
    if (sameDir && (sameDir[1].match(/@\d+/g) ?? []).length === 2) {
      const [e0, e1] = sameDir[1].match(/@\d+/g) as string[]
      const a1 = interpretClause(sameDir[1], ments, lex)
      const a2 = interpretClause(`${e0} and ${e1} face the same direction`, ments, lex)
      if (a1 && a2) return [...atoms, ...a1, ...a2]
    }
    // "White attends the exam immediately after Orange, but neither of them attends the exam on Tuesday": the relation, then the same position denied of both people it names
    const neitherTail = s.match(/^(.+?)\s*,?\s+but\s+(?:neither|none) of them\s+(.+)$/)
    if (neitherTail && (neitherTail[1].match(/@\d+/g) ?? []).length === 2) {
      const [e0, e1] = neitherTail[1].match(/@\d+/g) as string[]
      const a1 = interpretClause(neitherTail[1], ments, lex)
      const a2 = interpretClause(`neither ${e0} nor ${e1} ${neitherTail[2]}`, ments, lex)
      if (a1 && a2) return [...atoms, ...a1, ...a2]
    }
    const monthTail = s.match(/^(.+?)\s+but\s+(?:both\s+)?((?:[a-z]+\s+){0,5}?)(?:in|on)\s+(?:2\s+|two\s+)?(different|(?:the\s+)?same)\s+months?$/)
    if (monthTail && (monthTail[1].match(/@\d+/g) ?? []).length === 2 && !/\b(?:same|different)\b/.test(monthTail[1])) {
      const [e0, e1] = monthTail[1].match(/@\d+/g) as string[]
      const a1 = interpretClause(monthTail[1], ments, lex)
      // "but both do not have meetings in the same month" says the same thing as "… in different months"
      const differ = (monthTail[3] === 'different') !== /\b(?:not|never)\b/.test(monthTail[2])
      const a2 = interpretClause(differ ? `${e0} is not in the same month as ${e1}` : `${e0} is in the same month as ${e1}`, ments, lex)
      if (a1 && a2) return [...atoms, ...a1, ...a2]
    }
    // "Kiwi sits at one end immediate left of M": a position and a relation, both about the same person
    const endRel = s.match(/^(@\d+)\s+(?:[a-z]+\s+){0,3}?at\s+(?:one|any|an|either)\s+end\s+(.+)$/)
    if (endRel) {
      const a1 = interpretClause(`${endRel[1]} at one end`, ments, lex)
      const a2 = interpretClause(`${endRel[1]} ${endRel[2]}`, ments, lex)
      if (a1 && a2) return [...atoms, ...a1, ...a2]
    }
    const compound = compoundClause(s, ments, lex)
    if (compound) return [...atoms, ...compound]
    // "E lives in flat A but not on floor number 1": the second half borrows the subject of the first
    const but = s.split(/\s+(?:but|whereas|while)\s+/)
    if (but.length === 2 && !/^not both\b/.test(but[1])) {
      const subject = but[0].match(/@\d+/)?.[0]
      const a1 = interpretClause(but[0], ments, lex)
      // "Q and O play different sports but not Badminton": the second half is about both of them
      const pair = but[0].match(/^(@\d+)\s+and\s+(@\d+)\b/)
      if (pair && !/^@\d+/.test(but[1])) {
        const b1 = interpretClause(`${pair[1]} ${but[1]}`, ments, lex)
        const b2 = interpretClause(`${pair[2]} ${but[1]}`, ments, lex)
        if (a1 && b1 && b2) return [...atoms, ...a1, ...b1, ...b2]
      }
      const a2 = subject || /^@\d+/.test(but[1]) ? interpretClause(/^@\d+/.test(but[1]) ? but[1] : `${subject} ${but[1]}`, ments, lex) : null
      if (a1 && a2) return [...atoms, ...a1, ...a2]
    }
    // "A lives immediately below B and is from Delhi": the second half starts with a verb, so it is a second statement about A
    const verbSplit = s.split(/\s+and\s+(?=(?:is|are|lives?|stays?|sits?|stands?|likes?|has|have|works?|comes?|belongs?|placed|kept|situated|located|immediately|below|above|before|after|somewhere|next|adjacent|between|not|in|on|at|to|(?:more|less|fewer) than|at (?:least|most)|(?:exactly|only) \d+|\d+\s+[a-z]+\s+(?:above|below|before|after)|#\d+\s+(?:left|right) of)\b)/)
    if (verbSplit.length === 2) {
      const subject = verbSplit[0].match(/@\d+/)?.[0]
      const a1 = interpretClause(verbSplit[0], ments, lex)
      const a2 = subject ? interpretClause(`${subject} ${verbSplit[1]}`, ments, lex) : null
      if (a1 && a2) return [...atoms, ...a1, ...a2]
    }
    const whole = interpretClause(s, ments, lex)
    if (whole) return [...atoms, ...whole]
    // two statements joined by "and": split where both halves read on their own (the second may borrow the first subject)
    const parts = s.split(/\s+and\s+|\s*;\s*/)
    for (let cut = 1; cut < parts.length; cut++) {
      const left = parts.slice(0, cut).join(' and ')
      let right = parts.slice(cut).join(' and ')
      const subject = left.match(/@\d+/)?.[0]
      if (!/^@\d+/.test(right) && subject) right = `${subject} ${right}`
      const a1 = interpretClause(left, ments, lex)
      const a2 = interpretClause(right, ments, lex)
      if (a1 && a2) return [...atoms, ...a1, ...a2]
    }
    return null
  }
  return atoms.length ? atoms : null
}

// ─── ordered, named positions (months, weekdays) ─────────────────────────────

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const ORDER_KINDS = [
  { names: MONTHS, unit: 'month', on: 'in' },
  { names: DAYS, unit: 'day', on: 'on' },
]

interface OrderInfo {
  labels?: string[] // undefined = ordered but unnamed ("first month", "third month" still work)
  unit: string
  on: string
}

/** "from May to December", "Monday to Friday" (wrapping round the year / week is allowed) */
/** "birthdays in January, April, May and September on two different dates, 11th and 16th": months × dates slots in calendar order */
function birthdayGrid(header: string, n: number): { labels: string[]; months: string[]; dates: number[]; slots: number } | null {
  const monthRe = new RegExp(`\\b(${MONTHS.join('|')})\\b`, 'gi')
  const months = [...new Set([...header.matchAll(monthRe)].map((m) => MONTHS.find((x) => x.toLowerCase() === m[1].toLowerCase()) as string))].sort((a, b) => MONTHS.indexOf(a) - MONTHS.indexOf(b))
  const dates = [...new Set([...header.matchAll(/\b(\d{1,2})(?:st|nd|rd|th)\b/g)].map((m) => Number(m[1])))].sort((a, b) => a - b)
  const slots = months.length * dates.length
  // as many people as dates, or fewer when the text is about dates (the spare ones stay vacant)
  if (slots === n ? months.length < 2 || dates.length < 2 : months.length < 1 || dates.length < 1 || slots < n || slots > 16 || !/\b(?:dates?|days?)\b/i.test(header)) return null
  return { labels: months.flatMap((mo) => dates.map((d) => `${mo} ${d}`)), months, dates, slots }
}

/** "a nine-storied building", "a 10 storey building": how many floors it has */
function storeyCount(text: string): number | null {
  const W: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16 }
  const m = text.match(/\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen)[\s-]*(?:storeyed|storied|storey|story|stories|storeys)\b/i)
  if (!m) return null
  return /^\d+$/.test(m[1]) ? Number(m[1]) : (W[m[1].toLowerCase()] ?? null)
}

/** the seven days of a week, from the day the text starts it with (Monday by default) — when the text is about a week */
function weekLabels(text: string): string[] | null {
  if (!/\b(?:in|within|during|over|of)\s+(?:a|the|one)\s+week\b/i.test(text)) return null
  const start = text.match(/\b(?:start(?:s|ed|ing)?|begin(?:s|ning)?)\s+(?:from|on|with)?\s*(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\b/i)
  const a = start ? DAYS.findIndex((d) => d.toLowerCase() === start[1].toLowerCase()) : 0
  return Array.from({ length: 7 }, (_, k) => DAYS[(a + k) % 7])
}

/** "buy seven bikes in a week … The week is starting from Monday": seven people on the seven days of a week */
function orderFromWeek(text: string, n: number): OrderInfo | null {
  if (n !== 7 || !/\b(?:in|within|during|over|of)\s+(?:a|the|one)\s+week\b/i.test(text)) return null
  const start = text.match(/\b(?:start(?:s|ed|ing)?|begin(?:s|ning)?)\s+(?:from|on|with)?\s*(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\b/i)
  const a = start ? DAYS.findIndex((d) => d.toLowerCase() === start[1].toLowerCase()) : 0
  return { labels: Array.from({ length: 7 }, (_, k) => DAYS[(a + k) % 7]), unit: 'day', on: 'on' }
}

/** the number of each month / weekday label on the calendar (counting on through a change of year or week), so "three months before" can use real gaps */
function calendarValues(order: { labels?: string[]; unit: string } | null): number[] | null {
  if (!order?.labels) return null
  const kind = ORDER_KINDS.find((k) => k.unit === order.unit)
  if (!kind) return null
  const idx = order.labels.map((l) => kind.names.findIndex((x) => x.toLowerCase() === l.toLowerCase()))
  if (idx.some((i) => i < 0)) return null
  let wraps = 0
  return idx.map((i, k) => {
    if (k > 0 && i < idx[k - 1]) wraps++
    return i + 1 + wraps * kind.names.length
  })
}

function orderFromRange(text: string, n: number): OrderInfo | { error: string } | null {
  for (const kind of ORDER_KINDS) {
    const alt = kind.names.join('|')
    const m = text.match(new RegExp(`\\b(${alt})\\b\\s*(?:to|-|through|till|until)\\s*\\b(${alt})\\b`, 'i'))
    if (!m) continue
    const idx = (w: string) => kind.names.findIndex((x) => x.toLowerCase() === w.toLowerCase())
    const a = idx(m[1])
    const b = idx(m[2])
    const len = ((b - a + kind.names.length) % kind.names.length) + 1
    if (len !== n) return { error: `${kind.names[a]} to ${kind.names[b]} is ${len} ${kind.unit}s, but there are ${n} people — they must match.` }
    return { labels: Array.from({ length: n }, (_, k) => kind.names[(a + k) % kind.names.length]), unit: kind.unit, on: kind.on }
  }
  return null
}

/** a category whose values are all month / weekday names is really the order of the positions */
function orderFromList(values: string[]): OrderInfo | null {
  for (const kind of ORDER_KINDS) {
    const canon = values.map((v) => kind.names.find((x) => x.toLowerCase() === v.toLowerCase()))
    if (canon.every(Boolean)) {
      const names = canon as string[]
      // months listed in any order are taken in calendar order (a year runs January to December); weekdays stay as listed
      return { labels: kind.unit === 'month' ? [...names].sort((a, b) => kind.names.indexOf(a) - kind.names.indexOf(b)) : names, unit: kind.unit, on: kind.on }
    }
  }
  return null
}

/** statements that only restate the setup ("Each person was born in one month only.") — nothing to solve, so nothing to warn about */
const isFiller = (s: string): boolean =>
  /^at least two (?:persons?|people|friends)\s+(?:like|have|prefer|choose|play|own|drink|eat)\s+the same\s+[a-z]+\s*\.?$/i.test(s) || // "At least two persons like the same colour": three colours for seven people says it already
  /^each corner\b/i.test(s) || /^the base year\b/i.test(s) || /\bon which no (?:one|person|candidate|friend)\b/i.test(s) || /^only one (?:person|friend|candidate|student)\b[^.]*\b(?:given|each|one) day\b/i.test(s) || /^(?:they|all of them|each of them)\b[^.]*\b\d+(?:st|nd|rd|th)\b[^.]*\b(?:each|every) month\b/i.test(s) || /^the week (?:is )?(?:start|begin)/i.test(s) || /^(?:all of them|everyone|everybody|each of them|they all)\s+(?:are\s+)?fac(?:e|es|ing)\b/i.test(s) || /^(?:one|two|three|four|only|exactly|no|any)\b[^.]*\b(?:dates?|days?)\b[^.]*\b(?:vacant|empty|free|unoccupied)\b/i.test(s) || /^(?:each|every)\s+(?:day|date)\b[^.]*\bonly one\b/i.test(s) || /^the distance between\b/i.test(s) || /^the (?:persons?|people),? who (?:sit|sits|are sitting) at the (?:side|corner)s?\b/i.test(s) || /^(?![^.]*\bfacing\s+(?:opposite|different|same)\b)\w+\s+(?:people|persons)\s+(?:are\s+)?sitting\s+at\s+the\s+corners\b/i.test(s) || /^no seat is\b/i.test(s) || (/^(?:the\s+)?(?:people|persons)\s+(?:sitting|seated)\s+(?:at|on)\s+the\s+corners\b/i.test(s) && !/\bfacing\s+(?:opposite|different|same)\b/i.test(s)) ||
  /^some (?:of them |persons |people )?(?:are )?facing\b/i.test(s) || /^some clues\b/i.test(s) || /^\w+ (?:friends|persons|people|colleagues|students|members)\b[^.]*\bnamely\b[^.]*\b(?:together|lunch|dinner|party|hotel|restaurant)\b/i.test(s) || /^(?:\w+)\s+(?:persons?|people)\s+(?:are\s+)?facing\s+(?:north|south)\b[^.]*\b(?:remaining|rest|others?)\b[^.]*\bfacing\s+(?:north|south)/i.test(s) || /^each of them (?:likes?|has|have|owns?|plays?|drinks?|eats?|prefers?)\s+(?:one|a|an)\s+[a-z]+\s*\.?$/i.test(s) ||
  /^(?:not more than|at most|only) one (?:person|box|friend|student)\b[^.]*\bsame\b/i.test(s) || /^(?:each|every)\s+(?:person|one|of them|friend|student)\b[^.]*\b(?:only|exactly one)\b/i.test(s) || /^no\s+two\b/i.test(s) || /^(?:all\s+)?(?:the\s+)?information\b[^.]*\bnot\s+necessarily\s+in\s+the\s+same\s+order\.?$/i.test(s) || /\bwith respect to\b[^.]*\bfacing\b/i.test(s) || /^\(?\s*left and right\b/i.test(s) || /^\(?\s*(?:the\s+)?(?:bottommost|lowermost|lowest|ground|topmost|position 1)\b[^.]*\b(?:numbered|is the bottom)\b/i.test(s)

/** sentences that only describe how the building is laid out ("Flat A is to the west of Flat B", "All the flats are of same size") */
const isGridFiller = (s: string): boolean =>
  /^each floor\b/i.test(s) || /^(?:all\s+(?:the\s+)?)?flats?\b[^.]*\b(?:same size|west|east)\b/i.test(s) || /^flat\s+[A-Z]\b[^.]*\bfloor\b/i.test(s) || /similarly in case of/i.test(s) || /^the dimensions?\b[^.]*\bflats?\b/i.test(s) || /^the bottom(?:most)? floor is numbered\b/i.test(s)

/** sentences that only describe the two-row layout ("… sitting in two parallel rows …", "The persons of row 1 face south …") */
const ROW_INTRO = /\b(?:two|2)\s+(?:parallel\s+)?rows\b|\bparallel\s+rows\b|\b(?:face|faces|facing)\s+each\s+other\b|\b(?:persons|people)\s+of\s+row\b|\bvice\s+versa\b|\b(?:persons|people)\s+(?:sitting|siting|seated)\s+in\s+row\b/i

const NUMW: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 }

/** "a four storeyed building … Each floor has 2 flats, Flat A and Flat B … Flat A is to the west of Flat B" */
function buildingFromText(text: string, n: number): { rows: number; cols: number; flats: string[] } | { error: string } | null {
  if (!(/\bstorey(?:ed)?\b|\bstoried\b/i.test(text) && /\bflats?\b/i.test(text) && (/\beach\s+floor\s+(?:has|have|contains)\b/i.test(text) || /\b(?:has|have|contains?)\s+(?:one|two|three|four|five|\d+)\s+flats?\b[^.]*\b(?:on|in)\s+each\s+floor\b/i.test(text)))) return null
  const num = (w: string) => NUMW[w.toLowerCase()] ?? Number(w)
  const st = text.match(/\b(one|two|three|four|five|six|seven|eight|nine|ten|\d+)[\s-]+(?:storey(?:ed)?|storied)\b/i) ?? text.match(/top floor[^.]*?numbered\s*(?:as\s*)?()(\d+)/i)
  const fl = text.match(/\beach\s+floor\s+(?:has|have|contains)\s+(one|two|three|four|five|\d+)\s+flats?\b/i) ?? text.match(/\b(?:has|have|contains?)\s+(one|two|three|four|five|\d+)\s+flats?\b[^.]*\b(?:on|in)\s+each\s+floor\b/i)
  const rows = st ? num(st[2] && st[1] === '' ? st[2] : st[1]) : 0
  const cols = fl ? num(fl[1]) : 0
  if (!rows || !cols) return { error: 'I could not tell how many floors the building has and how many flats are on each floor.' }
  if (rows * cols !== n) return { error: `${rows} floors with ${cols} flats each is ${rows * cols} flats, but there are ${n} people — every flat must be occupied.` }
  const sentence = text.split(/(?<=[.])\s+/).find((x) => /\beach\s+floor\b/i.test(x) && /\b[Ff]lats?\s+[A-Z]\b/.test(x)) ?? text.split(/(?<=[.])\s+/).find((x) => /\beach\s+floor\b/i.test(x)) ?? ''
  const letters: string[] = []
  for (const m of sentence.matchAll(/\b[Ff]lats?\s+([A-Z])\b/g)) if (!letters.includes(m[1])) letters.push(m[1])
  for (let c = letters.length; c < cols; c++) letters.push(String.fromCharCode(65 + c))
  const flats = letters.slice(0, cols)
  // which letter is the westmost: "Flat A is to the west of Flat B" (default: the letters run west → east)
  const dir = text.match(/\bflat\s+([A-Z])\s+is\s+(?:to(?:wards)?\s+the\s+)?(west|east)\s+of\s+flat\s+([A-Z])\b/i)
  if (dir && cols === 2) {
    const [a, , b] = [dir[1].toUpperCase(), dir[2], dir[3].toUpperCase()]
    const westFirst = dir[2].toLowerCase() === 'west' ? a : b
    const eastLast = westFirst === a ? b : a
    if (flats.includes(westFirst) && flats.includes(eastLast)) return { rows, cols, flats: [westFirst, eastLast] }
  }
  return { rows, cols, flats }
}

/**
 * "Eight friends are sitting in a line … I sits to the left of L …": when no list of people is given, take them from the single
 * capital letters the clues use — provided there are exactly as many as the text says.
 */
function inferPeople(sentences: string[]): { people: string[]; k: number } | null {
  const k = sentences.findIndex((x) => /\b(?:one|two|three|four|five|six|seven|eight|nine|ten|\d+)\s+(?:different\s+)?(?:persons?|people|friends|students|members|boys|girls|colleagues|employees|candidates|players|participants|children|kids|workers|teachers|managers|officers|employees)\b/i.test(x))
  if (k < 0) return null
  const m = sentences[k].match(/\b(one|two|three|four|five|six|seven|eight|nine|ten|\d+)\s+(?:different\s+)?(?:persons?|people|friends|students|members|boys|girls|colleagues|employees|candidates|players|participants|children|kids|workers|teachers|managers|officers|employees)\b/i) as RegExpMatchArray
  const said = NUM[m[1].toLowerCase()] ?? Number(m[1])
  const letters = new Set<string>()
  sentences.forEach((x, i) => {
    if (i === k || isBoilerplate(x)) return
    for (const l of x.replace(/\bflats?\s+[A-Z]\b/gi, ' ').matchAll(/(?<![A-Za-z0-9'])([A-Z])(?![A-Za-z0-9'])/g)) letters.add(l[1]) // "Flat X" names a flat, not a person
  })
  if (letters.size === said) return { people: [...letters].sort(), k }
  // names of two letters such as Aa, Ab, Cc (never the common two-letter words)
  const COMMON = new Set(['An', 'As', 'At', 'Be', 'By', 'Do', 'He', 'If', 'In', 'Is', 'It', 'My', 'No', 'Of', 'On', 'Or', 'So', 'To', 'Up', 'Us', 'We', 'Am', 'Go', 'Me', 'Oh', 'Ok', 'Hi'])
  const pairs = new Set<string>()
  sentences.forEach((x, i) => {
    if (i === k || isBoilerplate(x)) return
    for (const l of x.matchAll(/(?<![A-Za-z0-9'])([A-Z][a-z])(?![A-Za-z0-9'])/g)) if (!COMMON.has(l[1])) pairs.add(l[1])
  })
  return pairs.size === said ? { people: [...pairs].sort(), k } : null
}

/** the values of a category the text names only through the clues ("… the one who likes Kiwi …") */
function inferValues(sentences: string[], people: string[]): string[] {
  const out: string[] = []
  for (const x of sentences) {
    if (isBoilerplate(x)) continue
    for (const m of x.matchAll(/\b(?:likes?|prefers?|owns?|plays?|drinks?|eats?|has|have)\s+(?:the\s+)?([A-Z][a-z]{2,})\b/g)) if (!out.includes(m[1]) && !people.includes(m[1])) out.push(m[1])
  }
  return out
}

// ─── entry point ─────────────────────────────────────────────────────────────

function parsePuzzleFixed(raw: string): ParseResult {
  const result: ParseResult = { puzzle: null, summary: null, errors: [], warnings: [], unparsed: [], questions: [] }
  const text = normalizeText(raw).trim()
  if (!text) {
    result.errors.push('Paste the puzzle text (or add a screenshot) to begin.')
    return result
  }
  // "Seven persons H … are sitting in Row 1 facing north whereas P … are sitting in Row 2 facing south": one sentence per row
  const sentences = splitSentences(text).flatMap((x) => {
    const two = x.match(/^(.*\brow\s*-?\s*(?:1|2|one|two)\b.*?)\s*,?\s+(?:whereas|while)\s+(.*\brow\s*-?\s*(?:1|2|one|two)\b.*)$/i)
    return two ? [two[1], two[2]] : [x]
  })

  // two facing rows: each row's members may be listed ("In Row 1 - A, B, C …"); otherwise one list is given and the clues say who sits where
  const tworow = /\b(?:two|2|both)\s+(?:parallel\s+)?rows\b|\bparallel\s+rows\b|\brow\s*-?\s*1\b[\s\S]*\brow\s*-?\s*2\b/i.test(text)
  const rowSentence = new Map<number, number>() // sentence index → the row (0 or 1) whose members it lists
  const rowPeople: string[][] = [[], []]
  let people: string[] = []
  let headerIdx = -1
  let header = ''
  if (tworow) {
    const found: { k: number; r: number; names: string[] }[] = []
    sentences.forEach((s, k) => {
      if (isBoilerplate(s) || isQuestion(s)) return
      const marks = s.match(/\brow\s*-?\s*(?:1|2|one|two)\b/gi) ?? []
      const rm = s.match(/\brow\s*-?\s*(1|2|one|two)\b/i)
      const nl = s.match(NAME_LIST)
      if (marks.length !== 1 || !rm || !nl) return
      const names = parseNames(nl[1])
      if (names.length < 3 || new Set(names).size !== names.length) return
      found.push({ k, r: /^(?:1|one)$/i.test(rm[1]) ? 0 : 1, names })
    })
    const r1 = found.find((f) => f.r === 0)
    const r2 = found.find((f) => f.r === 1)
    if (r1 && r2 && r1.names.length === r2.names.length && new Set([...r1.names, ...r2.names]).size === r1.names.length * 2) {
      rowPeople[0] = r1.names
      rowPeople[1] = r2.names
      rowSentence.set(r1.k, 0)
      rowSentence.set(r2.k, 1)
      people = [...r1.names, ...r2.names]
      headerIdx = Math.min(r1.k, r2.k)
      header = sentences.slice(0, Math.max(r1.k, r2.k) + 1).join(' ')
    }
  }
  for (let k = 0; k < sentences.length && people.length === 0; k++) {
    if (isBoilerplate(sentences[k]) || isQuestion(sentences[k])) continue
    const m = sentences[k].match(NAME_LIST)
    if (m) {
      const names = parseNames(m[1])
      // a list of months or weekdays is the setting, not the people
      if (names.length >= 3 && new Set(names).size === names.length && !names.every((nm) => MONTHS.includes(nm) || DAYS.includes(nm))) {
        people = names
        headerIdx = k
        break
      }
    }
  }
  if (people.length === 0 && !tworow) {
    const inf = inferPeople(sentences)
    if (inf) {
      people = inf.people
      headerIdx = inf.k
      result.warnings.push(`The text does not list the people, so I took them from the clues: ${people.join(', ')}.`)
    }
  }
  if (people.length === 0) {
    result.errors.push('I could not find the list of people (for example "Eight persons - A, B, C, D, E, F, G, H - live on …").')
    return result
  }
  const n = people.length
  if (n > MAX_N) {
    result.errors.push(`Up to ${MAX_N} people are supported (found ${n}).`)
    return result
  }
  if (!header) header = sentences[headerIdx]
  if (tworow && n % 2 !== 0) {
    result.errors.push(`Two facing rows must hold the same number of people, but ${n} people are listed.`)
    return result
  }

  // boxes in a vertical stack: the people are boxes and a position is a "place"; several stacks side by side are a different layout
  const boxes = /\bboxes\b/i.test(header)
  if (boxes && /\bstacks\b/i.test(text)) {
    result.errors.push('Boxes in several stacks side by side are not supported yet — only one stack, with the boxes kept one above the other.')
    return result
  }

  // a building with several flats on each floor
  const building = buildingFromText(text, n)
  if (building && 'error' in building) {
    result.errors.push(building.error)
    return result
  }


  // count words in the header must agree with the list
  const countWord = header.match(/\b(one|two|three|four|five|six|seven|eight|nine|ten|\d+)\s+(?:different\s+)?(?:persons?|people|friends|students|members|boys|girls|colleagues|employees|candidates|players|participants|children|kids|workers|teachers|managers|officers|employees|boxes)\b/i)
  if (countWord) {
    const said = NUM[countWord[1].toLowerCase()] ?? Number(countWord[1])
    if (said !== n && !(tworow && said * 2 === n)) result.warnings.push(`The text says ${said} people but ${n} names are listed — using the ${n} names.`)
  }
  const bday = birthdayGrid(sentences.slice(headerIdx, headerIdx + 3).join(' '), n)
  // fewer people than the seven days of a week: some day stays vacant
  const weekSlots = !bday && n >= 2 && n < 7 ? weekLabels(text) : null
  // fewer people than the floors of the building: some floor stays vacant
  const storeys = !bday && !weekSlots ? storeyCount(text) : null
  const floorSlots = storeys && storeys > n && storeys <= 16 && !buildingFromText(text, n) ? Array.from({ length: storeys }, (_, k) => `floor ${k + 1}`) : null
  const floorCount = building || bday ? null : header.match(/\b(one|two|three|four|five|six|seven|eight|nine|ten|\d+)\s+(?:different\s+)?(floors|storeys|seats|positions|months|days|weeks|years)\b/i)
  if (floorCount) {
    const said = NUM[floorCount[1].toLowerCase()] ?? Number(floorCount[1])
    if (said !== n) {
      result.errors.push(`${n} people for ${said} ${floorCount[2].toLowerCase()} is not supported yet — the number of people must equal the number of ${floorCount[2].toLowerCase()}.`)
      return result
    }
  }

  // a circular table: everyone faces the same way, so "right" is always the next seat along
  // a table with corners and sides: one person on every corner and on the middle of every side ("a pentagon shaped table")
  const SHAPES: Record<string, { corners: number; name: string }> = {
    triangular: { corners: 3, name: 'triangular' },
    triangle: { corners: 3, name: 'triangular' },
    square: { corners: 4, name: 'square' },
    pentagon: { corners: 5, name: 'pentagon-shaped' },
    pentagonal: { corners: 5, name: 'pentagon-shaped' },
    hexagon: { corners: 6, name: 'hexagonal' },
    hexagonal: { corners: 6, name: 'hexagonal' },
  }
  const shapeM = text.match(/\b(triangular|triangle|square|pentagonal|pentagon|hexagonal|hexagon)(?:[\s-]+shaped)?\s+table\b/i)
  const shape = shapeM ? SHAPES[shapeM[1].toLowerCase()] : null
  const square = !!shape
  const circle = /\b(?:circular|round)\s+table\b/i.test(text) || square
  if (/\brectangular\s+table\b/i.test(text)) {
    result.errors.push('Only circular tables and tables with equal sides (square, pentagon, hexagon) are supported so far, not rectangular ones.')
    return result
  }
  if (shape && n !== shape.corners * 2) {
    result.errors.push(`A ${shape.name} table is read as ${shape.corners} corners and ${shape.corners} side seats (${shape.corners * 2} people); ${n} people are listed.`)
    return result
  }
  // which way the people at the corners face (the people on the sides face the other way)
  const cornerFacing = text.match(/\bcorners?\b[^.]*?\bfac(?:e|es|ing)\s+(?:the\s+)?(inside|outside|centre|center|away)/i)
  const cornersIn = !!cornerFacing && /inside|centre|center/i.test(cornerFacing[1])
  let facing: 'in' | 'out' | undefined
  if (circle && !square) {
    const out = /\bfacing\s+(?:the\s+)?(?:outside|outwards?|away)\b|\bfacing\s+away\b/i.test(text)
    const inn = /\bfacing\s+(?:the\s+)?(?:inside|inwards?|centre|center)\b|\bfacing\s+towards\b/i.test(text)
    if (!MIXED_CIRCLE.test(text) && ((out && inn) || /\b(?:some|few|half|four|three|two|one)\s+of\s+them\s+(?:are\s+)?facing\b/i.test(text))) {
      result.errors.push('A table where some people face the centre and others face outside is not supported yet — everyone must face the same way.')
      return result
    }
    facing = out ? 'out' : 'in'
  }

  // named order (months, weekdays) from a range in the header: "from May to December"
  let order: OrderInfo | null = null
  if (bday) order = bday.slots === n ? { labels: bday.labels, unit: 'date', on: 'on' } : { unit: 'place', on: 'in' }
  else if (weekSlots || floorSlots) order = { unit: 'place', on: 'in' }
  const range = bday || weekSlots || floorSlots ? null : (orderFromRange(header, n) ?? orderFromRange(text, n) ?? orderFromWeek(text, n))
  if (range && 'error' in range) {
    result.errors.push(range.error)
    return result
  }
  if (!bday && !weekSlots && !floorSlots) order = range

  // axis and numbering direction
  const lower = text.toLowerCase()
  const floorScore = (lower.match(/floor|storey|building|above|below|topmost|lowest/g) ?? []).length
  const rowScore = (lower.match(/\brow\b|\bline\b|\bleft\b|\bright\b|\bseat|\bqueue\b|\bbench\b/g) ?? []).length
  // some people face north and some south: left / right then depend on who faces which way
  const mixedLine = !circle && !tworow ? text.match(/\bsome\b[^.]*?\bfacing\s+(north|south|east|west)\b[^.]*?\bsome\b[^.]*?\bfacing\s+(north|south|east|west)\b/i) : null
  if (mixedLine && !(new Set([mixedLine[1].toLowerCase(), mixedLine[2].toLowerCase()]).size === 2 && /north/i.test(mixedLine[0]) && /south/i.test(mixedLine[0]))) {
    result.errors.push('Only people facing north or south are supported (not east or west).')
    return result
  }
  // a round / square table where some people face the centre and some face away: left and right follow each person's own facing
  const mixedCircle = circle && !tworow && MIXED_CIRCLE.test(text)
  let axisGuess: Axis = rowScore > floorScore || mixedLine ? 'row' : 'floor'
  const topDownText = /(?:topmost|top)\s+floor[^.]*?\bnumbered\s*(?:as\s*)?1\b/i.test(text) ||/numbered\s+(?:from|starting from|beginning from)\s+(?:the\s+)?top/i.test(text)

  // extra categories
  let numbered = null as { noun: string } | null // set while reading the category sentences
  let yearValues = null as number[] | null // birth years when the positions are years
  const cats: Category[] = []
  const used = new Set<number>([headerIdx])
  const splitAlt = new Map<number, number>() // a category split by rows: the first row's category → the second row's
  let manyIdx: number | undefined // a category with fewer values than people (activities, …): several people share a value
  const manyRules: CountRule[] = []
  const padClue = new Map<number, Atom[]>() // sentence index → the atoms of a sentence that only says who has no value of a category
  // "Seven persons A, B … live in different cities among Agra, Bhopal, …": the people and the first category share one sentence
  const headCat = tworow ? null : parseCategorySentence(sentences[headerIdx])
  const headYears = headCat && headCat.values.length === n ? yearOrder(headCat) : null
  if (headYears) {
    order = { labels: headYears.labels, unit: 'year', on: 'in' }
    yearValues = headYears.values
  } else if (headCat && headCat.values.length === n && new Set(headCat.values.map((v) => v.toLowerCase())).size === n) {
    const headOrder = orderFromList(headCat.values) // "born in four different months viz. August, January, May and March": the months are the positions
    if (headOrder) {
      if (!order) order = headOrder
    } else cats.push({ name: headCat.name, values: headCat.values })
  } else if (headCat && headCat.values.length < n && headCat.values.length >= 2 && new Set(headCat.values.map((v) => v.toLowerCase())).size === headCat.values.length) {
    // "Ten persons … play three different sports among Badminton, Hockey and Cricket": fewer values than people, so people share them
    const stated = sentences[headerIdx].match(/\b(one|two|three|four|five|six|seven|eight|nine|ten|\d+)\s+(?:different|distinct)\b/i)
    if (stated && (NUM[stated[1].toLowerCase()] ?? Number(stated[1])) === headCat.values.length && !mixedLine && !mixedCircle && !bday && !weekSlots && !floorSlots && !order && !orderFromList(headCat.values) && !yearOrder(headCat)) {
      manyIdx = cats.length
      cats.push({ name: headCat.name, values: headCat.values })
      headCat.values.forEach((_, v) => manyRules.push({ value: v, min: 1 }))
      result.warnings.push(`There are only ${headCat.values.length} different ${headCat.name}s for ${n} people, so several people share the same ${headCat.name} (each of the ${headCat.values.length} is played / chosen by at least one).`)
    }
  }
  sentences.forEach((s, k) => {
    if (k === headerIdx || isBoilerplate(s) || isQuestion(s)) return
    const cs = parseCategorySentence(s)
    if (!cs) {
      const rr = parseRankRange(s, n)
      if (rr) {
        used.add(k)
        if ('error' in rr) result.errors.push(rr.error)
        else cats.push(rr)
      }
      return
    }
    used.add(k)
    // "Events, whose name starts with consonant, are held in different states among …": only those people have a value; the others get a "nobody" value
    const only = s.match(/\bwhose\s+names?\s+(?:starts?|begins?)\s+with\s+(?:an?\s+)?(consonant|vowel)\b/i)
    let padFrom: number | undefined
    if (only && cs.values.length < n) {
      const isVowel = (nm: string) => /^[aeiou]/i.test(nm)
      const has = people.map((nm, i) => (only[1].toLowerCase() === 'vowel' ? isVowel(nm) : !isVowel(nm) && /^[a-z]/i.test(nm)) ? i : -1).filter((i) => i >= 0)
      if (has.length === cs.values.length) {
        padFrom = cs.values.length
        const real = cs.values
        const lack = people.map((_, i) => i).filter((i) => !has.includes(i))
        // the "nobody" values read the same, so they are told apart by invisible spaces
        cs.values = [...real, ...Array.from({ length: n - real.length }, (_, d) => '(none)' + '\u200b'.repeat(d))]
        const ci = cats.length
        padClue.set(k, lack.flatMap((i) => real.map((_, v) => ({ t: 'link', x: { k: 'p', i }, y: { k: 'v', c: ci, i: v }, neg: true }) as Atom)))
        used.delete(k)
        result.warnings.push(`Only ${has.length} of the ${n} ${only[1].toLowerCase() === 'vowel' ? 'events whose name starts with a vowel' : 'events whose name starts with a consonant'} have a ${cs.name}; the other ${lack.length} (${lack.map((i) => people[i]).join(', ')}) have none.`)
      }
    }
    // two facing rows, one value of the category in each row ("four cities, two friends in each; no two in the same row are in the same city"):
    // the values are split into one category per row (the people of the other row get an interchangeable "(none)"), so every value is one person
    if (tworow && cs.values.length === n / 2 && rowPeople[0].length === n / 2 && rowPeople[1].length === n / 2 && new Set(cs.values.map((v) => v.toLowerCase())).size === cs.values.length) {
      const real = cs.values
      const half = n / 2
      const ca = cats.length
      const mk = (row: number): Category => ({
        name: `${cs.name} (row ${row + 1})`,
        values: [...real, ...Array.from({ length: half }, (_, d) => '(none)' + '​'.repeat(d))],
        aliases: [...real.map((v) => (row === 0 ? [v, `${v} in row 1`, `${v} of row 1`, `${v} in the first row`] : [`${v} in row 2`, `${v} of row 2`, `${v} in the second row`])), ...Array.from({ length: half }, () => [] as string[])],
        padFrom: half,
      })
      cats.push(mk(0), mk(1))
      splitAlt.set(ca, ca + 1)
      const atoms: Atom[] = []
      rowPeople[1].forEach((nm) => real.forEach((_, v) => atoms.push({ t: 'link', x: { k: 'p', i: people.indexOf(nm) }, y: { k: 'v', c: ca, i: v }, neg: true })))
      rowPeople[0].forEach((nm) => real.forEach((_, v) => atoms.push({ t: 'link', x: { k: 'p', i: people.indexOf(nm) }, y: { k: 'v', c: ca + 1, i: v }, neg: true })))
      const same = sentences.findIndex((x) => /^no two (?:persons?|people|friends)\b[^.]*\bsame\b[^.]*\bsame row\b/i.test(x))
      const at = same >= 0 ? same : k
      padClue.set(at, atoms)
      result.warnings.push(`Each row has every ${cs.name} once (${half} values, ${half} people in a row), so the ${cs.name} is read as one ${cs.name} per row.`)
      return
    }
    if (cs.values.length !== n) {
      // "They also like three different activities i.e. Cooking, Dancing and Painting": fewer values than people — several people share one
      const stated = s.match(/\b(one|two|three|four|five|six|seven|eight|nine|ten|\d+)\s+(?:different|distinct)\b/i)
      if (stated && (NUM[stated[1].toLowerCase()] ?? Number(stated[1])) === cs.values.length && cs.values.length >= 2 && cs.values.length < n && manyIdx === undefined && !mixedLine && !mixedCircle && new Set(cs.values.map((v) => v.toLowerCase())).size === cs.values.length) {
        manyIdx = cats.length
        cats.push({ name: cs.name, values: cs.values })
        cs.values.forEach((_, v) => manyRules.push({ value: v, min: 1 })) // each of the different ones is liked by somebody
        result.warnings.push(`There are only ${cs.values.length} different values for the ${cs.name} but ${n} people, so several people share the same ${cs.name} (each of the ${cs.values.length} is liked by at least one).`)
        return
      }
      result.errors.push(`"${cs.name}" lists ${cs.values.length} values but there are ${n} people — they must match.`)
      return
    }
    if (new Set(cs.values.map((v) => v.toLowerCase())).size !== n) {
      result.errors.push(`The ${cs.name} values must all be different.`)
      return
    }
    const nm = !order && !numbered ? numberedFromList(cs.values, n, cs.name) : null
    if (nm) {
      numbered = nm // "eight different classes i.e. class 1 … class 8": the positions, numbered from the lowest
      axisGuess = 'floor'
      return
    }
    const yrs = !order ? yearOrder(cs) : null
    if (yrs) {
      order = { labels: yrs.labels, unit: 'year', on: 'in' }
      yearValues = yrs.values
      return
    }
    const asOrder = !order ? orderFromList(cs.values) : null
    if (asOrder) {
      order = asOrder // "different month - January, February, ..." names the positions, it is not an attribute
      return
    }
    cats.push({ name: cs.name, values: cs.values, ...(padFrom !== undefined ? { padFrom } : {}) })
  })
  // "Each of them like one fruit." with the fruits never listed: they are the values the clues mention
  const own = sentences.findIndex((x, k) => !used.has(k) && /^each of them (?:likes?|has|have|owns?|plays?|drinks?|eats?|prefers?)\s+(?:one|a|an)\s+[a-z]+\s*\.?$/i.test(x))
  if (own >= 0) {
    const name = (sentences[own].match(/\s([a-z]+)\s*\.?$/i) as RegExpMatchArray)[1].toLowerCase()
    const vals = inferValues(sentences, people)
    if (vals.length === n) {
      cats.push({ name, values: vals })
      used.add(own)
      result.warnings.push(`The ${name}s are not listed, so I took them from the clues: ${vals.join(', ')}.`)
    } else result.warnings.push(`I found ${vals.length} ${name}s in the clues (${vals.join(', ')}) but there are ${n} people, so the ${name} clues cannot be read.`)
  }
  let dirCat: number | undefined
  if (mixedCircle && !mixedLine && !result.errors.length) {
    cats.push({
      name: 'direction',
      values: ['centre', 'outside'],
      aliases: [
        ['inside the centre', 'inside the center', 'towards the centre', 'toward the centre', 'towards the center', 'toward the center', 'inside', 'the centre', 'the center'],
        ['away from the centre', 'away from the center', 'outside the centre', 'outside the center', 'outside', 'away'],
      ],
    })
    dirCat = cats.length - 1
    result.warnings.push('Some people face the centre and some face away from it: "left" and "right" are taken as seen by the person the clue is about (facing the centre, the right is the next seat anticlockwise; facing away it is the other way).')
  }
  if (mixedLine && !result.errors.length) {
    cats.push({ name: 'direction', values: ['north', 'south'] })
    dirCat = cats.length - 1
    result.warnings.push('Some people face north and some south: "left" and "right" are taken as seen by the person the clue is about (the one named after "of"), and seats are counted from the west end.')
  }
  if (result.errors.length) return result
  // no seating, floors or order anywhere ("live in different cities … like different bikes"): the first attribute stands in for the positions
  const arranged = /\b(?:floors?|storeys?|rows?|line|queue|seats?|table|left|right|above|below|before|after|north|south|east|west|corners?|stacks?|bench|topmost|top|bottom|lowest|highest|adjacent|between|opposite|neighbou?rs?|born|months?|days?|weeks?|ranks?)\b/i.test(text)
  let unordered = false
  if (manyIdx !== undefined && dirCat === undefined) dirCat = manyIdx
  if (!arranged && cats.length >= 2 && !order && !circle && !tworow && !building && !bday && (dirCat === undefined || dirCat === manyIdx)) {
    const at = cats.findIndex((_c, i) => i !== manyIdx)
    const first = cats.splice(at, 1)[0] as Category
    if (dirCat !== undefined && at < dirCat) dirCat--
    order = { labels: first.values, unit: first.name, on: 'in' }
    unordered = true
    result.warnings.push(`There is no seating or order in this puzzle, so I matched the people with the ${first.name.replace(/y$/, 'ie')}s and the other attributes.`)
  }
  // the only attribute is one that people share ("ten persons play three different sports"): nothing is arranged, so each person is
  // simply their own entry in the list and only the shared value is to be found
  let pinned = false
  if (!arranged && manyIdx !== undefined && cats.length === 1 && dirCat === manyIdx && !order && !circle && !tworow && !building && !bday && !weekSlots && !floorSlots) {
    order = { labels: [...people], unit: 'person', on: 'in' }
    unordered = true
    pinned = true
  }
  // "different months" with no names given: ordered positions that are only numbered
  if (!order) {
    const kw = header.match(/\b(?:different|distinct|separate)\s+(months|days|weeks|years)\b/i)
    if (kw) {
      order = { unit: singular(kw[1]), on: kw[1].toLowerCase() === 'days' ? 'on' : 'in' }
      result.warnings.push(`I could not tell which ${kw[1].toLowerCase()} (for example "from May to December"), so they are numbered 1 to ${n}; clues that name one will not be understood.`)
    }
  }
  // more dates than people: every person has one date, in date order, and some dates stay vacant
  let slotCat: number | undefined
  if (weekSlots && !result.errors.length) {
    cats.push({ name: 'day', values: weekSlots })
    slotCat = cats.length - 1
    result.warnings.push(`There are 7 days for ${n} people, so ${7 - n} day${7 - n === 1 ? '' : 's'} in the week stay${7 - n === 1 ? 's' : ''} vacant. The people are taken in the order of their days: "after", "before" and "between" persons count people, while "days after" and "days between" count days (the vacant one too).`)
  }
  if (floorSlots && !result.errors.length) {
    cats.push({ name: 'floor', values: floorSlots })
    slotCat = cats.length - 1
    result.warnings.push(`The building has ${floorSlots.length} floors for ${n} people, so ${floorSlots.length - n} floor${floorSlots.length - n === 1 ? ' stays' : 's stay'} vacant. The people are taken in the order of their floors: "persons between" counts people, while "floors above / below / between" and "immediately above / below" count floors (the empty one too).`)
  }
  if (bday && bday.slots > n && !result.errors.length) {
    cats.push({ name: 'date', values: bday.labels })
    slotCat = cats.length - 1
    result.warnings.push(`There are ${bday.slots} dates for ${n} people, so ${bday.slots - n} date${bday.slots - n === 1 ? ' stays' : 's stay'} vacant. The people are taken in date order: "after", "immediately after" and "between" count people, not empty dates.`)
  }
  // a row whose people all face south: their left is the east, so left / right are swapped relative to the picture
  const mirror = axisGuess === 'row' && !circle && !tworow && !building && !order && dirCat === undefined && slotCat === undefined && !unordered && /\b(?:all|everyone|everybody|each|every)\b[^.]*?\bfac(?:e|es|ing)\s+(?:towards?\s+)?(?:the\s+)?south\b/i.test(text)
  const axis: Axis = building ? 'grid' : circle ? 'circle' : tworow ? 'tworow' : order ? 'order' : axisGuess
  const rowLen = axis === 'tworow' ? n / 2 : undefined
  const topDown = axis === 'floor' && topDownText
  axisGuess = axis
  const allValues = cats.flatMap((c) => c.values.map((v) => v.toLowerCase()))
  if (!splitAlt.size && new Set(allValues).size !== allValues.length) result.warnings.push('Some values appear in more than one category, which can confuse clue reading.')
  for (const v of allValues) if (people.some((p) => p.toLowerCase() === v)) result.warnings.push(`"${v}" is both a person and a value.`)

  const lex = buildLexicon(people, slotCat !== undefined ? cats.slice(0, -1) : cats, axis, topDown, pinned ? undefined : order?.labels, building ? { cols: building.cols, flats: building.flats } : undefined, rowLen)
  lex.dirCat = dirCat
  lex.facing = circle && !mixedCircle ? facing : undefined
  lex.splitAlt = splitAlt.size ? splitAlt : undefined
  const baseYear = text.match(/\bbase year\b[^.]*?\b(\d{4})\b/i)
  const calValues = yearValues ?? (bday || unordered ? null : calendarValues(order))
  lex.values = calValues ?? undefined
  lex.calendarUnit = yearValues ? 'year' : calValues && order ? order.unit : undefined
  lex.baseYear = baseYear ? Number(baseYear[1]) : undefined
  lex.daySlots = weekSlots ? { labels: weekSlots } : undefined
  lex.floorSlots = floorSlots ? { labels: floorSlots } : undefined
  lex.mirror = mirror
  lex.square = square
  lex.cornersIn = cornersIn
  if (bday) {
    lex.birth = { months: bday.months, dates: bday.dates, slotMode: slotCat !== undefined }
    lex.labels = undefined
    lex.posRe = null
  }
  const clues: Clue[] = []
  const countRules: CountRule[] = [...manyRules]
  sentences.forEach((s, k) => {
    const listed = rowSentence.get(k)
    if (listed !== undefined && rowLen) {
      // "In Row 1 - A, B, C …": each person listed sits somewhere in that row
      const cells = Array.from({ length: rowLen }, (_, i) => listed * rowLen + i)
      clues.push({ id: clues.length + 1, text: s, atoms: rowPeople[listed].map((name) => ({ t: 'set', x: { k: 'p', i: people.indexOf(name) }, fs: cells }) as Atom) })
      return
    }
    if (axis === 'tworow' && ROW_INTRO.test(s)) return
    const pad = padClue.get(k)
    if (pad) {
      clues.push({ id: clues.length + 1, text: s, atoms: pad })
      return
    }
    if (used.has(k) || isBoilerplate(s)) return
    if (isQuestion(s)) {
      result.questions.push(s)
      return
    }
    if (/^\(?[a-e]\)\s/i.test(s)) return // answer options
    if (isFiller(s) || (building && isGridFiller(s))) return
    // "Not more than four persons are facing inside the centre", "Only two people like painting", "Cooking is liked by the maximum number of persons": limits on how many people share a value
    if (lex.dirCat !== undefined) {
      const cat = cats[lex.dirCat]
      const valueIn = (text: string): number => {
        const t = text.toLowerCase().replace(/[.,]+$/, '').trim()
        return cat.aliases ? cat.aliases.findIndex((al) => al.some((x) => t.includes(x))) : cat.values.findIndex((v) => t.includes(v.toLowerCase()))
      }
      const fc = s.match(/^(not more than|no more than|at most|at least|not less than|exactly|only)\s+(\w+)\s+(?:persons?|people)\s+(?:are\s+)?(?:facing|faces?|likes?|prefers?|chooses?|plays?|has|have)\s+(.+)$/i)
      if (fc) {
        const k = NUM[fc[2].toLowerCase()] ?? Number(fc[2])
        const idxDir = valueIn(fc[3])
        if (Number.isFinite(k) && idxDir >= 0) {
          const q = fc[1].toLowerCase()
          const bound = /^(?:at least|not less than)$/.test(q) ? { min: k } : /^(?:exactly|only)$/.test(q) ? { min: k, max: k } : { max: k }
          countRules.push({ value: idxDir, ...bound })
          clues.push({ id: clues.length + 1, text: s, atoms: [] }) // applied by the engine itself (no atom)
          return
        }
      }
      // "At least two and at most five persons play the same sports": every value has between two and five people
      const both = s.match(/^(?:at least|not less than)\s+(\w+)\s+and\s+(?:at most|not more than)\s+(\w+)\s+(?:persons?|people)\s+(?:play|plays|like|likes|prefer|prefers|choose|chooses|have|has)\s+(?:the\s+)?same\s+[a-z]+\.?$/i) ?? s.match(/^(?:at most|not more than)\s+(\w+)\s+and\s+(?:at least|not less than)\s+(\w+)\s+(?:persons?|people)\s+(?:play|plays|like|likes|prefer|prefers|choose|chooses|have|has)\s+(?:the\s+)?same\s+[a-z]+\.?$/i)
      if (both) {
        const [lo, hi] = /^at most|^not more/i.test(s) ? [both[2], both[1]] : [both[1], both[2]]
        const min = NUM[lo.toLowerCase()] ?? Number(lo)
        const max = NUM[hi.toLowerCase()] ?? Number(hi)
        if (Number.isFinite(min) && Number.isFinite(max)) {
          cat.values.forEach((_, v) => countRules.push({ value: v, min, max }))
          clues.push({ id: clues.length + 1, text: s, atoms: [] })
          return
        }
      }
      // "R plays Hockey with two other persons": R has it, and exactly three people in all
      const withOthers = s.match(/^(.+?)\s+(?:play|plays|like|likes|prefer|prefers|choose|chooses|has|have)\s+(.+?)\s+(?:along\s+)?with\s+(\w+)\s+other\s+(?:persons?|people)\.?$/i)
      if (withOthers) {
        const idxDir = valueIn(withOthers[2])
        const others = NUM[withOthers[3].toLowerCase()] ?? Number(withOthers[3])
        const atoms = idxDir >= 0 && Number.isFinite(others) ? parseClueText(`${withOthers[1]} plays ${withOthers[2]}.`, lex) : null
        if (atoms && atoms.length) {
          countRules.push({ value: idxDir, min: others + 1, max: others + 1 })
          clues.push({ id: clues.length + 1, text: s, atoms })
          return
        }
      }
      const most = s.match(/^(.+?)\s+(?:is|are)\s+(?:liked|preferred|chosen|played|done)\s+by\s+the\s+(?:maximum|highest|largest|most)\s+number\s+of\s+(?:persons?|people)\.?$/i)
      if (most) {
        const idxDir = valueIn(most[1])
        if (idxDir >= 0) {
          countRules.push({ value: idxDir, most: true })
          clues.push({ id: clues.length + 1, text: s, atoms: [] })
          return
        }
      }
    }
    const atoms = parseClueText(s, lex)
    if (atoms && atoms.length) clues.push({ id: clues.length + 1, text: s, atoms })
    else result.unparsed.push(s)
  })
  if (clues.length === 0) {
    result.errors.push('I could not read any clues from the text.')
    return result
  }
  const verbWord = header.match(/\b(?:were|are)\s+(?:getting\s+)?(born|seated|arranged|placed|ranked|appointed|promoted|admitted|selected|posted|scheduled|joined|divorced|married|engaged|interviewed|vaccinated|examined|tested|released|launched)\b/i)
  const lifeVerb = header.match(/\b(live|stay|work|study|reside)s?\b/i)
  const unorderedVerb = lifeVerb ? (lifeVerb[1].toLowerCase() === 'study' ? 'studies' : `${lifeVerb[1].toLowerCase()}s`) : undefined
  const extra = order ? { labels: order.labels, unit: order.unit, on: order.on, verb: slotCat !== undefined ? undefined : verbWord ? `was ${verbWord[1].toLowerCase()}` : bday ? 'was born' : unordered ? unorderedVerb : undefined, ...(bday ? { cols: bday.dates.length } : {}), ...(unordered ? { unordered: true } : {}), ...(pinned ? { pinned: true } : {}), ...(weekSlots ? { slotUnit: 'day' } : floorSlots ? { slotUnit: 'floor' } : {}) } : {}
  const stack = boxes && axis === 'floor' ? { noun: 'box', place: 'place' } : boxes ? { noun: 'box' } : {}
  result.summary = { people, axis, topDown, cats, labels: order?.labels, unit: order?.unit, facing, cols: building?.cols, flats: building?.flats, rowLen, hierarchy: numbered ? { unit: numbered.noun, up: /\bsenior\b/i.test(text) ? 'senior to' : `in a higher ${numbered.noun} than`, down: /\bjunior\b/i.test(text) ? 'junior to' : `in a lower ${numbered.noun} than` } : undefined, mirror: mirror || undefined, unordered: unordered || undefined, pinned: pinned || undefined, dates: slotCat !== undefined ? (bday ? bday.labels : weekSlots ?? floorSlots ?? undefined) : undefined, slotUnit: weekSlots ? 'day' : floorSlots ? 'floor' : bday ? 'date' : undefined, mixed: dirCat !== undefined || undefined, square: square || undefined, shape: shape?.name, cornersIn: square ? cornersIn : undefined, ...stack }
  result.puzzle = { n, axis, topDown, people, cats, clues, ...extra, ...(dirCat !== undefined ? { dirCat } : {}), ...(countRules.length ? { countRules } : {}), ...(mirror ? { mirror: true } : {}), ...(calValues ? { values: calValues, ...(yearValues && baseYear ? { baseYear: Number(baseYear[1]) } : {}) } : {}), ...(numbered ? { hierarchy: { unit: numbered.noun, up: /\bsenior\b/i.test(text) ? 'senior to' : `in a higher ${numbered.noun} than`, down: /\bjunior\b/i.test(text) ? 'junior to' : `in a lower ${numbered.noun} than` } } : {}), ...(slotCat !== undefined ? { slotCat } : {}), ...(circle ? { facing } : {}), ...(square ? { square: true, shape: shape?.name, cornersIn } : {}), ...(building ? { cols: building.cols, flats: building.flats } : {}), ...(rowLen ? { rowLen } : {}), ...stack }
  return result
}

const BIG_NUM: Record<string, number> = { ...NUM, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20 }

/**
 * Tables / rows of unknown size where only some people are named:
 *   "A certain number of persons are seating a circular table facing the centre … At least fifteen persons are sitting around the table"
 *   "Certain number of persons are sitting in the straight row facing north … not more than two known persons sit on the adjacent seats"
 * Each size from the stated minimum (or the number of named people) up is tried; the people the text does not name are interchangeable
 * "unnamed" seats, and the sizes the clues allow are reported.
 */
function parseOpenSize(raw: string): ParseResult | null {
  const text = normalizeText(raw).trim()
  const sentences = splitSentences(text)
  const minRe = /\b(?:at least|not less than|minimum of|no fewer than)\s+(\d+|[a-z]+)\s+(?:persons?|people)\b/i
  const certainRe = /^(?:an? )?(?:certain|unknown|some) number of (?:persons?|people)\b/i
  const kMin = sentences.findIndex((x) => minRe.test(x) && /\b(?:circular|round|row|line)\b/i.test(x))
  const kCertain = sentences.findIndex((x) => certainRe.test(x))
  if (kMin < 0 && kCertain < 0) return null
  const circle = /\b(?:circular|round)\b/i.test(kMin >= 0 ? sentences[kMin] : sentences[kCertain])
  const lineLike = /\b(?:row|line|queue)\b/i.test(sentences[kCertain >= 0 ? kCertain : kMin])
  if (!circle && !lineLike) return null
  let min = 0
  if (kMin >= 0) {
    const mm = sentences[kMin].match(minRe) as RegExpMatchArray
    min = BIG_NUM[mm[1].toLowerCase()] ?? Number(mm[1])
    if (!Number.isFinite(min) || min < 3) return null
  }
  // "not more than two known persons sit on the adjacent seats"
  const runRe = /\bnot more than (\w+) (?:known|named)?\s*(?:persons?|people) (?:sit|sits|are sitting|are seated) (?:on|in) (?:the )?(?:adjacent|neighbou?ring) (?:seats|places)\b/i
  let maxRun: number | undefined
  const kRun = sentences.findIndex((x) => runRe.test(x))
  if (kRun >= 0) {
    const w = (sentences[kRun].match(runRe) as RegExpMatchArray)[1].toLowerCase()
    maxRun = BIG_NUM[w] ?? Number(w)
    if (!Number.isFinite(maxRun)) maxRun = undefined
  }
  const isSetup = (_x: string, i: number) => i === kMin || i === kCertain
  const setup = sentences.filter(isSetup).join(' ')
  const clues = sentences.filter((x, i) => !isSetup(x, i) && i !== kRun)
  const named = new Set<string>()
  for (const x of clues) {
    if (runRe.test(x) || /^the distance between\b/i.test(x)) continue
    for (const l of x.matchAll(/(?<![A-Za-z0-9'])([A-Z])(?![A-Za-z0-9'])/g)) named.add(l[1])
  }
  if (named.size < 3) return null
  const names = [...named].sort()
  const south = /\b(?:south|southward)\b/i.test(setup)
  const facing = circle ? (/\b(?:outside|outward|away)\b/i.test(setup) ? 'facing outside' : 'facing the centre') : ''
  const where = circle ? `around a circular table ${facing}` : 'in a row'
  const tryN = (n: number): { r: ParseResult; ok: boolean } => {
    const fill = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').filter((l) => !named.has(l)).slice(0, n - names.length)
    const header = `${n} persons - ${[...names, ...fill].join(', ')} - are sitting ${where}.${!circle && south ? ' All of them are facing south.' : ''}`
    const r = parsePuzzleFixed(`${header}\n${clues.join(' ')}`)
    if (!r.puzzle) return { r, ok: false }
    r.puzzle.anon = names.length
    if (maxRun !== undefined) {
      r.puzzle.maxNamedRun = maxRun
      r.puzzle.clues.push({ id: r.puzzle.clues.length + 1, text: sentences[kRun], atoms: [] }) // applied by the engine itself (no atom): at most this many named people side by side
    }
    r.puzzle.people = r.puzzle.people.map((p, i) => (i < names.length ? p : `?${i - names.length + 1}`))
    if (r.summary) r.summary.people = r.puzzle.people
    const e = enumerate(r.puzzle, 1)
    return { r, ok: e.sols.length > 0 }
  }
  const lo = Math.max(min, names.length)
  const feasible: number[] = []
  let first: { r: ParseResult; ok: boolean } | null = null
  for (let n = lo; n <= MAX_N; n++) {
    const t = tryN(n)
    if (!first) first = t
    if (!t.r.puzzle) return t.r // the clues themselves could not be read
    if (t.ok) feasible.push(n)
  }
  if (!first) return null
  const sizeText = min ? `at least ${min}` : `at least the ${names.length} named`
  if (feasible.length === 0) {
    first.r.warnings.push(`The text does not say how many persons there are (${sizeText}), so sizes ${lo} to ${MAX_N} were tried; none of them fits every clue.`)
    return first.r
  }
  const chosen = tryN(feasible[0])
  const unnamed = feasible[0] - names.length
  const what = circle ? 'sit at the table' : 'sit in the row'
  chosen.r.warnings.push(
    feasible.length === 1 && feasible[0] < MAX_N
      ? `The text does not say how many persons ${what} (${sizeText}). Only ${feasible[0]} persons fit every clue, so there are ${feasible[0]}: the ${names.length} named people and ${unnamed} unnamed ones (shown as ?1, ?2 …).`
      : `The text does not say how many persons ${what} (${sizeText}); sizes ${feasible.join(', ')} fit the clues. Showing ${feasible[0]} persons: the ${names.length} named people and ${unnamed} unnamed ones (shown as ?1, ?2 …).`,
  )
  return chosen.r
}

export function parsePuzzle(raw: string): ParseResult {
  return parseOpenSize(raw) ?? parsePuzzleFixed(raw)
}
