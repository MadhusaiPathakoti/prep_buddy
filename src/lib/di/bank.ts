import { shortcutFor } from './shortcuts'
import type { DiDifficulty, DiIndexEntry, DiQuestion, DiSet, DiTag, DiTrust } from './types'

/**
 * The DI bank: sets imported from the person's own PDFs, stored as static files under /di-bank/ (built by
 * scripts/di-import, kept out of git). `index.json` lists every set; `sets/<source>.json` holds the full sets of one PDF and
 * is fetched the first time one of its sets is needed.
 */

const BASE = `${import.meta.env?.BASE_URL ?? '/'}di-bank`
export const diImageUrl = (path: string): string => `${BASE}/img/${path}`

interface RawQuestion {
  stem: string
  options: string[]
  answer: number
  solution?: string
  trust?: DiTrust
}
interface RawSet {
  id: string
  source: string
  sourceLabel: string
  n: number
  title: string
  examType?: string
  tags: DiTag[]
  directions?: string
  images?: string[]
  workings?: string[]
  questions: RawQuestion[]
}

let indexPromise: Promise<DiIndexEntry[]> | null = null
const sourceCache = new Map<string, Promise<Map<string, DiSet>>>()

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`${url}: ${res.status}`)
  const type = res.headers.get('content-type') ?? ''
  // a dev server answers a missing file with the app's index.html: treat that as "not installed"
  if (type.includes('text/html')) throw new Error(`${url}: not found`)
  return (await res.json()) as T
}

/** Every set in the bank (light entries). Empty when the bank has not been installed on this build. */
export function loadBankIndex(): Promise<DiIndexEntry[]> {
  if (!indexPromise) {
    indexPromise = fetchJson<DiIndexEntry[]>(`${BASE}/index.json`).catch(() => {
      indexPromise = null
      return []
    })
  }
  return indexPromise
}

function toSet(raw: RawSet, entry: DiIndexEntry): DiSet {
  const questions: DiQuestion[] = raw.questions.map((q, i) => ({
    id: `${raw.id}-q${i + 1}`,
    stem: q.stem,
    options: q.options,
    answer: q.answer,
    solution: q.solution ?? '',
    shortcut: shortcutFor(q.stem),
    trust: q.trust,
  }))
  return {
    id: raw.id,
    origin: 'bank',
    title: raw.title,
    sourceLabel: raw.sourceLabel,
    tags: raw.tags,
    difficulty: entry.difficulty,
    examType: raw.examType,
    directions: raw.directions,
    images: raw.images,
    workingsImages: raw.workings,
    questions,
  }
}

function loadSource(source: string, index: DiIndexEntry[]): Promise<Map<string, DiSet>> {
  let p = sourceCache.get(source)
  if (!p) {
    const byId = new Map(index.map((e) => [e.id, e]))
    p = fetchJson<RawSet[]>(`${BASE}/sets/${source}.json`).then((list) => {
      const out = new Map<string, DiSet>()
      for (const raw of list) {
        const entry = byId.get(raw.id)
        if (entry) out.set(raw.id, toSet(raw, entry))
      }
      return out
    })
    p.catch(() => sourceCache.delete(source))
    sourceCache.set(source, p)
  }
  return p
}

/** The full sets for the given index entries (in the same order), loading each source file once. */
export async function loadBankSets(entries: DiIndexEntry[]): Promise<DiSet[]> {
  const index = await loadBankIndex()
  const sources = [...new Set(entries.map((e) => e.source))]
  const maps = new Map(await Promise.all(sources.map(async (s) => [s, await loadSource(s, index)] as const)))
  const out: DiSet[] = []
  for (const e of entries) {
    const set = maps.get(e.source)?.get(e.id)
    if (set) out.push(set)
  }
  return out
}

export interface BankFilter {
  /** Empty = every tag. A set matches when it carries ANY of the chosen tags. */
  tags: DiTag[]
  difficulty: DiDifficulty | 'any'
  /** Empty = every source. */
  sources: string[]
}

export function filterIndex(index: DiIndexEntry[], f: BankFilter): DiIndexEntry[] {
  return index.filter(
    (e) =>
      (f.tags.length === 0 || e.tags.some((t) => f.tags.includes(t))) &&
      (f.difficulty === 'any' || e.difficulty === f.difficulty) &&
      (f.sources.length === 0 || f.sources.includes(e.source)),
  )
}

export function bankSources(index: DiIndexEntry[]): { source: string; label: string; count: number }[] {
  const m = new Map<string, { source: string; label: string; count: number }>()
  for (const e of index) {
    const cur = m.get(e.source) ?? { source: e.source, label: e.sourceLabel, count: 0 }
    cur.count++
    m.set(e.source, cur)
  }
  return [...m.values()]
}
