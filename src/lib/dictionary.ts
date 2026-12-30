// PrepBuddy Dictionary: AI look-ups (api/_lib/dictionary.js), favourites and the game over them. Saved in the browser:
//   prepbuddy:favorites:dictionary    word id -> when it was starred          (synced)
//   prepbuddy:dictionary:stats        word id -> { at, entry }, the starred entries themselves, so they work offline (synced)
//   prepbuddy:dictionary-quiz:stats   word id -> how the last game went       (synced)
//   (the words every uploaded editorial adds to the favourites are in dictionaryShared.ts)
//   prepbuddy:dictionary:recent       the last entries looked up              (this device only)
import { shuffle } from './englishSubject/session'
import { toggleFavorite, type FavoriteMap } from './favorites'
import type { MCQQuestion } from './generators'

export const DICT_BANK = 'dictionary'
export const DICT_BASE = '/english/dictionary'
const SAVED_KEY = `prepbuddy:${DICT_BANK}:stats`
const QUIZ_KEY = `prepbuddy:${DICT_BANK}-quiz:stats`
const RECENT_KEY = `prepbuddy:${DICT_BANK}:recent`
const MAX_RECENT = 12

export interface DictEntry {
  word: string
  /** Set when an inflected form was searched, e.g. "ran is the past tense of run". */
  note: string
  ipa: string
  /** Easy respelling, e.g. "MIT-i-gayt". */
  say: string
  senses: { pos: string; meaning: string }[]
  synonyms: string[]
  antonyms: string[]
  /** Two sentences with the word in [brackets]. */
  examples: string[]
  trick: string
}
export type LookupResult = { entry: DictEntry } | { entry: null; suggestions: string[] }

/** The key of a word in favourites and on the server (same as `wordId` in api/_lib/dictionary.js). */
export const wordId = (word: string) => word.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

function read<T>(key: string, fallback: T): T {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(key) ?? 'null')
    return data && typeof data === 'object' && Array.isArray(data) === Array.isArray(fallback) ? (data as T) : fallback
  } catch {
    return fallback
  }
}
function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // storage unavailable or full: it is just not remembered
  }
}

const lookups = new Map<string, Promise<LookupResult>>()

/** Looks a word up, once per visit. Rejects with a message that can be shown. */
export function lookUp(word: string): Promise<LookupResult> {
  const key = word.trim().replace(/\s+/g, ' ').toLowerCase()
  let pending = lookups.get(key)
  if (!pending) {
    pending = ask(key)
    lookups.set(key, pending)
    pending.catch(() => lookups.delete(key))
  }
  return pending
}

async function ask(word: string): Promise<LookupResult> {
  try {
    const res = await fetch('/api/qb?action=dictionary', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ word }), signal: AbortSignal.timeout(50_000) })
    const data = (await res.json().catch(() => null)) as (LookupResult & { error?: string }) | null
    if (!res.ok || !data) throw new Error(data?.error ?? 'Could not look this word up right now. Please try again.')
    return data
  } catch (err) {
    if (err instanceof DOMException) throw new Error('The AI took too long. Please try again.')
    if (err instanceof TypeError) throw new Error('You seem to be offline. Please check your connection.')
    throw err
  }
}

export const recentWords = (): string[] => read<string[]>(RECENT_KEY, []).filter((w) => typeof w === 'string')
export function rememberWord(word: string): string[] {
  const next = [word, ...recentWords().filter((w) => w !== word)].slice(0, MAX_RECENT)
  write(RECENT_KEY, next)
  return next
}

type Saved = Record<string, { at: string; entry: DictEntry }>
export const usable = (e: DictEntry | undefined): e is DictEntry => !!e?.word && Array.isArray(e.senses) && !!e.senses[0]?.meaning && Array.isArray(e.examples) && Array.isArray(e.synonyms) && Array.isArray(e.antonyms)

/** Stars or un-stars a word, keeping its entry with it. */
export function toggleWord(entry: DictEntry): FavoriteMap {
  const id = wordId(entry.word)
  const next = toggleFavorite(DICT_BANK, id)
  const saved = read<Saved>(SAVED_KEY, {})
  if (next.has(id)) saved[id] = { at: new Date().toISOString(), entry: { ...entry, note: '' } }
  else delete saved[id]
  write(SAVED_KEY, saved)
  return next
}

/** The starred entries, newest star first. */
export function favouriteEntries(favourites: FavoriteMap): DictEntry[] {
  const saved = read<Saved>(SAVED_KEY, {})
  return [...favourites]
    .sort((a, b) => (b[1] ?? '').localeCompare(a[1] ?? ''))
    .map(([id]) => saved[id]?.entry)
    .filter(usable)
}

export const GAME_TYPES = [
  { id: 'meaning', label: 'Word → meaning' },
  { id: 'word', label: 'Meaning → word' },
  { id: 'synonym', label: 'Synonyms' },
  { id: 'antonym', label: 'Antonyms' },
  { id: 'gap', label: 'Fill the gap' },
] as const
export type GameType = (typeof GAME_TYPES)[number]['id']

/** Words used only as wrong options, so the game works from the very first favourite. */
export interface Filler {
  word: string
  meaning: string
  pos: string
}

type Stats = Record<string, { at: string; ok: boolean }>
const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase()
const capital = (s: string) => s[0].toUpperCase() + s.slice(1)

/** Three wrong options: other favourites of the same part of speech first, then fillers. */
function wrongFor(entry: DictEntry, others: Filler[], fillers: Filler[], pick: (f: Filler) => string, answer: string): string[] {
  const related = [entry.word, answer, ...entry.synonyms, ...entry.antonyms]
  const pos = entry.senses[0].pos
  const samePos = (f: Filler) => f.pos.toLowerCase().split(/[^a-z ]+/).includes(pos)
  const pool = [...shuffle(others.filter(samePos)).slice(0, 2), ...shuffle(fillers.filter(samePos)), ...shuffle(others), ...shuffle(fillers)]
  const out: string[] = []
  for (const f of pool) {
    const text = capital(pick(f))
    if (out.length === 3) break
    if (!related.some((r) => same(r, f.word)) && !out.includes(text) && !same(text, answer)) out.push(text)
  }
  return out
}

function questionsOf(entry: DictEntry, types: GameType[], others: Filler[], fillers: Filler[]): MCQQuestion[] {
  const id = wordId(entry.word)
  const { pos, meaning } = entry.senses[0]
  const example = shuffle(entry.examples)[0]
  const make = (type: GameType, instruction: string, term: string, answer: string, hint: string, pick: (f: Filler) => string, extra: Partial<MCQQuestion> = {}): MCQQuestion => ({
    id: `${id}|${type}`,
    instruction,
    term,
    correctMeaning: capital(answer),
    options: shuffle([capital(answer), ...wrongFor(entry, others, fillers, pick, answer)]),
    hint,
    explanation: `${capital(entry.word)} (${pos}): ${meaning}.${entry.trick && ` Trick: ${entry.trick}`}`,
    ...extra,
  })
  const word = (f: Filler) => f.word
  const sentence = { noPronounce: true, termSmall: true }
  const plain = example.replace(/[[\]]/g, '')
  const gap = example.replace(/\[[^\]]+\]/, '______')
  const out: MCQQuestion[] = []
  if (types.includes('meaning')) out.push(make('meaning', 'What does this word mean?', capital(entry.word), meaning, plain, (f) => f.meaning))
  if (types.includes('word')) out.push(make('word', 'Which word has this meaning?', capital(meaning), entry.word, gap, word, sentence))
  if (types.includes('synonym') && entry.synonyms.length) out.push(make('synonym', 'Pick the synonym', capital(entry.word), shuffle(entry.synonyms)[0], plain, word))
  if (types.includes('antonym') && entry.antonyms.length) out.push(make('antonym', 'Pick the antonym', capital(entry.word), shuffle(entry.antonyms)[0], plain, word))
  if (types.includes('gap')) out.push(make('gap', 'Which word completes the sentence? Its form may change.', gap, entry.word, `It means: ${meaning}.`, word, sentence))
  return out
}

/** Which of these words a game should use: missed last time first, then never asked. */
export function pickForGame(ids: string[], count: number): string[] {
  const stats = read<Stats>(QUIZ_KEY, {})
  const rank = (id: string) => (!stats[id] ? 1 : stats[id].ok ? 2 : 0)
  return shuffle(ids)
    .sort((a, b) => rank(a) - rank(b))
    .slice(0, count)
}

/** A game over these words: each word comes up once before any comes up twice; missed ones first, then never asked. */
export function buildDictionaryGame(entries: DictEntry[], types: GameType[], count: number, fillers: Filler[]): MCQQuestion[] {
  const stats = read<Stats>(QUIZ_KEY, {})
  const rank = (e: DictEntry) => (!stats[wordId(e.word)] ? 1 : stats[wordId(e.word)].ok ? 2 : 0)
  const all: Filler[] = entries.map((e) => ({ word: e.word, ...e.senses[0] }))
  const queues = shuffle(entries)
    .sort((a, b) => rank(a) - rank(b))
    .map((e) => shuffle(questionsOf(e, types, all, fillers)))
  const out: MCQQuestion[] = []
  while (out.length < count && queues.some((q) => q.length)) for (const q of queues) if (q.length && out.length < count) out.push(q.pop()!)
  return shuffle(out)
}

/** Remembers a finished game: a word is weak when any of its questions was missed. */
export function recordGame(questions: MCQQuestion[], missedIds: string[]) {
  const stats = read<Stats>(QUIZ_KEY, {})
  const at = new Date().toISOString()
  const weak = new Set(missedIds.map((id) => id.split('|')[0]))
  for (const q of questions) {
    const id = q.id.split('|')[0]
    stats[id] = { at, ok: !weak.has(id) }
  }
  write(QUIZ_KEY, stats)
}
