import type { MCQQuestion } from './generators'
import { BANK } from './letterPairs'
import { createRng, randomSeed, type Rng } from './mocks/rng'
import type { WordExplain, WordFrame } from './wordExplain'

/**
 * Word Rearrangement (SBI / IBPS Prelims style):
 *
 *   "In the word 'BENEVOLENT', if the first letter is interchanged with the last letter, the second letter with the second last letter
 *    and so on, then how many consonants will be immediately preceded by another consonant?"
 *
 * A word is rearranged by a stated rule (written backwards, neighbours swapped, halves exchanged, sorted, rotated — hard questions
 * chain two), and the question is about the NEW word: letters counted by what stands next to them, the letter at a place, or the
 * letters that did not move. Rules fixed by this game so that every question has exactly one answer:
 *  - A, E, I, O and U are the vowels; every other letter is a consonant (words containing Y are not used);
 *  - "immediately preceded by" is the letter just to the left, "immediately followed by" the letter just to the right; a letter at an
 *    end has no neighbour on that side and so cannot count for it;
 *  - "remain at the same position" compares the new word with the original, place by place.
 * Every answer is computed from the word, never typed in; `scripts/verify-word-rearrange.ts` recomputes each one another way.
 */

export type WordDifficulty = 'easy' | 'medium' | 'hard' | 'mixed'
export type WordQType = 'mixed' | 'adj' | 'nth' | 'same'
type Level = 'easy' | 'medium' | 'hard'

export type Transform = { t: 'reverse' } | { t: 'pairs' } | { t: 'halves' } | { t: 'sort'; dir: 'ascending' | 'descending' } | { t: 'rotate'; k: number }
export type Cls = 'vowel' | 'consonant'
export type Ask =
  | { t: 'adj'; target: Cls; dir: 'preceded' | 'followed' | 'both'; other: Cls; other2?: Cls }
  | { t: 'nth'; from: 'left' | 'right'; n: number }
  | { t: 'same' }

export interface WordSpec {
  word: string
  transforms: Transform[]
  ask: Ask
}

// ---------- the engine ----------

export const classOf = (c: string): Cls => ('AEIOU'.includes(c) ? 'vowel' : 'consonant')

/** The new order of the letters (given as places in the original word) after one rearrangement. */
export function permute(ids: number[], letters: string[], tr: Transform): number[] {
  const n = ids.length
  switch (tr.t) {
    case 'reverse':
      return ids.slice().reverse()
    case 'pairs': {
      const out = ids.slice()
      for (let i = 0; i + 1 < n; i += 2) [out[i], out[i + 1]] = [out[i + 1], out[i]]
      return out
    }
    case 'halves': {
      const h = Math.floor(n / 2)
      return [...ids.slice(n - h), ...(n % 2 ? [ids[h]] : []), ...ids.slice(0, h)]
    }
    case 'sort':
      return ids.slice().sort((a, b) => (tr.dir === 'ascending' ? (letters[a] < letters[b] ? -1 : letters[a] > letters[b] ? 1 : 0) : letters[a] < letters[b] ? 1 : letters[a] > letters[b] ? -1 : 0) || a - b)
    case 'rotate':
      return [...ids.slice(n - tr.k), ...ids.slice(0, n - tr.k)]
  }
}

export function rearranged(word: string, transforms: Transform[]): { order: number[]; text: string } {
  const letters = word.split('')
  const order = transforms.reduce((ids, tr) => permute(ids, letters, tr), letters.map((_, i) => i))
  return { order, text: order.map((i) => letters[i]).join('') }
}

/** how many letters of the new word satisfy the neighbour question */
export function adjCount(text: string, a: Extract<Ask, { t: 'adj' }>): number {
  let c = 0
  for (let i = 0; i < text.length; i++) {
    if (classOf(text[i]) !== a.target) continue
    const before = i > 0 ? classOf(text[i - 1]) : null
    const after = i + 1 < text.length ? classOf(text[i + 1]) : null
    if (a.dir === 'preceded' ? before === a.other : a.dir === 'followed' ? after === a.other : before === a.other && after === a.other2) c++
  }
  return c
}

// ---------- wording ----------

function ordinal(n: number): string {
  const m100 = n % 100
  if (m100 >= 11 && m100 <= 13) return `${n}th`
  return `${n}${({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'th'}`
}

const transformText = (tr: Transform, n: number): string => {
  switch (tr.t) {
    case 'reverse':
      return 'the first letter is interchanged with the last letter, the second letter is interchanged with the second last letter and so on'
    case 'pairs':
      return `the first and second letters are interchanged, the third and fourth letters are interchanged and so on${n % 2 ? ', while the last letter stays where it is' : ''}`
    case 'halves': {
      const h = Math.floor(n / 2)
      return `the first ${h} letters and the last ${h} letters are interchanged as two blocks${n % 2 ? ', the middle letter staying where it is' : ''}`
    }
    case 'sort':
      return tr.dir === 'ascending' ? 'the letters are arranged in alphabetical order (A to Z) within the word' : 'the letters are arranged in reverse alphabetical order (Z to A) within the word'
    case 'rotate':
      return `the last ${tr.k} letters are moved to the front, keeping their order`
  }
}

const aOrAnother = (c: Cls, target: Cls) => (c === target ? `another ${c}` : `a ${c}`)

const askText = (a: Ask): string => {
  if (a.t === 'same') return 'how many letters will remain at the same position as in the original word'
  if (a.t === 'nth') return `which letter will be ${ordinal(a.n)} from the ${a.from} end of the new word`
  if (a.dir === 'both') return `how many ${a.target}s will be immediately preceded by ${aOrAnother(a.other, a.target)} and immediately followed by ${aOrAnother(a.other2 as Cls, a.target)}`
  return `how many ${a.target}s will be immediately ${a.dir} by ${aOrAnother(a.other, a.target)}`
}

export function stemOf(spec: WordSpec): string {
  const n = spec.word.length
  const how = spec.transforms.map((t) => transformText(t, n)).join(', and then ')
  return `In the word '${spec.word}', if ${how}, then ${askText(spec.ask)}?`
}

// ---------- the step-by-step explanation ----------

function buildExplain(spec: WordSpec, text: string, order: number[]): WordExplain {
  const letters = spec.word.split('')
  const n = letters.length
  const frames: WordFrame[] = []
  let cur = letters.map((_, i) => i)
  frames.push({ phase: 'rearrange', order: cur, caption: `The word is ${spec.word}. Its letters stand in places 1 to ${n}.` })
  spec.transforms.forEach((tr, ti) => {
    const pre = spec.transforms.length > 1 ? `Step ${ti + 1}: ` : ''
    if (tr.t === 'reverse' || tr.t === 'pairs') {
      const swaps: [number, number][] = []
      if (tr.t === 'reverse') for (let k = 0; k < Math.floor(n / 2); k++) swaps.push([k, n - 1 - k])
      else for (let k = 0; k + 1 < n; k += 2) swaps.push([k, k + 1])
      swaps.forEach(([a, b], k) => {
        const next = cur.slice()
        ;[next[a], next[b]] = [next[b], next[a]]
        const extra = k === swaps.length - 1 && n % 2 ? (tr.t === 'reverse' ? ' The middle letter stays where it is.' : ' The last letter stays where it is.') : ''
        frames.push({ phase: 'rearrange', order: next, hot: [cur[a], cur[b]], caption: `${pre}${ordinal(a + 1)} letter ↔ ${ordinal(b + 1)} letter: ${letters[cur[a]]} and ${letters[cur[b]]} trade places.${extra}` })
        cur = next
      })
    } else {
      const next = permute(cur, letters, tr)
      const moved = next.filter((id, i) => cur[i] !== id)
      const spell = (ids: number[]) => ids.map((i) => letters[i]).join('')
      const h = Math.floor(n / 2)
      const caption =
        tr.t === 'halves'
          ? `${pre}The first ${h} letters (${spell(cur.slice(0, h))}) and the last ${h} letters (${spell(cur.slice(n - h))}) trade places${n % 2 ? `; the middle letter, ${letters[cur[h]]}, stays` : ''}.`
          : tr.t === 'sort'
            ? `${pre}Arrange the letters ${tr.dir === 'ascending' ? 'A to Z' : 'Z to A'}: ${spell(next)}.`
            : `${pre}The last ${tr.k} letters (${spell(cur.slice(n - tr.k))}) move to the front: ${spell(next)}.`
      frames.push({ phase: 'rearrange', order: next, hot: moved, caption })
      cur = next
    }
  })

  const res = text.split('')
  const name = (c: Cls) => (c === 'vowel' ? 'vowel' : 'consonant')
  const a = spec.ask
  if (a.t === 'adj') {
    frames.push({ phase: 'answer', order, tags: true, caption: `The new word is ${text}. Mark every letter V (vowel: A, E, I, O, U) or C (consonant).` })
    const yes: number[] = []
    const no: number[] = []
    res.forEach((ch, p) => {
      if (classOf(ch) !== a.target) return
      const id = order[p]
      const before = p > 0 ? res[p - 1] : null
      const after = p + 1 < n ? res[p + 1] : null
      const okB = before !== null && classOf(before) === a.other
      const okA = after !== null && classOf(after) === (a.dir === 'both' ? a.other2 : a.other)
      const ok = a.dir === 'preceded' ? okB : a.dir === 'followed' ? okA : okB && okA
      ;(ok ? yes : no).push(id)
      const nb = a.dir === 'preceded' ? [p - 1] : a.dir === 'followed' ? [p + 1] : [p - 1, p + 1]
      const look = (q: number, side: string) => (q < 0 || q >= n ? `nothing ${side} it` : `${res[q]} (a ${name(classOf(res[q]))}) ${side} it`)
      const parts = a.dir === 'preceded' ? [look(p - 1, 'before')] : a.dir === 'followed' ? [look(p + 1, 'after')] : [look(p - 1, 'before'), look(p + 1, 'after')]
      frames.push({
        phase: 'answer',
        order,
        tags: true,
        hot: [id],
        ring: nb.filter((q) => q >= 0 && q < n).map((q) => order[q]),
        yes: [...yes],
        no: [...no],
        caption: `Place ${p + 1}: ${ch} is a ${name(a.target)}. ${parts.join(' and ').replace(/^./, (c) => c.toUpperCase())} → ${ok ? `counts (${yes.length} so far)` : 'does not count'}.`,
      })
    })
    frames.push({ phase: 'answer', order, tags: true, yes, no, caption: yes.length ? `${yes.length} ${a.target}${yes.length === 1 ? '' : 's'} counted: the answer is ${yes.length}.` : `No ${a.target} fits, so the answer is 0.` })
  } else if (a.t === 'nth') {
    frames.push({ phase: 'answer', order, caption: `The new word is ${text}.` })
    const p = a.from === 'left' ? a.n - 1 : n - a.n
    frames.push({ phase: 'answer', order, hot: [order[p]], caption: `The ${ordinal(a.n)} letter from the ${a.from} end${a.from === 'right' ? ` (the ${ordinal(p + 1)} from the left)` : ''} is ${res[p]}.` })
  } else {
    frames.push({ phase: 'answer', order, caption: `The new word is ${text}. Compare it with ${spec.word} place by place.` })
    const yes: number[] = []
    const no: number[] = []
    res.forEach((ch, p) => {
      const same = ch === letters[p]
      ;(same ? yes : no).push(order[p])
      frames.push({ phase: 'answer', order, hot: [order[p]], yes: [...yes], no: [...no], caption: `Place ${p + 1}: the original word has ${letters[p]}, the new word has ${ch} → ${same ? 'same' : 'different'}.` })
    })
    frames.push({ phase: 'answer', order, yes, no, caption: `${yes.length} letter${yes.length === 1 ? '' : 's'} stay in the same place: the answer is ${yes.length}.` })
  }
  return { letters, frames }
}

// ---------- building one question ----------

interface Built {
  spec: WordSpec
  stem: string
  options: string[]
  answer: number
  hint: string
  explanation: string
  explain: WordExplain
}

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

/** the right count and nearby counts, in increasing order */
function nearCounts(rng: Rng, correct: number, max: number): { options: string[]; answer: number } | null {
  const pool = [-4, -3, -2, -1, 1, 2, 3, 4].map((d) => correct + d).filter((v) => v >= 0 && v <= max && v !== correct)
  if (pool.length < 4) return null
  const nums = [correct, ...rng.shuffle(pool).slice(0, 4)].sort((a, b) => a - b)
  return { options: nums.map(String), answer: nums.indexOf(correct) }
}

/** the right letter and four others (letters of the word first, then others), in alphabetical order */
function letterOptions(rng: Rng, correct: string, text: string): { options: string[]; answer: number } {
  const own = rng.shuffle([...new Set(text.split(''))].filter((c) => c !== correct))
  const rest = rng.shuffle(ALPHABET.split('').filter((c) => c !== correct && !own.includes(c)))
  const four = [...own, ...rest].slice(0, 4)
  const all = [correct, ...four].sort()
  return { options: all, answer: all.indexOf(correct) }
}

const LENGTHS: Record<Level, [number, number]> = { easy: [6, 7], medium: [8, 9], hard: [9, 11] }
const WORDS = BANK.filter((w) => !w.includes('Y'))

function randomTransform(rng: Rng, level: Level, used: string[]): Transform {
  const pool: Transform[] =
    level === 'easy'
      ? [{ t: 'reverse' }, { t: 'reverse' }, { t: 'pairs' }, { t: 'halves' }]
      : level === 'medium'
        ? [{ t: 'reverse' }, { t: 'pairs' }, { t: 'halves' }, { t: 'sort', dir: 'ascending' }, { t: 'sort', dir: 'descending' }]
        : [{ t: 'reverse' }, { t: 'pairs' }, { t: 'halves' }, { t: 'sort', dir: 'ascending' }, { t: 'sort', dir: 'descending' }, { t: 'rotate', k: rng.int(2, 4) }, { t: 'rotate', k: rng.int(2, 4) }]
  const fresh = pool.filter((t) => !used.includes(t.t))
  return rng.pick(fresh.length ? fresh : pool)
}

function randomAsk(rng: Rng, level: Level, type: WordQType): Ask {
  const kind = type === 'mixed' ? (level === 'easy' ? rng.pick(['adj', 'adj', 'nth'] as const) : rng.pick(['adj', 'adj', 'nth', 'same'] as const)) : type
  if (kind === 'nth') return { t: 'nth', from: level === 'easy' || rng.chance(0.5) ? 'left' : 'right', n: 0 } // the place is chosen once the length is known
  if (kind === 'same') return { t: 'same' }
  const target = rng.pick<Cls>(['consonant', 'consonant', 'vowel'])
  const cls = () => rng.pick<Cls>(['consonant', 'vowel'])
  if (level === 'hard' && rng.chance(0.5)) return { t: 'adj', target, dir: 'both', other: cls(), other2: cls() }
  // the classic: a consonant preceded by another consonant; the vowel / other-class forms are the same idea
  return { t: 'adj', target, dir: rng.pick(['preceded', 'followed'] as const), other: rng.chance(0.55) ? target : target === 'vowel' ? 'consonant' : 'vowel' }
}

function build(rng: Rng, level: Level, type: WordQType): Built | null {
  const [lo, hi] = LENGTHS[level]
  const pool = WORDS.filter((w) => w.length >= lo && w.length <= hi)
  const word = rng.pick(pool)
  const n = word.length
  const transforms: Transform[] = [randomTransform(rng, level, [])]
  if (level === 'hard') {
    // a second rearrangement must matter: sorting would wipe out what came before it, and reversing a sorted word is just the other sort
    let second: Transform
    do second = randomTransform(rng, level, [transforms[0].t])
    while (second.t === 'sort' || (transforms[0].t === 'sort' && second.t === 'reverse'))
    transforms.push(second)
  }
  let ask = randomAsk(rng, level, type)
  if (ask.t === 'nth') ask = { ...ask, n: rng.int(2, n - 1) }
  const spec: WordSpec = { word, transforms, ask }
  const { order, text } = rearranged(word, transforms)
  if (text === word) return null // nothing moved

  let opts: { options: string[]; answer: number } | null
  let finish: string
  let hint: string
  if (ask.t === 'adj') {
    const c = adjCount(text, ask)
    if (c === 0 && !rng.chance(0.1)) return null
    if (c >= 5 && !rng.chance(0.3)) return null
    opts = nearCounts(rng, c, n)
    finish = `Counting the ${ask.target}s that fit: ${c}.`
    hint = 'Write the new word out in full, put V or C under every letter, then look at the neighbour of each letter you are counting. A run of k consonants gives k − 1 consonants preceded by another consonant.'
  } else if (ask.t === 'nth') {
    const p = ask.from === 'left' ? ask.n - 1 : n - ask.n
    opts = letterOptions(rng, text[p], text)
    finish = `The ${ordinal(ask.n)} letter from the ${ask.from} end is ${text[p]}.`
    hint = 'Write the new word out in full and number its places from the end the question names. From the right, the 1st place is the last letter.'
  } else {
    const same = text.split('').filter((ch, i) => ch === word[i]).length
    if (same === 0 && !rng.chance(0.1)) return null
    if (same === n) return null
    opts = nearCounts(rng, same, n)
    finish = `${same} letter${same === 1 ? '' : 's'} stay in their place.`
    hint = 'Write the original and the new word one under the other and compare them place by place.'
  }
  if (!opts) return null
  const trail = [`Word: ${word.split('').join(' ')}`]
  let ids = word.split('').map((_, i) => i)
  const letters = word.split('')
  for (const tr of transforms) {
    ids = permute(ids, letters, tr)
    trail.push(`${tr.t === 'reverse' ? 'Written backwards' : tr.t === 'pairs' ? 'Neighbours swapped' : tr.t === 'halves' ? 'Halves exchanged' : tr.t === 'sort' ? `Sorted ${tr.dir === 'ascending' ? 'A to Z' : 'Z to A'}` : `Last ${tr.k} letters moved to the front`}: ${ids.map((i) => letters[i]).join(' ')}`)
  }
  if (ask.t === 'adj') trail.push(`V / C: ${text.split('').map((ch) => (classOf(ch) === 'vowel' ? 'V' : 'C')).join(' ')}`)
  return { spec, stem: stemOf(spec), ...opts, hint, explanation: `${trail.join('\n')}\n${finish}`, explain: buildExplain(spec, text, order) }
}

export interface WordQuestion extends Built {
  level: Level
}

export function generateWordQuestions(difficulty: WordDifficulty, type: WordQType, count: number, rng: Rng = createRng(randomSeed())): WordQuestion[] {
  const out: WordQuestion[] = []
  const seen = new Set<string>()
  for (let n = 0; n < count; n++) {
    const level: Level = difficulty === 'mixed' ? (['easy', 'medium', 'hard'] as Level[])[n % 3] : difficulty
    let got: Built | null = null
    for (let attempt = 0; attempt < 4000 && !got; attempt++) {
      const b = build(rng, level, type)
      if (b && !seen.has(b.spec.word)) got = b
    }
    if (!got) throw new Error(`word rearrangement: could not build a ${level} question`)
    seen.add(got.spec.word)
    out.push({ ...got, level })
  }
  return out
}

export function generateWordRearrangementQuestions(difficulty: WordDifficulty, type: WordQType, count: number): MCQQuestion[] {
  const run = randomSeed().toString(36)
  return generateWordQuestions(difficulty, type, count).map((q, i) => ({
    id: `wordre-${run}-${i}`,
    instruction: `Word rearrangement · ${q.level}`,
    term: q.stem,
    termSmall: true,
    correctMeaning: q.options[q.answer],
    options: q.options,
    hint: q.hint,
    explanation: q.explanation,
    noPronounce: true,
    wordExplain: q.explain,
  }))
}
