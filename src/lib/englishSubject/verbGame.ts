// Verb Forms game: the right form of a sentence from data/verbForms.ts is kept or replaced by a wrong one. No AI needed.
//   prepbuddy:verb-forms:learn   verb id -> when it was marked as learnt
//   prepbuddy:verb-forms:stats   verb id -> how the last game went for it
import type { ChooseQuestion } from '../../data/englishSubject/types'
import { VERB_FORMS, type VerbEntry } from '../../data/verbForms'
import { createLearnStore } from '../dailyLearn'
import type { Round } from './game'
import { shuffle } from './session'

export const VERB_TOPIC = 'verb-forms'
export const VERB_GAME_ID = 'verb-forms'
export type VerbMode = 'judge' | 'fill' | 'forms' | 'mixed'
export type Slot = 'past' | 'third'
export const verbStore = createLearnStore(VERB_GAME_ID)
const STATS_KEY = `prepbuddy:${VERB_GAME_ID}:stats`

type Stats = Record<string, { at: string; ok: boolean }>
export function loadVerbStats(): Stats {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(STATS_KEY) ?? '{}')
    return data && typeof data === 'object' && !Array.isArray(data) ? (data as Stats) : {}
  } catch {
    return {}
  }
}

/** Remembers a finished game: a verb is weak when any of its rounds was missed. */
export function recordVerbGame(rounds: Round[], right: boolean[]): void {
  const stats = loadVerbStats()
  const at = new Date().toISOString()
  const idOf = (r: Round) => r.id.split('|')[0]
  const weak = new Set(rounds.filter((_, i) => !right[i]).map(idOf))
  for (const r of rounds) stats[idOf(r)] = { at, ok: !weak.has(idOf(r)) }
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats))
  } catch {
    // storage unavailable or full: missed verbs just do not come first next time
  }
}

export const threeForms = (v: VerbEntry) => `${v.base} – ${v.past} – ${v.third}`
export const nameOf = (v: VerbEntry) => (v.sense ? `${v.base} (${v.sense})` : v.base)
/** Every form accepted in this place. */
const accepted = (v: VerbEntry, slot: Slot) => (slot === 'past' ? [v.past, ...(v.alsoPast ?? [])] : [v.third, ...(v.alsoThird ?? [])])

/** Wrong forms people really use here: the other form first, then the made-up or look-alike ones. */
export function temptingForms(v: VerbEntry, slot: Slot): string[] {
  const ok = accepted(v, slot)
  return [...new Set([slot === 'past' ? v.third : v.past, ...v.bad])].filter((f) => !ok.includes(f))
}

const sForm = (base: string) => (/[^aeiou]y$/.test(base) ? `${base.slice(0, -1)}ies` : /(s|sh|ch|x|z|o)$/.test(base) ? `${base}es` : `${base}s`)

/** Up to three wrong options for a gap; the plain and -s forms fill up when there are too few tempting ones. */
export function wrongForms(v: VerbEntry, slot: Slot): string[] {
  const ok = accepted(v, slot)
  return [...new Set([...shuffle(temptingForms(v, slot)), ...[v.base, sForm(v.base)].filter((f) => !ok.includes(f))])].slice(0, 3)
}

/** Wrong sets of three forms, written like the right one. */
export function wrongRows(v: VerbEntry): string[] {
  const pastOk = accepted(v, 'past')
  const thirdOk = accepted(v, 'third')
  const rows = [v.past, ...temptingForms(v, 'past')].flatMap((p) => [v.third, ...temptingForms(v, 'third')].filter((t) => !pastOk.includes(p) || !thirdOk.includes(t)).map((t) => `${v.base} – ${p} – ${t}`))
  if (!pastOk.includes(v.third)) rows.push(`${v.base} – ${v.third} – ${v.past}`) // the two forms exchanged
  return shuffle([...new Set(rows)]).slice(0, 3)
}

export const fillIn = (example: string, form: string) => example.replace(/\[[^\]]+\]/, form)
const exampleOf = (v: VerbEntry, slot: Slot) => (slot === 'past' ? v.pastExample : v.thirdExample)
const reason = (v: VerbEntry, slot: Slot) =>
  `${v.sense ? `${nameOf(v)}: ` : ''}${threeForms(v)}. ${slot === 'past' ? 'There is no helping verb and the time is past, so use the past form' : 'After has, have or had, use the third form'}: "${slot === 'past' ? v.past : v.third}".${v.note ? ` ${v.note}` : ''}`

function choice(id: string, v: VerbEntry, stem: string, right: string, wrong: string[], why: string): Round {
  const options = shuffle([right, ...wrong])
  const answer = options.indexOf(right)
  const q: ChooseQuestion = { id, kind: 'choose', rule: v.group, stem, options, answer, why }
  return { kind: 'exam', id, topicId: VERB_TOPIC, ruleId: v.group, generated: true, item: { q, topicId: VERB_TOPIC, options, answer } }
}

function makeRound(v: VerbEntry, slot: Slot, kind: Exclude<VerbMode, 'mixed'>): Round {
  const id = `${v.id}|${slot}|${kind}`
  if (kind === 'forms') return choice(id, v, `Which are the right three forms of "${v.base}"?\nMeaning: ${v.meaning}`, threeForms(v), wrongRows(v), `${v.sense ? `${nameOf(v)}: ` : ''}${threeForms(v)}.${v.note ? ` ${v.note}` : ''}`)
  const right = slot === 'past' ? v.past : v.third
  const example = exampleOf(v, slot)
  if (kind === 'fill') return choice(id, v, `${fillIn(example, '______')}\nVerb: ${nameOf(v)}`, right, wrongForms(v, slot), reason(v, slot))
  const isRight = Math.random() < 0.5
  const good = fillIn(example, right)
  const bad = fillIn(example, shuffle(temptingForms(v, slot))[0])
  return { kind: 'judge', id, topicId: VERB_TOPIC, ruleId: v.group, sentence: isRight ? good : bad, isRight, pair: [bad, good, reason(v, slot)] }
}

const slotsOf = (v: VerbEntry) => (['past', 'third'] as Slot[]).filter((s) => temptingForms(v, s).length)
/** Verbs the game can ask: those with at least one form that is surely wrong. */
export const PLAYABLE = VERB_FORMS.filter((v) => slotsOf(v).length)

/** Each verb comes once before any comes twice; missed last time first, then never asked. */
export function buildVerbGame(verbs: VerbEntry[], mode: VerbMode, count: number, stats: Stats = loadVerbStats()): Round[] {
  const rank = (id: string) => (!stats[id] ? 1 : stats[id].ok ? 2 : 0)
  const queue = shuffle(verbs.filter((v) => slotsOf(v).length)).sort((a, b) => rank(a.id) - rank(b.id))
  const slots = new Map(queue.map((v) => [v.id, shuffle(slotsOf(v))]))
  const out: Round[] = []
  const kinds = ['judge', 'fill', 'judge', 'forms'] as const
  for (let turn = 0; turn < 2; turn++) {
    for (const v of queue) {
      const slot = slots.get(v.id)?.[turn]
      // the question about all three forms is the same for both places, so it is asked once
      if (!slot || out.length >= count || (mode === 'forms' && turn)) continue
      const kind = mode === 'mixed' ? kinds[out.length % kinds.length] : mode
      out.push(makeRound(v, slot, kind))
    }
  }
  return shuffle(out)
}
