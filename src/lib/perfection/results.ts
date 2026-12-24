import { nextResult, type AskedItem, type DayResult } from '../checklist/results'
import { createLearnStore } from '../dailyLearn'

// How each Perfection Vocab day's games went, and which days are marked as learnt. Kept in localStorage under keys the
// account sync already carries (`prepbuddy:<bank>:stats`, `prepbuddy:<bank>:learn`), so they follow the user from device
// to device and survive uploading the day's PDF again.

const KEY = 'prepbuddy:perfection:stats'

export function getPvResults(): Record<string, DayResult> {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) ?? '{}') as unknown
    return data && typeof data === 'object' && !Array.isArray(data) ? (data as Record<string, DayResult>) : {}
  } catch {
    return {}
  }
}

function save(results: Record<string, DayResult>) {
  try {
    localStorage.setItem(KEY, JSON.stringify(results))
  } catch {
    /* storage unavailable: the game still works, it is just not remembered */
  }
}

/** Records a finished game against every day it asked about. `scored`: the game was about one day alone. */
export function recordPvGame(asked: AskedItem[], scored: boolean, at = new Date().toISOString()) {
  const results = getPvResults()
  for (const date of new Set(asked.map((a) => a.date))) results[date] = nextResult(results[date], asked.filter((a) => a.date === date), at, scored)
  save(results)
}

export function forgetPvDay(date: string) {
  const results = getPvResults()
  delete results[date]
  save(results)
}

const learnt = createLearnStore('perfection')

export const getPvLearnt = (): Record<string, string> => learnt.getProgress().learned

export const setPvLearnt = (date: string, on: boolean): Record<string, string> => (on ? learnt.markLearned(date) : learnt.unmarkLearned(date)).learned
