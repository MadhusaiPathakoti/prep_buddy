import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import HowToPlay from '../../components/timepass/HowToPlay'
import KakuroDemo from '../../components/timepass/demos/KakuroDemo'
import { KAKURO_LEVELS, KAKURO_LEVEL_LABEL, KAKURO_SIZES, combos, generateKakuro, runsOf, type KakuroLevel, type KakuroRun, type KakuroSize } from '../../lib/timepass/kakuro'
import { clearGame, getBestTime, loadGame, recordSolved, saveGame, type SavedKakuro } from '../../lib/timepass/kakuroStore'

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

const SIZE_HINT: Record<KakuroSize, string> = { 5: 'Warm-up', 7: 'Standard', 9: 'Challenge' }
const BOARD_MAX: Record<KakuroSize, string> = { 5: 'max-w-[22rem]', 7: 'max-w-[28rem]', 9: 'max-w-[32rem]' }
const CELL_TEXT: Record<KakuroSize, string> = { 5: 'text-3xl', 7: 'text-2xl', 9: 'text-xl sm:text-2xl' }
const CLUE_TEXT: Record<KakuroSize, string> = { 5: 'text-sm', 7: 'text-xs sm:text-sm', 9: 'text-[10px] sm:text-xs' }
const NOTE_TEXT: Record<KakuroSize, string> = { 5: 'text-[11px]', 7: 'text-[10px]', 9: 'text-[8px] sm:text-[10px]' }

interface Snapshot {
  values: number[]
  notes: number[]
}

export default function Kakuro() {
  const [game, setGame] = useState<SavedKakuro | null>(null)
  const [saved, setSaved] = useState<SavedKakuro | null>(() => {
    const g = loadGame()
    return g && !g.done ? g : null
  })
  const [pickSize, setPickSize] = useState<KakuroSize>(7)
  const [pickLevel, setPickLevel] = useState<KakuroLevel>('easy')
  const [generating, setGenerating] = useState(false)

  const start = () => {
    setGenerating(true)
    // let the "Making your puzzle…" state paint before the generator runs (up to about a second on the big boards)
    window.setTimeout(() => {
      const p = generateKakuro(pickSize, pickLevel)
      const fresh: SavedKakuro = {
        size: p.size,
        level: p.level,
        white: p.white,
        across: p.across,
        down: p.down,
        solution: p.solution,
        givens: p.givens,
        values: p.solution.map((v, i) => (p.givens[i] ? v : 0)),
        notes: new Array(p.solution.length).fill(0),
        elapsed: 0,
        mistakes: 0,
        hints: 0,
        done: false,
      }
      saveGame(fresh)
      setSaved(null)
      setGame(fresh)
      setGenerating(false)
    }, 30)
  }

  if (game) {
    return (
      <Board
        initial={game}
        onExit={() => {
          const g = loadGame()
          setSaved(g && !g.done ? g : null)
          setGame(null)
        }}
      />
    )
  }

  const best = getBestTime(pickSize, pickLevel)
  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <Link to="/timepass" className="text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600">
        ← Timepass
      </Link>
      <h1 className="mb-1 mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">Kakuro</h1>
      <p className="mb-4 text-slate-500 dark:text-slate-400">A crossword of sums. Every puzzle has exactly one solution you can reach by logic alone.</p>

      <div className="mb-6">
        <h2 className="mb-2 font-bold text-slate-900 dark:text-slate-100">Watch a sample play</h2>
        <KakuroDemo />
      </div>

      <div className="mb-6 rounded-3xl bg-white p-5 text-sm text-slate-600 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700">
        <h2 className="mb-2 font-bold text-slate-900 dark:text-slate-100">How to play</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            Fill each white cell with a digit from <b>1 to 9</b>.
          </li>
          <li>
            A number in the <b>top right</b> of a black cell is the total of the run of cells to its <b>right</b>. One in the <b>bottom left</b> is the total of the run <b>below</b>.
          </li>
          <li>
            A digit can&apos;t repeat inside a run. Select a cell to see which digit sets can make its totals.
          </li>
        </ul>
      </div>

      {saved && (
        <button
          onClick={() => setGame(saved)}
          className="mb-6 flex w-full items-center justify-between rounded-3xl bg-indigo-600 p-5 text-left text-white shadow-sm transition hover:bg-indigo-700"
        >
          <span>
            <span className="block text-lg font-bold">Continue your game</span>
            <span className="text-sm text-indigo-100">
              {saved.size}×{saved.size} · {KAKURO_LEVEL_LABEL[saved.level]} · {fmt(saved.elapsed)} played
            </span>
          </span>
          <span className="font-semibold">Resume →</span>
        </button>
      )}

      <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">Board size</h2>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {KAKURO_SIZES.map((s) => (
            <button
              key={s}
              onClick={() => setPickSize(s)}
              className={`rounded-2xl px-3 py-3 text-center transition ${
                pickSize === s ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600'
              }`}
            >
              <span className="block text-lg font-bold">
                {s}×{s}
              </span>
              <span className={`text-xs ${pickSize === s ? 'text-indigo-100' : 'text-slate-400 dark:text-slate-400'}`}>{SIZE_HINT[s]}</span>
            </button>
          ))}
        </div>

        <h2 className="mt-5 text-sm font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">Difficulty</h2>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {KAKURO_LEVELS.map((l) => (
            <button
              key={l}
              onClick={() => setPickLevel(l)}
              className={`rounded-2xl px-3 py-3 text-center transition ${
                pickLevel === l ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600'
              }`}
            >
              <span className="block text-lg font-bold">{KAKURO_LEVEL_LABEL[l]}</span>
              <span className={`text-xs ${pickLevel === l ? 'text-indigo-100' : 'text-slate-400 dark:text-slate-400'}`}>
                {l === 'easy' ? 'Short runs, more digits given' : l === 'medium' ? 'Longer runs' : 'Longest runs'}
              </span>
            </button>
          ))}
        </div>

        <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">{best !== null ? `Your best here: ${fmt(best)}` : 'No best time here yet.'}</p>
        <button
          onClick={start}
          disabled={generating}
          className="mt-4 w-full rounded-2xl bg-indigo-600 py-3 text-lg font-bold text-white transition hover:bg-indigo-700 disabled:opacity-60"
        >
          {generating ? 'Making your puzzle…' : saved ? 'Start a new game' : 'Start'}
        </button>
        {saved && <p className="mt-2 text-center text-xs text-slate-400 dark:text-slate-500">Starting a new game replaces the one you can continue.</p>}
      </div>
    </div>
  )
}

function Board({ initial, onExit }: { initial: SavedKakuro; onExit: () => void }) {
  const n = initial.size
  const [values, setValues] = useState(initial.values)
  const [notes, setNotes] = useState(initial.notes)
  const [elapsed, setElapsed] = useState(initial.elapsed)
  const [mistakes, setMistakes] = useState(initial.mistakes)
  const [hints, setHints] = useState(initial.hints)
  const [done, setDone] = useState(initial.done)
  const [selected, setSelected] = useState<number | null>(null)
  const [notesMode, setNotesMode] = useState(false)
  const [paused, setPaused] = useState(false)
  const [newBest, setNewBest] = useState(false)
  const history = useRef<Snapshot[]>([])
  const recorded = useRef(false)

  const runs = useMemo(() => runsOf(n, initial.white), [n, initial.white])
  const clueOf = useCallback((run: KakuroRun) => (run.dir === 'across' ? initial.across[run.clueCell] : initial.down[run.clueCell]), [initial.across, initial.down])
  // the across run and the down run through every white cell
  const runsAt = useMemo(() => {
    const m = new Map<number, KakuroRun[]>()
    for (const run of runs) for (const c of run.cells) m.set(c, [...(m.get(c) ?? []), run])
    return m
  }, [runs])
  const selRuns = useMemo(() => (selected !== null ? (runsAt.get(selected) ?? []) : []), [selected, runsAt])
  const inSelRun = useMemo(() => new Set(selRuns.flatMap((r) => r.cells)), [selRuns])

  // timer: counts only while the tab is visible and the game is neither paused nor finished
  useEffect(() => {
    if (done || paused) return
    const id = window.setInterval(() => {
      if (!document.hidden) setElapsed((e) => e + 1)
    }, 1000)
    return () => window.clearInterval(id)
  }, [done, paused])

  // save on every change so closing the tab never loses the game
  useEffect(() => {
    saveGame({ ...initial, values, notes, elapsed, mistakes, hints, done })
  }, [initial, values, notes, elapsed, mistakes, hints, done])

  const finish = useCallback(
    (seconds: number) => {
      setDone(true)
      if (!recorded.current) {
        recorded.current = true
        setNewBest(recordSolved(n, initial.level, seconds))
      }
    },
    [n, initial.level],
  )

  const pushHistory = useCallback((vals: number[], nts: number[]) => {
    history.current.push({ values: vals.slice(), notes: nts.slice() })
    if (history.current.length > 300) history.current.shift()
  }, [])

  const solved = (vals: number[]) => vals.every((v, i) => v === initial.solution[i])

  // fills `digit` into `cell`, clears its notes and strikes the digit out of the notes of every cell sharing a run with it
  const place = useCallback(
    (cell: number, digit: number, vals: number[], nts: number[]) => {
      const nextVals = vals.slice()
      const nextNotes = nts.slice()
      nextVals[cell] = digit
      nextNotes[cell] = 0
      const bit = 1 << (digit - 1)
      for (const run of runsAt.get(cell) ?? []) for (const c of run.cells) nextNotes[c] &= ~bit
      return { nextVals, nextNotes }
    },
    [runsAt],
  )

  const editable = (cell: number | null): cell is number => cell !== null && initial.white[cell] && !initial.givens[cell]

  const enter = useCallback(
    (digit: number) => {
      if (done || paused || !editable(selected)) return
      if (notesMode) {
        if (values[selected] !== 0) return
        pushHistory(values, notes)
        const next = notes.slice()
        next[selected] ^= 1 << (digit - 1)
        setNotes(next)
        return
      }
      pushHistory(values, notes)
      if (values[selected] === digit) {
        const v = values.slice()
        v[selected] = 0
        setValues(v)
        return
      }
      const { nextVals, nextNotes } = place(selected, digit, values, notes)
      setValues(nextVals)
      setNotes(nextNotes)
      if (digit !== initial.solution[selected]) setMistakes((m) => m + 1)
      else if (solved(nextVals)) finish(elapsed)
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [done, paused, selected, notesMode, values, notes, initial.solution, initial.white, initial.givens, place, finish, elapsed, pushHistory],
  )

  const erase = useCallback(() => {
    if (done || paused || !editable(selected)) return
    if (values[selected] === 0 && notes[selected] === 0) return
    pushHistory(values, notes)
    const v = values.slice()
    const nt = notes.slice()
    v[selected] = 0
    nt[selected] = 0
    setValues(v)
    setNotes(nt)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done, paused, selected, values, notes, initial.white, initial.givens, pushHistory])

  const undo = useCallback(() => {
    if (done || paused) return
    const last = history.current.pop()
    if (!last) return
    setValues(last.values)
    setNotes(last.notes)
  }, [done, paused])

  const hint = useCallback(() => {
    if (done || paused) return
    let cell = editable(selected) && values[selected] !== initial.solution[selected] ? selected : -1
    if (cell === -1) cell = values.findIndex((v, i) => initial.white[i] && v !== initial.solution[i])
    if (cell === -1) return
    pushHistory(values, notes)
    const { nextVals, nextNotes } = place(cell, initial.solution[cell], values, notes)
    setSelected(cell)
    setValues(nextVals)
    setNotes(nextNotes)
    setHints((h) => h + 1)
    if (solved(nextVals)) finish(elapsed)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done, paused, selected, values, notes, initial.solution, initial.white, initial.givens, place, finish, elapsed, pushHistory])

  /** Moves the selection to the next white cell in a direction, skipping black cells; stays put if there is none. */
  const move = useCallback(
    (k: string) => {
      setSelected((s) => {
        if (s === null) return initial.white.indexOf(true)
        const dr = k === 'ArrowUp' ? -1 : k === 'ArrowDown' ? 1 : 0
        const dc = k === 'ArrowLeft' ? -1 : k === 'ArrowRight' ? 1 : 0
        let r = Math.floor(s / n) + dr
        let c = (s % n) + dc
        while (r >= 0 && c >= 0 && r < n && c < n) {
          if (initial.white[r * n + c]) return r * n + c
          r += dr
          c += dc
        }
        return s
      })
    },
    [initial.white, n],
  )

  // keyboard: digits, arrows, backspace/delete, N for notes, Ctrl+Z for undo, H for hint
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
          e.preventDefault()
          undo()
        }
        return
      }
      const k = e.key
      if (/^[1-9]$/.test(k)) enter(Number(k))
      else if (k === 'Backspace' || k === 'Delete' || k === '0') erase()
      else if (k.toLowerCase() === 'n') setNotesMode((m) => !m)
      else if (k.toLowerCase() === 'h') hint()
      else if (k.startsWith('Arrow') && !done && !paused) {
        e.preventDefault()
        move(k)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [enter, erase, undo, hint, move, done, paused])

  const selectedValue = selected !== null ? values[selected] : 0
  const newGame = () => {
    clearGame()
    onExit()
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-6">
      <div className="flex items-center justify-between">
        <button onClick={onExit} className="text-sm text-slate-400 hover:text-slate-600 dark:text-slate-500">
          ← Kakuro menu
        </button>
        <span className="flex items-center gap-3">
          <HowToPlay title="How to play Kakuro" onOpenChange={setPaused}>
            <KakuroDemo />
          </HowToPlay>
          <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
            {n}×{n} · {KAKURO_LEVEL_LABEL[initial.level]}
          </span>
        </span>
      </div>

      <div className="mb-3 mt-3 flex items-center justify-between text-sm">
        <span className="rounded-full bg-white px-3 py-1 font-mono font-semibold text-slate-700 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700">⏱ {fmt(elapsed)}</span>
        <span className="text-slate-500 dark:text-slate-400">
          Mistakes <b className={mistakes ? 'text-rose-600 dark:text-rose-400' : 'text-slate-700 dark:text-slate-200'}>{mistakes}</b> · Hints <b className="text-slate-700 dark:text-slate-200">{hints}</b>
        </span>
        <button
          onClick={() => setPaused(true)}
          disabled={done}
          className="rounded-full bg-white px-3 py-1 font-semibold text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 disabled:opacity-40 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700"
        >
          Pause
        </button>
      </div>

      <div className={`relative mx-auto w-full ${BOARD_MAX[n]}`}>
        <div
          role="grid"
          aria-label="Kakuro board"
          className="grid overflow-hidden rounded-xl border-2 border-slate-800 bg-slate-800 dark:border-slate-300 dark:bg-slate-950"
          style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}
        >
          {values.map((v, i) => {
            const r = Math.floor(i / n)
            const c = i % n
            if (!initial.white[i]) {
              const a = initial.across[i]
              const d = initial.down[i]
              return (
                <div
                  key={i}
                  role="gridcell"
                  aria-label={`Black cell${a ? `, across ${a}` : ''}${d ? `, down ${d}` : ''}`}
                  className="relative aspect-square bg-slate-700 dark:bg-slate-900"
                >
                  {(a > 0 || d > 0) && (
                    <>
                      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                        <line x1="0" y1="0" x2="100" y2="100" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" className="text-slate-400 dark:text-slate-500" />
                      </svg>
                      {a > 0 && <span className={`absolute right-[8%] top-[6%] font-semibold leading-none text-slate-100 ${CLUE_TEXT[n]}`}>{a}</span>}
                      {d > 0 && <span className={`absolute bottom-[6%] left-[8%] font-semibold leading-none text-slate-100 ${CLUE_TEXT[n]}`}>{d}</span>}
                    </>
                  )}
                </div>
              )
            }
            const wrong = v !== 0 && v !== initial.solution[i]
            const isSel = selected === i
            const given = initial.givens[i]
            const sameDigit = selectedValue !== 0 && v === selectedValue && !isSel
            let bg = 'bg-white dark:bg-slate-800'
            if (isSel) bg = 'bg-indigo-200 dark:bg-indigo-500/40'
            else if (wrong) bg = 'bg-rose-100 dark:bg-rose-500/20'
            else if (sameDigit) bg = 'bg-indigo-100 dark:bg-indigo-500/25'
            else if (inSelRun.has(i)) bg = 'bg-indigo-50 dark:bg-indigo-500/10'
            const color = wrong ? 'text-rose-600 dark:text-rose-400' : given ? 'font-extrabold text-slate-900 dark:text-slate-100' : 'font-semibold text-indigo-600 dark:text-indigo-300'
            return (
              <button
                key={i}
                role="gridcell"
                aria-label={`Row ${r + 1} column ${c + 1}${v ? `, ${v}` : ', empty'}${given ? ', given' : ''}`}
                aria-selected={isSel}
                onClick={() => setSelected(i)}
                className={`relative flex aspect-square items-center justify-center border border-slate-300 dark:border-slate-600 ${bg} ${color} ${CELL_TEXT[n]} ${paused ? 'text-transparent' : ''} outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500`}
              >
                {v !== 0 ? (
                  v
                ) : notes[i] !== 0 ? (
                  <span className={`grid h-full w-full grid-cols-3 place-items-center p-px leading-none text-slate-500 dark:text-slate-400 ${NOTE_TEXT[n]}`}>
                    {Array.from({ length: 9 }, (_, d) => (
                      <span key={d} className={notes[i] & (1 << d) ? '' : 'invisible'}>
                        {d + 1}
                      </span>
                    ))}
                  </span>
                ) : null}
              </button>
            )
          })}
        </div>

        {paused && !done && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-xl bg-white dark:bg-slate-900">
            <p className="text-lg font-bold text-slate-700 dark:text-slate-200">Paused</p>
            <button onClick={() => setPaused(false)} className="rounded-2xl bg-indigo-600 px-6 py-2 font-bold text-white hover:bg-indigo-700">
              Resume
            </button>
          </div>
        )}
      </div>

      {done ? (
        <div className="mx-auto mt-6 max-w-[32rem] rounded-3xl bg-emerald-50 p-6 text-center ring-1 ring-emerald-200 dark:bg-emerald-500/10 dark:ring-emerald-500/30">
          <p className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-300">Solved! 🎉</p>
          <p className="mt-1 text-slate-600 dark:text-slate-300">
            {fmt(elapsed)} · {mistakes} {mistakes === 1 ? 'mistake' : 'mistakes'} · {hints} {hints === 1 ? 'hint' : 'hints'}
          </p>
          {newBest && (
            <p className="mt-1 text-sm font-semibold text-amber-600 dark:text-amber-400">
              New best time for {n}×{n} {KAKURO_LEVEL_LABEL[initial.level]}!
            </p>
          )}
          <button onClick={newGame} className="mt-4 rounded-2xl bg-indigo-600 px-6 py-2.5 font-bold text-white hover:bg-indigo-700">
            Play another
          </button>
        </div>
      ) : (
        <div className="mx-auto mt-4 max-w-[32rem]">
          <ComboPanel runs={selRuns} values={values} clueOf={clueOf} paused={paused} />
          <div className="grid grid-cols-4 gap-2 text-sm font-semibold">
            <button onClick={undo} className="rounded-xl bg-white py-2 text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700 dark:hover:bg-slate-700">
              ↶ Undo
            </button>
            <button onClick={erase} className="rounded-xl bg-white py-2 text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700 dark:hover:bg-slate-700">
              ⌫ Erase
            </button>
            <button
              onClick={() => setNotesMode((m) => !m)}
              aria-pressed={notesMode}
              className={`rounded-xl py-2 ring-1 ${notesMode ? 'bg-indigo-600 text-white ring-indigo-600' : 'bg-white text-slate-700 ring-slate-200 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700 dark:hover:bg-slate-700'}`}
            >
              ✎ Notes {notesMode ? 'on' : 'off'}
            </button>
            <button onClick={hint} className="rounded-xl bg-white py-2 text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700 dark:hover:bg-slate-700">
              💡 Hint
            </button>
          </div>
          <div className="mt-3 grid grid-cols-9 gap-1.5">
            {Array.from({ length: 9 }, (_, d) => d + 1).map((d) => (
              <button
                key={d}
                onClick={() => enter(d)}
                aria-label={`Enter ${d}`}
                className="rounded-xl bg-indigo-50 py-2.5 text-xl font-bold text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-300 dark:hover:bg-indigo-500/20"
              >
                {d}
              </button>
            ))}
          </div>
          <p className="mt-3 text-center text-xs text-slate-400 dark:text-slate-500">Keys: 1–9 enter · arrows move · Backspace erase · N notes · H hint · Ctrl+Z undo</p>
        </div>
      )}
    </div>
  )
}

/** For the selected cell: each of its two runs with the digit sets that can make the total, narrowed by digits already in the run. */
function ComboPanel({ runs, values, clueOf, paused }: { runs: KakuroRun[]; values: number[]; clueOf: (run: KakuroRun) => number; paused: boolean }) {
  if (paused) return null
  if (runs.length === 0) {
    return <p className="mb-3 rounded-2xl bg-white px-4 py-3 text-center text-sm text-slate-400 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-500 dark:ring-slate-700">Select a white cell to see which digits can make its totals.</p>
  }
  return (
    <div className="mb-3 space-y-2 rounded-2xl bg-white px-4 py-3 text-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
      {runs.map((run) => {
        const sum = clueOf(run)
        const placed = run.cells.map((c) => values[c]).filter((v) => v !== 0)
        const sets = combos(sum, run.cells.length).filter((set) => placed.every((d) => set.includes(d)))
        return (
          <div key={`${run.dir}-${run.clueCell}`} className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              {run.dir === 'across' ? '→' : '↓'} {sum} in {run.cells.length}
            </span>
            {sets.length === 0 ? (
              <span className="text-rose-600 dark:text-rose-400">no set fits: a digit in this run is wrong</span>
            ) : (
              sets.map((set) => (
                <span key={set.join('')} className="rounded-full bg-indigo-50 px-2 py-0.5 font-mono text-xs text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300">
                  {set.join('+')}
                </span>
              ))
            )}
          </div>
        )
      })}
    </div>
  )
}
