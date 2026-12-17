// "Which of I, II and III fit the blank?" cloze questions (mains style), built from the bundled passages.
import { CLOZE_STATEMENT_PASSAGES, type ClozeStatementBlank, type ClozeStatementPassage } from '../data/clozeStatements'
import type { ClozeRawBlank, ClozeRawPassage } from './clozeTestApi'
import { comboOptions, shuffle } from './comboOptions'

const SEEN_KEY = 'prepbuddy:cloze-statement:seen'
export const CLOZE_STATEMENT_PASSAGE_COUNT = CLOZE_STATEMENT_PASSAGES.length
export const ROMAN = ['I', 'II', 'III']

export function toRawBlank(blank: ClozeStatementBlank, random: () => number = Math.random): ClozeRawBlank {
  return { ...comboOptions(blank.words.map((w) => w.fits), ROMAN, random), explanation: blank.grammar, statement: blank }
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
