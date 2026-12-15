import { createLearnStore } from '../dailyLearn'
import type { BookConfig } from './books'

// Questions the player has marked as learnt: question id -> ISO time. Kept in the same kind of store as the word banks
// (prepbuddy:<bankKey>:learn), so it is synced across devices like theirs.

export type LearntMap = Record<string, string>
/** Which questions a list or quiz uses: all of them, only the ones still to learn, or only the learnt ones. */
export type LearntFilter = 'all' | 'new' | 'learnt'

export function getLearnt(book: BookConfig): LearntMap {
  return createLearnStore(book.bankKey).getProgress().learned
}

/** Marks a question learnt, or takes it back out, and returns the updated map. */
export function toggleLearnt(book: BookConfig, id: string): LearntMap {
  const store = createLearnStore(book.bankKey)
  return (store.getProgress().learned[id] ? store.unmarkLearned(id) : store.markLearned(id)).learned
}

export function matchesLearnt(learnt: LearntMap, id: string, filter: LearntFilter): boolean {
  return filter === 'all' || !!learnt[id] === (filter === 'learnt')
}

/** The filter in a page's ?learnt= parameter. */
export function learntFilterOf(params: URLSearchParams): LearntFilter {
  const v = params.get('learnt')
  return v === '1' ? 'learnt' : v === '0' ? 'new' : 'all'
}

export function learntParam(filter: LearntFilter): string | null {
  return filter === 'learnt' ? '1' : filter === 'new' ? '0' : null
}
