import { buildRuleCheck, normalizeSentence, pickOptionsPreferStarted, rankStartedRules, shuffle, type CheckQuestion, type GrammarRule, type RulePart, type SpotQuestion, type SpotScope } from './grammarRules'
import { pickMany, randomSeed } from './freshSentenceSeeds'

/**
 * "Fresh Sentences": every question is a sentence an AI writes on the spot for a rule the learner has already started,
 * never one from the rulebook. Randomness comes from three layers: a random theme / register / length / prompt words / name
 * chosen here for every single question, a random seed on the server call, and a per-rule memory of recent sentences
 * (kept in this browser) that is sent back as "do not repeat" and also used to reject repeats.
 */

export type Difficulty = 'easy' | 'medium' | 'hard'

export interface FreshSlot {
  rule: GrammarRule
  kind: 'broken' | 'illustrates'
  /** The one topic to practise, for a rule with several (filled in by withParts). */
  part?: RulePart
  /** Asks the AI for an easier or harder sentence (Mistake or Not?). */
  difficulty?: Difficulty
}

const LENGTH_FOR: Record<Difficulty, string> = { easy: '7 to 11 words', medium: '12 to 18 words', hard: '20 to 30 words' }

interface ApiResult {
  n: number
  sentence: string
  fix?: string
  note: string
}

const BATCH_SIZE = 4
/** Enough for the longest session (20 questions) to be written in one go. */
const MAX_CONCURRENT = 5
/** Slightly more than the server allows itself to write and then check the sentences (DEADLINE_MS in api/freshSentences.js). */
const BATCH_TIMEOUT_MS = 24000
/** Missing questions are asked for again only if the first pass was this quick; otherwise the session starts with what there is. */
const TOP_UP_WITHIN_MS = 8000
const SHARE_BROKEN = 0.65

// ─── Recent-sentence memory ──────────────────────────────────────────────────

// NB: not "prepbuddy:grammar-fresh:history", which is where the game's session stats (addSession) already live.
const HISTORY_KEY = 'prepbuddy:grammar-fresh:sentences'
const HISTORY_PER_RULE = 12

type History = Record<number, string[]>

function loadHistory(): History {
  try {
    const parsed = JSON.parse(localStorage.getItem(HISTORY_KEY) ?? '{}')
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
  } catch {
    return {}
  }
}

function saveHistory(h: History) {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(h))
  } catch {
    // storage unavailable: repeats are then only avoided within a session
  }
}

// ─── Slots ───────────────────────────────────────────────────────────────────

/** One slot per question: rules are visited in priority order (struggling / due first) and revisited, with the opposite kind, if the count outruns the pool. */
export function buildFreshSlots(scope: SpotScope, count: number): FreshSlot[] {
  const ranked = rankStartedRules(scope)
  if (ranked.length === 0) return []
  const slots: FreshSlot[] = []
  const last = new Map<number, FreshSlot['kind']>()
  while (slots.length < count) {
    for (const rule of ranked) {
      if (slots.length >= count) break
      const canBreak = rule.pairs.length > 0
      const prev = last.get(rule.id)
      const kind: FreshSlot['kind'] = !canBreak ? 'illustrates' : prev ? (prev === 'broken' ? 'illustrates' : 'broken') : Math.random() < SHARE_BROKEN ? 'broken' : 'illustrates'
      last.set(rule.id, kind)
      slots.push({ rule, kind })
    }
  }
  return shuffle(slots)
}

/** Gives each question on a rule with several topics one of them, in turn, so the sentence and the explanation are about the same thing. */
export function withParts(slots: FreshSlot[]): FreshSlot[] {
  const turn = new Map<string, number>()
  return slots.map((slot) => {
    // a topic without a wrong example is only shown used correctly, like a rule without one
    const parts = slot.rule.parts?.filter((p) => slot.kind !== 'broken' || p.pairs.length > 0) ?? []
    if (slot.part || parts.length === 0) return slot
    const key = `${slot.rule.id}-${slot.kind}`
    const n = turn.get(key) ?? Math.floor(Math.random() * parts.length)
    turn.set(key, n + 1)
    return { ...slot, part: parts[n % parts.length] }
  })
}

// ─── Requests ────────────────────────────────────────────────────────────────

function toItem(slot: FreshSlot, history: History) {
  const r = slot.rule
  const topic = slot.part ? { ...slot.part, explanation: slot.part.summary } : r
  const examples = [
    ...pickMany(topic.pairs, 3).map((p) => `✗ ${p.wrong} → ✓ ${p.right}`),
    ...pickMany(topic.correct, 2).map((c) => `✓ ${c}`),
  ]
  return {
    kind: slot.kind === 'broken' ? 'broken' : 'correct',
    title: topic.title,
    summary: topic.summary,
    explanation: topic.explanation.slice(0, 1200),
    examples,
    ...randomSeed(),
    ...(slot.difficulty ? { difficulty: slot.difficulty, length: LENGTH_FOR[slot.difficulty] } : {}),
    avoid: (history[r.id] ?? []).slice(-5),
  }
}

/** One batch. `start` rotates which AI model the server asks first, so parallel batches don't queue on the same one. */
async function postBatch(items: ReturnType<typeof toItem>[], start: number): Promise<ApiResult[]> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), BATCH_TIMEOUT_MS)
  try {
    const res = await fetch('/api/freshSentences', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items, start }),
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

const wordCount = (s: string) => s.trim().split(/\s+/).length

function bookSentences(rule: GrammarRule): Set<string> {
  return new Set([...rule.pairs.flatMap((p) => [p.wrong, p.right]), ...rule.correct].map(normalizeSentence))
}

/** A result is only accepted if it is really new (not in the book, not seen recently, not already used this session) and, for errors, a believable one-fix edit. */
function accept(slot: FreshSlot, r: ApiResult, history: History, used: Set<string>): boolean {
  if (!r || typeof r.sentence !== 'string' || typeof r.note !== 'string') return false
  const norm = normalizeSentence(r.sentence)
  if (norm.length < 8 || used.has(norm) || bookSentences(slot.rule).has(norm)) return false
  if ((history[slot.rule.id] ?? []).some((h) => normalizeSentence(h) === norm)) return false
  if (slot.kind === 'broken') {
    if (typeof r.fix !== 'string') return false
    const fix = normalizeSentence(r.fix)
    if (!fix || fix === norm || bookSentences(slot.rule).has(fix)) return false
    // one mistake means one small edit: a wholesale rewrite is the model drifting off the brief
    if (Math.abs(wordCount(r.sentence) - wordCount(r.fix)) > 4) return false
  }
  return true
}

/**
 * Generates one question per slot: small parallel batches, then (if time allows) one top-up pass with fresh random ingredients
 * for any slot that failed. The server already falls back from model to model, so a failed batch is not retried as is. May return fewer questions than slots; returns [] when the AI is unreachable.
 */
export async function generateFreshQuestions(
  wanted: FreshSlot[],
  onProgress?: (done: number, total: number) => void,
  concurrency = MAX_CONCURRENT,
): Promise<SpotQuestion[]> {
  const slots = withParts(wanted)
  const history = loadHistory()
  const used = new Set<string>()
  const out = new Map<number, SpotQuestion>() // slot index -> question
  const startedAt = Date.now()
  let nextModel = Math.floor(Math.random() * 3)

  async function runBatch(indices: number[]) {
    const batchSlots = indices.map((i) => slots[i])
    const items = batchSlots.map((s) => toItem(s, history))
    const results = await postBatch(items, nextModel++)
    for (const r of results) {
      const at = Number(r?.n) - 1
      const slot = batchSlots[at]
      if (!slot || out.has(indices[at]) || !accept(slot, r, history, used)) continue
      used.add(normalizeSentence(r.sentence))
      out.set(indices[at], {
        id: `fresh-${slot.rule.id}-${Math.random().toString(36).slice(2, 8)}`,
        ruleId: slot.rule.id,
        kind: slot.kind,
        sentence: r.sentence,
        fix: slot.kind === 'broken' ? r.fix : undefined,
        note: r.note,
        part: slot.part,
        options: pickOptionsPreferStarted(slot.rule),
      })
    }
    onProgress?.(out.size, slots.length)
  }

  async function runAll(indices: number[]) {
    const batches: number[][] = []
    for (let i = 0; i < indices.length; i += BATCH_SIZE) batches.push(indices.slice(i, i + BATCH_SIZE))
    let next = 0
    const worker = async () => {
      while (next < batches.length) await runBatch(batches[next++])
    }
    await Promise.all(Array.from({ length: Math.min(concurrency, batches.length) }, worker))
  }

  await runAll(slots.map((_, i) => i))
  const missing = slots.map((_, i) => i).filter((i) => !out.has(i))
  if (missing.length > 0 && Date.now() - startedAt < TOP_UP_WITHIN_MS) await runAll(missing)

  // remember what was written so the next session steers away from it
  for (const [i, q] of out) {
    const id = slots[i].rule.id
    history[id] = [...(history[id] ?? []), q.sentence].slice(-HISTORY_PER_RULE)
  }
  if (out.size > 0) saveHistory(history)

  return shuffle([...out.values()])
}

// ─── Rule Lab check ──────────────────────────────────────────────────────────

export const RULE_CHECK_SIZE = 5
const EXTRA_PER_KIND = 2

/**
 * The Rule Lab check after reading a rule: `count` sentences the AI writes now, about this rule only, never the lesson's
 * own examples. Two or three break the rule, the rest follow it, so "always say correct" cannot pass. If the AI is
 * unreachable or comes back short, the lesson's sentences fill the gap and `fromLesson` says how many.
 */
export async function generateRuleCheck(rule: GrammarRule, count = RULE_CHECK_SIZE): Promise<{ questions: CheckQuestion[]; fromLesson: number }> {
  const broken = Math.random() < 0.5 ? Math.ceil(count / 2) : Math.floor(count / 2)
  // two spare sentences of each kind, because the server drops any whose answer its check does not confirm
  const ask = (kind: FreshSlot['kind'], n: number) => Array.from({ length: n + EXTRA_PER_KIND }, () => ({ rule, kind }))
  const written = await generateFreshQuestions(shuffle([...ask('broken', broken), ...ask('illustrates', count - broken)]))
  const wrong = written.filter((q) => q.kind === 'broken')
  const right = written.filter((q) => q.kind !== 'broken')
  // the planned mix where possible, otherwise whatever came back
  const keepWrong = Math.min(wrong.length, Math.max(broken, count - right.length))
  const picked = [...wrong.slice(0, keepWrong), ...right.slice(0, count - keepWrong)]
  const fresh: CheckQuestion[] = picked.map((q) => ({
    id: q.id,
    sentence: q.sentence,
    isCorrect: q.kind !== 'broken',
    fix: q.fix,
    note: q.note,
    part: q.part,
  }))
  const fill = buildRuleCheck(rule, count).slice(0, Math.max(0, count - fresh.length))
  return { questions: shuffle([...fresh, ...fill]), fromLesson: fill.length }
}

// ─── Mistake or Not? ─────────────────────────────────────────────────────────

export interface MistakeQuestion {
  id: string
  ruleId: number
  sentence: string
  hasMistake: boolean
  /** The corrected sentence, when it has a mistake. */
  fix?: string
  /** Why it is right or wrong (AI sentences only; book sentences fall back to the rule's summary). */
  note?: string
  part?: RulePart
  fromBook: boolean
}

/** Enough parallel batches for 20 questions plus spares in one wave. */
const MISTAKE_CONCURRENCY = 7

/** Rules in the order to ask about them: every rule in the pool once (shuffled) before any repeats. */
function cycleRules(pool: GrammarRule[], count: number): GrammarRule[] {
  const out: GrammarRule[] = []
  while (out.length < count) out.push(...shuffle(pool).slice(0, count - out.length))
  return out
}

/** The book's own sentences for these rules, used only to fill a gap the AI left. */
function bookQuestions(pool: GrammarRule[]): { broken: MistakeQuestion[]; correct: MistakeQuestion[] } {
  const broken: MistakeQuestion[] = []
  const correct: MistakeQuestion[] = []
  for (const r of pool) {
    r.pairs.forEach((p, i) => {
      broken.push({ id: `book-${r.id}-w${i}`, ruleId: r.id, sentence: p.wrong, hasMistake: true, fix: p.right, fromBook: true })
      correct.push({ id: `book-${r.id}-r${i}`, ruleId: r.id, sentence: p.right, hasMistake: false, fromBook: true })
    })
    r.correct.forEach((c, i) => correct.push({ id: `book-${r.id}-c${i}`, ruleId: r.id, sentence: c, hasMistake: false, fromBook: true }))
  }
  return { broken: shuffle(broken), correct: shuffle(correct) }
}

/**
 * "Mistake or Not?": `count` sentences written now by the AI for rules in `pool`, at the chosen difficulty, about half with
 * one mistake. Each answer key is confirmed by the server's separate check. A few spare sentences are asked for because the
 * check drops some; if the AI still comes back short, the book's sentences for the same rules fill the gap.
 */
export async function generateMistakeQuestions(
  pool: GrammarRule[],
  count: number,
  difficulty: Difficulty,
  onProgress?: (done: number, total: number) => void,
): Promise<{ questions: MistakeQuestion[]; fromBook: number }> {
  if (pool.length === 0) return { questions: [], fromBook: 0 }
  const breakable = pool.some((r) => r.pairs.length > 0)
  const wantBroken = breakable ? (Math.random() < 0.5 ? Math.ceil(count / 2) : Math.floor(count / 2)) : 0
  const spare = Math.max(2, Math.ceil(count / 4))
  const rules = cycleRules(pool, count + spare)
  // rules without a book mistake are only ever shown correctly used, as in Fresh Sentences
  let brokenLeft = wantBroken + Math.ceil(spare / 2)
  const slots: FreshSlot[] = rules.map((rule) => {
    const kind: FreshSlot['kind'] = brokenLeft > 0 && rule.pairs.length > 0 ? 'broken' : 'illustrates'
    if (kind === 'broken') brokenLeft--
    return { rule, kind, difficulty }
  })
  const written = await generateFreshQuestions(shuffle(slots), (done) => onProgress?.(Math.min(done, count), count), MISTAKE_CONCURRENCY)

  const toQ = (q: SpotQuestion): MistakeQuestion => ({ id: q.id, ruleId: q.ruleId, sentence: q.sentence, hasMistake: q.kind === 'broken', fix: q.fix, note: q.note, part: q.part, fromBook: false })
  const wrong = written.filter((q) => q.kind === 'broken').map(toQ)
  const right = written.filter((q) => q.kind !== 'broken').map(toQ)
  const keepWrong = Math.min(wrong.length, Math.max(wantBroken, count - right.length))
  const picked = [...wrong.slice(0, keepWrong), ...right.slice(0, count - keepWrong)]

  // fill from the book, keeping the mix near half and half
  const book = bookQuestions(pool)
  const used = new Set(picked.map((q) => normalizeSentence(q.sentence)))
  let fromBook = 0
  while (picked.length < count) {
    const needWrong = picked.filter((q) => q.hasMistake).length < wantBroken
    const from = needWrong && book.broken.length > 0 ? book.broken : book.correct.length > 0 ? book.correct : book.broken
    const next = from.shift()
    if (!next) break
    if (used.has(normalizeSentence(next.sentence))) continue
    used.add(normalizeSentence(next.sentence))
    picked.push(next)
    fromBook++
  }
  return { questions: shuffle(picked), fromBook }
}
