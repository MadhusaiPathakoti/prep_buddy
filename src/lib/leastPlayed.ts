// Choosing questions from a fixed bank by what the player has already done with them.
import type { EntryStat } from './bankStudy'
import { shuffle } from './comboOptions'

export type PlaySource = 'all' | 'missed'
type Stats = Record<string, EntryStat>

export function playPool<T extends { id: string }>(bank: readonly T[], source: PlaySource, stats: Stats): readonly T[] {
  return source === 'missed' ? bank.filter((x) => stats[x.id]?.last === 'wrong') : bank
}

/** Items never played come first, then the ones missed last time, then the ones played longest ago. */
export function pickLeastPlayed<T extends { id: string }>(bank: readonly T[], source: PlaySource, stats: Stats, count: number, random: () => number = Math.random): T[] {
  const rank = (x: T) => (!stats[x.id] ? 0 : stats[x.id].last === 'wrong' ? 1 : 2)
  const at = (x: T) => Date.parse(stats[x.id]?.at ?? '') || 0
  const ordered = shuffle(playPool(bank, source, stats), random).sort((a, b) => rank(a) - rank(b) || at(a) - at(b))
  return shuffle(ordered.slice(0, count), random)
}
