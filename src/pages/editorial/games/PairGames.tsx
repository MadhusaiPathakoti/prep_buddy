import { useCallback, useState } from 'react'
import { formatTime } from '../../../lib/format'
import { shuffle } from '../../../lib/generators'
import type { BankEntry } from '../../../lib/editorial/banks'
import type { MatchMode, Pair } from '../../../lib/editorial/games'
import { GameBar, Progress, type Outcome } from './common'
import { useElapsed } from './useElapsed'
import type { Finished } from './TypedGames'

type Picture = (e: BankEntry) => string | undefined

const keyOf = (p: Pair) => `${p.entry.date}|${p.entry.key}`

/** What a pair's right-hand side shows: its text, or its picture. */
function Value({ pair, mode, picture, small = false }: { pair: Pair; mode: MatchMode; picture: Picture; small?: boolean }) {
  if (mode === 'picture') {
    const src = picture(pair.entry)
    return src ? <img src={src} alt="" className={['mx-auto rounded-lg object-cover', small ? 'h-16 w-16 sm:h-20 sm:w-20' : 'h-full w-full'].join(' ')} /> : <span>?</span>
  }
  return <span>{pair.value}</span>
}

const tile = (state: 'idle' | 'picked' | 'done' | 'wrong') =>
  [
    'w-full rounded-xl border-2 px-3 py-3 text-left text-sm transition',
    state === 'done'
      ? 'border-emerald-300 bg-emerald-50 dark:border-emerald-500/40 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 opacity-60'
      : state === 'wrong'
        ? 'border-rose-400 bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-300'
        : state === 'picked'
          ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-500/15 text-indigo-900 dark:text-indigo-100'
          : 'border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900/30 text-slate-800 dark:text-slate-200 hover:border-indigo-300',
  ].join(' ')

// ---- Match the Following --------------------------------------------------------------------------------------------

export function MatchGame({ rounds, mode, picture, onQuit, onDone }: { rounds: Pair[][]; mode: MatchMode; picture: Picture; onQuit: () => void; onDone: (f: Finished) => void }) {
  const [r, setR] = useState(0)
  const [left, setLeft] = useState(() => shuffle(rounds[0]))
  const [right, setRight] = useState(() => shuffle(rounds[0]))
  const [pickL, setPickL] = useState<string | null>(null)
  const [pickR, setPickR] = useState<string | null>(null)
  const [matched, setMatched] = useState<Set<string>>(new Set())
  const [flash, setFlash] = useState<{ l: string; r: string } | null>(null)
  const [missed, setMissed] = useState<Set<string>>(new Set())
  const [mistakes, setMistakes] = useState(0)
  const [outcomes, setOutcomes] = useState<Outcome[]>([])
  const [start] = useState(() => Date.now())
  const [elapsed, setElapsed] = useState(0)
  const tick = useCallback((ms: number) => setElapsed(ms), [])
  useElapsed(start, false, tick)
  const total = rounds.reduce((n, x) => n + x.length, 0)
  /** With pictures, both columns get the same height so each row lines up. */
  const tall = mode === 'picture' ? 'flex h-20 items-center sm:h-24' : ''

  function attempt(l: string, rv: string) {
    const pair = rounds[r].find((p) => keyOf(p) === l)!
    setPickL(null)
    setPickR(null)
    if (keyOf(pair) === rv) {
      const done = new Set(matched).add(l)
      setMatched(done)
      const all = [...outcomes, { entry: pair.entry, right: !missed.has(l) }]
      setOutcomes(all)
      if (done.size === rounds[r].length)
        setTimeout(() => {
          if (r + 1 >= rounds.length) return onDone({ outcomes: all, timeMs: Date.now() - start, score: all.filter((o) => o.right).length })
          setR(r + 1)
          setLeft(shuffle(rounds[r + 1]))
          setRight(shuffle(rounds[r + 1]))
          setMatched(new Set())
        }, 450)
    } else {
      setMistakes((m) => m + 1)
      setMissed((m) => new Set(m).add(l).add(rv))
      setFlash({ l, r: rv })
      setTimeout(() => setFlash(null), 500)
    }
  }

  const clickLeft = (k: string) => {
    if (matched.has(k) || flash) return
    if (pickR) attempt(k, pickR)
    else setPickL(pickL === k ? null : k)
  }
  const clickRight = (k: string) => {
    if (matched.has(k) || flash) return
    if (pickL) attempt(pickL, k)
    else setPickR(pickR === k ? null : k)
  }

  return (
    <div>
      <GameBar onQuit={onQuit} middle={`Match · round ${r + 1} / ${rounds.length}`} right={`${formatTime(elapsed)} · ✕ ${mistakes}`} />
      <Progress value={outcomes.length / total} />
      <p className="mb-4 text-center text-sm text-slate-500 dark:text-slate-400">Tap a word, then its {mode}.</p>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          {left.map((p) => {
            const k = keyOf(p)
            return (
              <button key={k} onClick={() => clickLeft(k)} disabled={matched.has(k)} className={`${tile(matched.has(k) ? 'done' : flash?.l === k ? 'wrong' : pickL === k ? 'picked' : 'idle')} ${tall} font-semibold`}>
                {p.entry.term}
              </button>
            )
          })}
        </div>
        <div className="space-y-2">
          {right.map((p) => {
            const k = keyOf(p)
            return (
              <button key={k} onClick={() => clickRight(k)} disabled={matched.has(k)} className={`${tile(matched.has(k) ? 'done' : flash?.r === k ? 'wrong' : pickR === k ? 'picked' : 'idle')} ${mode === 'picture' ? `${tall} p-1` : ''}`}>
                <Value pair={p} mode={mode} picture={picture} />
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

// ---- Memory Flip ----------------------------------------------------------------------------------------------------

interface Tile {
  id: string
  pair: Pair
  side: 'term' | 'value'
}

export function MemoryGame({ pairs, mode, picture, onQuit, onDone }: { pairs: Pair[]; mode: MatchMode; picture: Picture; onQuit: () => void; onDone: (f: Finished & { moves: number }) => void }) {
  const [tiles] = useState<Tile[]>(() => shuffle(pairs.flatMap((p) => [{ id: `${keyOf(p)}#t`, pair: p, side: 'term' as const }, { id: `${keyOf(p)}#v`, pair: p, side: 'value' as const }])))
  const [open, setOpen] = useState<string[]>([])
  const [found, setFound] = useState<Set<string>>(new Set())
  /** Tiles turned up before the current move. */
  const [seen, setSeen] = useState<Set<string>>(new Set())
  /** Pairs missed although their partner tile had been seen already: the ones to practise. */
  const [slips, setSlips] = useState<Set<string>>(new Set())
  const [moves, setMoves] = useState(0)
  const [start] = useState(() => Date.now())
  const [elapsed, setElapsed] = useState(0)
  const tick = useCallback((ms: number) => setElapsed(ms), [])
  useElapsed(start, false, tick)

  function flip(t: Tile) {
    if (open.length === 2 || open.includes(t.id) || found.has(keyOf(t.pair))) return
    const next = [...open, t.id]
    setOpen(next)
    if (next.length < 2) return
    setMoves((m) => m + 1)
    const [a, b] = next.map((id) => tiles.find((x) => x.id === id)!)
    setSeen((x) => new Set(x).add(a.id).add(b.id))
    if (keyOf(a.pair) === keyOf(b.pair)) {
      const done = new Set(found).add(keyOf(a.pair))
      setFound(done)
      setOpen([])
      if (done.size === pairs.length) {
        const outcomes = pairs.map((p) => ({ entry: p.entry, right: !slips.has(keyOf(p)) }))
        setTimeout(() => onDone({ outcomes, timeMs: Date.now() - start, score: outcomes.filter((o) => o.right).length, moves: moves + 1 }), 600)
      }
    } else {
      // the first tile's partner was already on show once: it could have been found
      const partner = a.id.endsWith('#t') ? `${keyOf(a.pair)}#v` : `${keyOf(a.pair)}#t`
      if (seen.has(partner)) setSlips((x) => new Set(x).add(keyOf(a.pair)))
      setTimeout(() => setOpen([]), 1100)
    }
  }

  const cols = pairs.length * 2 <= 12 ? 'grid-cols-3 sm:grid-cols-4' : 'grid-cols-4 sm:grid-cols-5'
  return (
    <div>
      <GameBar onQuit={onQuit} middle={`Memory Flip · ${found.size} / ${pairs.length} pairs`} right={`${moves} ${moves === 1 ? 'move' : 'moves'} · ${formatTime(elapsed)}`} />
      <Progress value={found.size / pairs.length} />
      <div className={`grid gap-2 sm:gap-3 ${cols}`}>
        {tiles.map((t) => {
          const isFound = found.has(keyOf(t.pair))
          const isOpen = isFound || open.includes(t.id)
          return (
            <button
              key={t.id}
              onClick={() => flip(t)}
              aria-label={isOpen ? (t.side === 'term' ? t.pair.entry.term : `${mode} card`) : 'Hidden tile'}
              className={[
                'flex aspect-[4/5] sm:aspect-[5/4] items-center justify-center rounded-2xl border-2 p-1.5 text-center text-xs font-semibold leading-snug transition sm:text-sm',
                isFound
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-200'
                  : isOpen
                    ? 'border-indigo-400 bg-white text-slate-900 dark:bg-slate-800 dark:text-slate-100'
                    : 'border-indigo-200 bg-gradient-to-br from-indigo-500 to-violet-500 text-white hover:brightness-110 dark:border-indigo-500/40',
              ].join(' ')}
            >
              {isOpen ? t.side === 'term' ? <span className="text-sm font-bold sm:text-base">{t.pair.entry.term}</span> : <span className={mode === 'meaning' ? 'line-clamp-6 text-[11px] font-normal sm:text-xs' : ''}><Value pair={t.pair} mode={mode} picture={picture} small /></span> : <span aria-hidden className="text-2xl">?</span>}
            </button>
          )
        })}
      </div>
    </div>
  )
}
