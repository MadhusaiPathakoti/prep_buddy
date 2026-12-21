// "Use It Right": sentences the AI writes now with the player's own words, about half using the word correctly and half
// misusing it, each answer key confirmed by the server's separate check (api/freshSentences.js, `usage` requests). If the
// AI is unreachable or comes back short, the word's own example sentences fill in: as they are (used correctly), or with
// the word swapped into another word's sentence (misused).
import { pickOne, randomSeed } from '../freshSentenceSeeds'
import { blankOut, shuffle } from './questions'
import type { MyWord } from './pool'

export interface UsageQuestion {
  id: string
  word: MyWord
  sentence: string
  correct: boolean
  /** For a misused sentence: the corrected one. */
  fix?: string
  note: string
  fromAi: boolean
}

interface ApiResult {
  n: number
  sentence: string
  fix?: string
  note: string
}

const BATCH = 4
const CONCURRENCY = 5
/** Slightly more than the server allows itself (DEADLINE_MS in api/freshSentences.js). */
const TIMEOUT_MS = 24000
const LENGTHS = ['10 to 14 words', '14 to 20 words', '18 to 24 words']

async function post(items: unknown[], start: number): Promise<ApiResult[]> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    const res = await fetch('/api/freshSentences', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usage: items, start }),
      signal: controller.signal,
    })
    if (!res.ok) return []
    const data = await res.json()
    return Array.isArray(data.results) ? data.results : []
  } catch {
    return []
  } finally {
    clearTimeout(timer)
  }
}

let counter = 0
const nextId = () => `u${++counter}`

/** A word's own sentences, used when the AI could not write enough. */
function fallback(word: MyWord, correct: boolean, pool: readonly MyWord[]): UsageQuestion | null {
  if (correct) {
    const s = word.examples.find((e) => blankOut(e, word.word))
    return s ? { id: nextId(), word, sentence: s, correct: true, note: `Here "${word.word}" means "${word.meaning}", which fits the sentence.`, fromAi: false } : null
  }
  // put the word where another word of the same kind belongs
  for (const other of shuffle(pool.filter((w) => w.key !== word.key && w.kind === word.kind && w.examples.length > 0))) {
    for (const s of other.examples) {
      const b = blankOut(s, other.word)
      if (!b) continue
      return {
        id: nextId(),
        word,
        // capitalised only where the sentence starts (or where the word itself is a name, like an all-caps acronym)
        sentence: `${b.before}${b.before.trim() === '' ? word.word[0].toUpperCase() + word.word.slice(1) : word.word === word.word.toUpperCase() ? word.word : word.word.toLowerCase()}${b.after}`,
        correct: false,
        fix: s,
        note: `"${word.word}" means "${word.meaning}", which does not fit here. The sentence needs "${other.word}" (${other.meaning}).`,
        fromAi: false,
      }
    }
  }
  return null
}

/**
 * One question per word in `words`, about half misused. May return fewer when neither the AI nor the word's own sentences
 * can give one. `fromAi` on each question says where it came from.
 */
export async function generateUsageQuestions(words: readonly MyWord[], pool: readonly MyWord[], onProgress?: (done: number, total: number) => void): Promise<UsageQuestion[]> {
  const plan = shuffle(words).map((word, i) => ({ word, correct: i % 2 === 0 }))
  const items = plan.map((p) => ({
    kind: p.correct ? 'correct' : 'misused',
    word: p.word.word,
    meaning: p.word.meaning,
    examples: p.word.examples.slice(0, 3),
    theme: randomSeed().theme,
    length: pickOne(LENGTHS),
    name: Math.random() < 0.4 ? randomSeed().name : '',
  }))
  const got = new Map<number, UsageQuestion>()
  const batches: number[][] = []
  for (let i = 0; i < plan.length; i += BATCH) batches.push(plan.slice(i, i + BATCH).map((_, j) => i + j))
  let next = 0
  let start = Math.floor(Math.random() * 3)
  const worker = async () => {
    while (next < batches.length) {
      const idx = batches[next++]
      const results = await post(
        idx.map((i) => items[i]),
        start++,
      )
      for (const r of results) {
        const i = idx[Number(r?.n) - 1]
        const p = plan[i]
        if (p === undefined || got.has(i) || typeof r.sentence !== 'string' || typeof r.note !== 'string') continue
        // the sentence must really contain the word; a misused one must come with a different fix
        if (!blankOut(r.sentence, p.word.word)) continue
        if (!p.correct && (typeof r.fix !== 'string' || r.fix.trim() === r.sentence.trim())) continue
        got.set(i, { id: nextId(), word: p.word, sentence: r.sentence, correct: p.correct, fix: p.correct ? undefined : r.fix, note: r.note, fromAi: true })
      }
      onProgress?.(got.size, plan.length)
    }
  }
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, batches.length) }, worker))

  const out: UsageQuestion[] = []
  plan.forEach((p, i) => {
    const q = got.get(i) ?? fallback(p.word, p.correct, pool) ?? fallback(p.word, !p.correct, pool)
    if (q) out.push(q)
  })
  return shuffle(out)
}
