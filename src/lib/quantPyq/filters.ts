import type { EntryStat } from '../bankStudy'
import { isFavoritedWithin, type FavoriteMap } from '../favorites'
import { PYQ_TOPICS, type PyqQuestion } from './types'

export type PyqShow = '' | 'fav' | 'learnt' | 'unlearnt' | 'wrong'

export const SHOW_OPTIONS: { id: PyqShow; label: string }[] = [
  { id: '', label: 'All' },
  { id: 'unlearnt', label: 'Not learnt yet' },
  { id: 'fav', label: '★ Favourites' },
  { id: 'learnt', label: '✓ Learnt' },
  { id: 'wrong', label: '✕ Got wrong last time' },
]

export interface PyqFilters {
  stage: string
  year: string
  topic: string
  show: PyqShow
  search: string
  /** Favourited / learnt within this many days; null = any time. */
  days: number | null
}

const DAY_MS = 24 * 60 * 60 * 1000

export function readFilters(params: URLSearchParams): Omit<PyqFilters, 'search' | 'days'> {
  const show = params.get('show') ?? ''
  return {
    stage: params.get('stage') ?? '',
    year: params.get('year') ?? '',
    topic: params.get('topic') ?? '',
    show: (['fav', 'learnt', 'unlearnt', 'wrong'].includes(show) ? show : '') as PyqShow,
  }
}

const groupOf = new Map(PYQ_TOPICS.map((t) => [t.id, t.group]))

export function filterPyq(
  bank: PyqQuestion[],
  f: PyqFilters,
  favorites: FavoriteMap,
  learned: Record<string, string>,
  stats: Record<string, EntryStat>,
): PyqQuestion[] {
  const needle = f.search.trim().toLowerCase()
  const list = bank.filter(
    (q) =>
      (!f.stage || q.stage === f.stage) &&
      (!f.year || String(q.year) === f.year) &&
      (!f.topic || q.topic === f.topic || groupOf.get(q.topic) === f.topic) &&
      (f.show !== 'fav' || isFavoritedWithin(favorites, q.id, f.days)) &&
      (f.show !== 'learnt' || (!!learned[q.id] && (f.days === null || Date.now() - new Date(learned[q.id]).getTime() <= f.days * DAY_MS))) &&
      (f.show !== 'unlearnt' || !learned[q.id]) &&
      (f.show !== 'wrong' || stats[q.id]?.last === 'wrong') &&
      (!needle || `${q.q}\n${q.options.join('\n')}\n${q.passage ?? ''}`.toLowerCase().includes(needle)),
  )
  if (f.show === 'fav') list.sort((a, b) => (favorites.get(b.id) ?? '').localeCompare(favorites.get(a.id) ?? ''))
  if (f.show === 'learnt') list.sort((a, b) => learned[b.id].localeCompare(learned[a.id]))
  return list
}
