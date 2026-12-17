// "Which of I, II and III fit the blank?" cloze questions (mains style), built from the bundled passages.
import { CLOZE_STATEMENT_PASSAGES, type ClozeStatementBlank, type ClozeStatementPassage } from '../data/clozeStatements'
import type { ClozeRawBlank, ClozeRawPassage } from './clozeTestApi'

const SEEN_KEY = 'prepbuddy:cloze-statement:seen'
export const CLOZE_STATEMENT_PASSAGE_COUNT = CLOZE_STATEMENT_PASSAGES.length
export const ROMAN = ['I', 'II', 'III']

/** Every possible answer in the order exams print them; `fits` lists the positions of the words that fit. */
const COMBOS: { label: string; fits: number[] }[] = [
  { label: 'Only I', fits: [0] },
  { label: 'Only II', fits: [1] },
  { label: 'Only III', fits: [2] },
  { label: 'Both I and II', fits: [0, 1] },
  { label: 'Both I and III', fits: [0, 2] },
  { label: 'Both II and III', fits: [1, 2] },
  { label: 'All I, II and III', fits: [0, 1, 2] },
  { label: 'None of the above', fits: [] },
]
const ALWAYS_SHOWN = ['All I, II and III', 'None of the above']

function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** Five options in exam order: the key, "All", "None", and others picked at random. */
export function toRawBlank(blank: ClozeStatementBlank, random: () => number = Math.random): ClozeRawBlank {
  const key = blank.words.flatMap((w, i) => (w.fits ? [i] : [])).join()
  const correct = COMBOS.find((c) => c.fits.join() === key)!
  const chosen = new Set([correct.label, ...ALWAYS_SHOWN])
  for (const c of shuffle(COMBOS, random)) {
    if (chosen.size >= 5) break
    chosen.add(c.label)
  }
  const options = COMBOS.filter((c) => chosen.has(c.label)).map((c) => c.label)
  return { options, correctIndex: options.indexOf(correct.label), explanation: blank.grammar, statement: blank }
}

/** The closing line of a solution, up to "making (b) correct". */
export function conclusion(blank: ClozeStatementBlank): string {
  const fitting = blank.words.filter((w) => w.fits).map((w) => `“${w.text}”`)
  if (fitting.length === 0) return `Thus, none of the three is right here (the correct word is “${blank.fill}”)`
  if (fitting.length === 1) return `Thus, only ${fitting[0]} is right in both grammar and meaning`
  return `Thus, ${fitting.slice(0, -1).join(', ')} and ${fitting[fitting.length - 1]} are right in both grammar and meaning`
}

/** Passages not played yet come first; once all have been played, the ones played longest ago come round again. */
export function orderPassages(
  passages: readonly ClozeStatementPassage[],
  seen: readonly string[],
  random: () => number = Math.random,
): ClozeStatementPassage[] {
  return shuffle(passages, random).sort((a, b) => seen.indexOf(a.id) - seen.indexOf(b.id))
}

function readSeen(): string[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(SEEN_KEY) ?? '[]')
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : []
  } catch {
    return []
  }
}

export function pickStatementPassages(passageCount: number): ClozeRawPassage[] {
  const seen = readSeen()
  const picked = orderPassages(CLOZE_STATEMENT_PASSAGES, seen).slice(0, passageCount)
  const ids = picked.map((p) => p.id)
  try {
    localStorage.setItem(SEEN_KEY, JSON.stringify([...seen.filter((id) => !ids.includes(id)), ...ids]))
  } catch {
    // storage full or blocked: passages may simply repeat sooner
  }
  return picked.map((p) => ({ topic: p.topic, paragraph: p.paragraph, blanks: p.blanks.map((b) => toRawBlank(b)) }))
}
