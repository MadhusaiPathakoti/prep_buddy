// How practice questions get into the existing Quant bank and favourites. There is no separate bank or favourites list for the
// arithmetic chapters: a question the person keeps is added to the shared Quant bank (once: duplicates are detected and reuse the
// question that is already there), and a favourite is a star on that bank question, shown in the usual Question Bank.
import { getFavouriteMap, toggleFavouriteQuestion } from '../qbank/userData'
import { loadIndex, rememberAddedQuestion } from '../qbank/store'
import { questionKeyOf } from './bankKey'
import type { PracticeQuestion } from './chapters'
import { addPracticeToBank, type PracticeAddOutcome, type PracticeSetRef } from './practiceApi'

/** What happened to one question when it was sent to the bank. */
export type BankStatus = 'added' | 'existing' | 'outdated' | 'full'

export interface BankOutcome {
  /** Questions now known to be in the bank: practice index → bank question id. */
  ids: Map<number, { id: string; status: BankStatus }>
  /** Set when the request itself failed (sign-in needed, server busy…): nothing in `ids` for the questions it covered. */
  failure?: Exclude<PracticeAddOutcome, { kind: 'ok' }>
}

/** Which of these questions are already in the bank, by the bank's own duplicate key: practice index → bank id. Needs no sign-in. */
export async function findInBank(questions: PracticeQuestion[]): Promise<Map<number, string>> {
  const found = new Map<number, string>()
  let known: Set<string>
  try {
    known = new Set((await loadIndex()).map((e) => e.id))
  } catch {
    return found
  }
  const keys = await Promise.all(questions.map((q) => questionKeyOf(q.stem, q.options)))
  keys.forEach((key, i) => {
    if (known.has(key)) found.set(questions[i].index, key)
  })
  return found
}

/**
 * Makes sure each question is in the bank. Those already there are reused as they are; the rest are sent to the server, which
 * re-creates and checks them (and skips any that turn out to be duplicates). Needs a signed-in, verified account only when
 * something has to be added.
 */
export async function ensureInBank(set: PracticeSetRef, questions: PracticeQuestion[]): Promise<BankOutcome> {
  const ids = new Map<number, { id: string; status: BankStatus }>()
  const already = await findInBank(questions)
  for (const [index, id] of already) ids.set(index, { id, status: 'existing' })
  const toAdd = questions.filter((q) => !already.has(q.index))
  if (toAdd.length === 0) return { ids }

  const outcome = await addPracticeToBank(set, toAdd.map((q) => ({ index: q.index, stem: q.stem })))
  if (outcome.kind !== 'ok') return { ids, failure: outcome }
  for (const r of outcome.results) {
    if (r.status === 'added' && r.id) {
      if (r.entry && r.question) rememberAddedQuestion(r.entry, r.question)
      ids.set(r.index, { id: r.id, status: 'added' })
    } else if ((r.status === 'duplicate' || r.status === 'similar') && r.id) {
      ids.set(r.index, { id: r.id, status: 'existing' })
    } else if (r.status === 'outdated' || r.status === 'full') {
      ids.set(r.index, { id: '', status: r.status })
    }
  }
  return { ids }
}

/** Stars a bank question (does nothing if it is already starred). Returns the updated favourites. */
export function addFavourite(id: string) {
  const current = getFavouriteMap()
  return current.has(id) ? current : toggleFavouriteQuestion(id, current)
}

/** Un-stars a bank question (does nothing if it is not starred). */
export function removeFavourite(id: string) {
  const current = getFavouriteMap()
  return current.has(id) ? toggleFavouriteQuestion(id, current) : current
}
