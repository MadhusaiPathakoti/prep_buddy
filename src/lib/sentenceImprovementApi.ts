export type SentenceImprovementGenre = 'editorial' | 'news' | 'generalKnowledge' | 'scienceNature' | 'biography' | 'fiction' | 'poetry' | 'mixed'
export type SentenceImprovementDifficulty = 'medium' | 'hard'

export interface SentenceImprovementRaw {
  topic: string
  before: string
  target: string
  after: string
  /** 4 candidate replacements for `target`. */
  options: string[]
  /** Index of the one correct replacement, or null if the original `target` is already correct. */
  correctIndex: number | null
  explanation: string
}

const CONCRETE_GENRES: Exclude<SentenceImprovementGenre, 'mixed'>[] = [
  'editorial',
  'news',
  'generalKnowledge',
  'scienceNature',
  'biography',
  'fiction',
  'poetry',
]

// Mirrors the other English games' fetchers: small batches (so each Gemini call stays fast)
// fired at a capped concurrency (so a big session doesn't trip Gemini's rate limit), with one
// retry per batch to recover from a transient failure.
const BATCH_SIZE: Record<SentenceImprovementDifficulty, number> = { medium: 5, hard: 4 }
// each batch is written by one AI and then checked by another, which takes about 5-20 seconds
const BATCH_TIMEOUT_MS = 50000
const MAX_CONCURRENT_BATCHES = 3
const RETRY_DELAY_MS = 800

function pickGenre(genre: SentenceImprovementGenre): Exclude<SentenceImprovementGenre, 'mixed'> {
  if (genre !== 'mixed') return genre
  return CONCRETE_GENRES[Math.floor(Math.random() * CONCRETE_GENRES.length)]
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function isValidRaw(q: unknown): q is SentenceImprovementRaw {
  if (!q || typeof q !== 'object') return false
  const r = q as SentenceImprovementRaw
  if (typeof r.topic !== 'string' || typeof r.explanation !== 'string') return false
  if (typeof r.before !== 'string' || typeof r.after !== 'string') return false
  if (typeof r.target !== 'string' || r.target.trim() === '') return false
  if (!Array.isArray(r.options) || r.options.length !== 4) return false
  if (!r.options.every((o) => typeof o === 'string' && o.trim() !== '')) return false
  return r.correctIndex === null || (Number.isInteger(r.correctIndex) && r.correctIndex >= 0 && r.correctIndex <= 3)
}

async function fetchBatch(
  genre: Exclude<SentenceImprovementGenre, 'mixed'>,
  difficulty: SentenceImprovementDifficulty,
  count: number,
): Promise<SentenceImprovementRaw[]> {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), BATCH_TIMEOUT_MS)
  try {
    const res = await fetch(`/api/sentenceImprovement?genre=${genre}&difficulty=${difficulty}&count=${count}`, { signal: controller.signal })
    if (!res.ok) return []
    const data = await res.json()
    const questions = Array.isArray(data.questions) ? data.questions : []
    return questions.filter(isValidRaw)
  } catch {
    return []
  } finally {
    clearTimeout(timeoutId)
  }
}

/** A transient rate-limit or timeout is common enough under load that one retry meaningfully improves success rate. */
async function fetchBatchWithRetry(
  genre: Exclude<SentenceImprovementGenre, 'mixed'>,
  difficulty: SentenceImprovementDifficulty,
  count: number,
): Promise<SentenceImprovementRaw[]> {
  const first = await fetchBatch(genre, difficulty, count)
  if (first.length > 0) return first
  await sleep(RETRY_DELAY_MS)
  return fetchBatch(genre, difficulty, count)
}

async function runWithConcurrencyLimit<T>(tasks: (() => Promise<T>)[], limit: number): Promise<T[]> {
  const results: T[] = new Array(tasks.length)
  let nextIndex = 0
  async function worker() {
    while (nextIndex < tasks.length) {
      const current = nextIndex
      nextIndex += 1
      results[current] = await tasks[current]()
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, tasks.length) }, worker))
  return results
}

/** Fetches `totalCount` questions across capped-concurrency batches. May return fewer than requested if some batches fail even after a retry. */
export async function fetchSentenceImprovementQuestions(
  genre: SentenceImprovementGenre,
  difficulty: SentenceImprovementDifficulty,
  totalCount: number,
): Promise<SentenceImprovementRaw[]> {
  const batchSize = BATCH_SIZE[difficulty]
  const tasks: (() => Promise<SentenceImprovementRaw[]>)[] = []
  let remaining = totalCount
  while (remaining > 0) {
    const size = Math.min(batchSize, remaining)
    const batchGenre = pickGenre(genre)
    tasks.push(() => fetchBatchWithRetry(batchGenre, difficulty, size))
    remaining -= size
  }
  const results = await runWithConcurrencyLimit(tasks, MAX_CONCURRENT_BATCHES)
  return results.flat()
}
