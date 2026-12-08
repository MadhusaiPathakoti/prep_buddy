import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import HowToPlay from '../../components/timepass/HowToPlay'
import KenKenDemo from '../../components/timepass/demos/KenKenDemo'
import { KENKEN_LEVELS, KENKEN_LEVEL_LABEL, KENKEN_SIZES, OP_SYMBOL, generateKenKen, type KenKenLevel, type KenKenSize } from '../../lib/timepass/kenken'
import { clearGame, getBestTime, loadGame, recordSolved, saveGame, type SavedKenKen } from '../../lib/timepass/kenkenStore'

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

const SIZE_HINT: Record<KenKenSize, string> = { 4: 'Warm-up', 5: 'Standard', 6: 'Challenge' }
const LEVEL_HINT: Record<KenKenLevel, string> = { easy: 'Add and subtract', medium: 'Adds multiplying', hard: 'Adds dividing' }
const BOARD_MAX: Record<KenKenSize, string> = { 4: 'max-w-[22rem]', 5: 'max-w-[26rem]', 6: 'max-w-[30rem]' }
const CELL_TEXT: Record<KenKenSize, string> = { 4: 'text-4xl', 5: 'text-3xl', 6: 'text-2xl sm:text-3xl' }
const CAGE_TEXT: Record<KenKenSize, string> = { 4: 'text-sm', 5: 'text-xs sm:text-sm', 6: 'text-[10px] sm:text-xs' }
const NOTE_TEXT: Record<KenKenSize, string> = { 4: 'text-[11px]', 5: 'text-[10px]', 6: 'text-[9px] sm:text-[11px]' }
const PAD_COLS: Record<KenKenSize, string> = { 4: 'grid-cols-4', 5: 'grid-cols-5', 6: 'grid-cols-6' }

interface Snapshot {
  values: number[]
  notes: number[]
}

export default function KenKen() {
  const [game, setGame] = useState<SavedKenKen | null>(null)
  const [saved, setSaved] = useState<SavedKenKen | null>(() => {
    const g = loadGame()
    return g && !g.done ? g : null
  })
  const [pickSize, setPickSize] = useState<KenKenSize>(5)
  const [pickLevel, setPickLevel] = useState<KenKenLevel>('easy')
  const [generating, setGenerating] = useState(false)

  const start = () => {
    setGenerating(true)
    // let the "Making your puzzle…" state paint before the generator runs
    window.setTimeout(() => {
      const p = generateKenKen(pickSize, pickLevel)
      const fresh: SavedKenKen = {
        size: p.size,
        level: p.level,
        cageOf: p.cageOf,
        cages: p.cages,
        solution: p.solution,
        // one-cell cages are simply given
        values: p.solution.map((v, i) => (p.cages[p.cageOf[i]].cells.length === 1 ? v : 0)),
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
      <h1 className="mb-1 mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">KenKen</h1>
      <p className="mb-4 text-slate-500 dark:text-slate-400">Also called Calcudoku: Sudoku with arithmetic. Every puzzle has exactly one solution you can reach by logic alone.</p>

      <div className="mb-6">
        <h2 className="mb-2 font-bold text-slate-900 dark:text-slate-100">Watch a sample play</h2>
        <KenKenDemo />
      </div>

      <div className="mb-6 rounded-3xl bg-white p-5 text-sm text-slate-600 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700">
        <h2 className="mb-2 font-bold text-slate-900 dark:text-slate-100">How to play</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            Fill the grid so every row and column holds each digit from <b>1 to the grid size</b> exactly once.
          </li>
          <li>
            The thick lines mark <b>cages</b>. The small label shows a target and an operation, and the digits in that cage must make the target: <b>12×</b> means they multiply to 12,{' '}
            <b>7+</b> means they add to 7. <b>3−</b> (difference) and <b>2÷</b> (quotient) cages always have two cells.
          </li>
          <li>A digit can repeat inside a cage as long as the cells are not in the same row or column. A cage with no label is just a given digit.</li>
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
              {saved.size}×{saved.size} · {KENKEN_LEVEL_LABEL[saved.level]} · {fmt(saved.elapsed)} played
            </span>
          </span>
          <span className="font-semibold">Resume →</span>
        </button>
      )}

      <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">Board size</h2>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {KENKEN_SIZES.map((s) => (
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
          {KENKEN_LEVELS.map((l) => (
            <button
              key={l}
              onClick={() => setPickLevel(l)}
              className={`rounded-2xl px-3 py-3 text-center transition ${
                pickLevel === l ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600'
              }`}
            >
              <span className="block text-lg font-bold">{KENKEN_LEVEL_LABEL[l]}</span>
              <span className={`text-xs ${pickLevel === l ? 'text-indigo-100' : 'text-slate-400 dark:text-slate-400'}`}>{LEVEL_HINT[l]}</span>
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

function Board({ initial, onExit }: { initial: SavedKenKen; onExit: () => void }) {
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

  const given = useMemo(() => initial.cageOf.map((ci) => initial.cages[ci].cells.length === 1), [initial.cageOf, initial.cages])
  const selCage = selected !== null ? initial.cageOf[selected] : -1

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

  const solved = useCallback((vals: number[]) => vals.every((v, i) => v === initial.solution[i]), [initial.solution])

  // fills `digit` into `cell`, clears its notes and strikes the digit out of the notes of its row and column
  const place = useCallback(
    (cell: number, digit: number, vals: number[], nts: number[]) => {
      const nextVals = vals.slice()
      const nextNotes = nts.slice()
      nextVals[cell] = digit
      nextNotes[cell] = 0
      const bit = 1 << (digit - 1)
      const r = Math.floor(cell / n)
      const c = cell % n
      for (let k = 0; k < n; k++) {
        nextNotes[r * n + k] &= ~bit
        nextNotes[k * n + c] &= ~bit
      }
      return { nextVals, nextNotes }
    },
    [n],
  )

  const enter = useCallback(
    (digit: number) => {
      if (done || paused || selected === null || given[selected]) return
      if (notesMode && values[selected] !== 0) return
      pushHistory(values, notes)
      if (notesMode) {
        const next = notes.slice()
        next[selected] ^= 1 << (digit - 1)
        setNotes(next)
        return
      }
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
    [done, paused, selected, given, notesMode, values, notes, initial.solution, place, finish, elapsed, pushHistory, solved],
  )

  const erase = useCallback(() => {
    if (done || paused || selected === null || given[selected]) return
    if (values[selected] === 0 && notes[selected] === 0) return
    pushHistory(values, notes)
    const v = values.slice()
    const nt = notes.slice()
    v[selected] = 0
    nt[selected] = 0
    setValues(v)
    setNotes(nt)
  }, [done, paused, selected, given, values, notes, pushHistory])

  const undo = useCallback(() => {
    if (done || paused) return
    const last = history.current.pop()
    if (!last) return
    setValues(last.values)
    setNotes(last.notes)
  }, [done, paused])

  const hint = useCallback(() => {
    if (done || paused) return
    let cell = selected !== null && !given[selected] && values[selected] !== initial.solution[selected] ? selected : -1
    if (cell === -1) cell = values.findIndex((v, i) => v !== initial.solution[i])
    if (cell === -1) return
    pushHistory(values, notes)
    const { nextVals, nextNotes } = place(cell, initial.solution[cell], values, notes)
    setSelected(cell)
    setValues(nextVals)
    setNotes(nextNotes)
    setHints((h) => h + 1)
    if (solved(nextVals)) finish(elapsed)
  }, [done, paused, selected, given, values, notes, initial.solution, place, finish, elapsed, pushHistory, solved])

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
      if (/^[1-9]$/.test(k) && Number(k) <= n) {
        enter(Number(k))
      } else if (k === 'Backspace' || k === 'Delete' || k === '0') {
        erase()
      } else if (k.toLowerCase() === 'n') {
        setNotesMode((m) => !m)
      } else if (k.toLowerCase() === 'h') {
        hint()
      } else if (k.startsWith('Arrow') && !done && !paused) {
        e.preventDefault()
        setSelected((s) => {
          if (s === null) return 0
          const r = Math.floor(s / n)
          const c = s % n
          if (k === 'ArrowUp') return Math.max(0, r - 1) * n + c
          if (k === 'ArrowDown') return Math.min(n - 1, r + 1) * n + c
          if (k === 'ArrowLeft') return r * n + Math.max(0, c - 1)
          return r * n + Math.min(n - 1, c + 1)
        })
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [n, enter, erase, undo, hint, done, paused])

  const remaining = useMemo(() => {
    const left = new Array<number>(n + 1).fill(n)
    values.forEach((v, i) => {
      if (v !== 0 && v === initial.solution[i]) left[v]--
    })
    return left
  }, [values, initial.solution, n])

  const selectedValue = selected !== null ? values[selected] : 0
  const newGame = () => {
    clearGame()
    onExit()
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-6">
      <div className="flex items-center justify-between">
        <button onClick={onExit} className="text-sm text-slate-400 hover:text-slate-600 dark:text-slate-500">
          ← KenKen menu
        </button>
        <span className="flex items-center gap-3">
          <HowToPlay title="How to play KenKen" onOpenChange={setPaused}>
            <KenKenDemo />
          </HowToPlay>
          <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
            {n}×{n} · {KENKEN_LEVEL_LABEL[initial.level]}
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
          aria-label="KenKen board"
          className="grid overflow-hidden rounded-xl border-2 border-slate-800 bg-white dark:border-slate-300 dark:bg-slate-800"
          style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}
        >
          {values.map((v, i) => {
            const r = Math.floor(i / n)
            const c = i % n
            const ci = initial.cageOf[i]
            const cage = initial.cages[ci]
            const wrong = v !== 0 && v !== initial.solution[i]
            const isSel = selected === i
            const sameDigit = selectedValue !== 0 && v === selectedValue && !isSel
            const isGiven = given[i]
            let bg = 'bg-white dark:bg-slate-800'
            if (isSel) bg = 'bg-indigo-200 dark:bg-indigo-500/40'
            else if (wrong) bg = 'bg-rose-100 dark:bg-rose-500/20'
            else if (sameDigit) bg = 'bg-indigo-100 dark:bg-indigo-500/25'
            else if (ci === selCage) bg = 'bg-indigo-50 dark:bg-indigo-500/10'
            else if (selected !== null && (Math.floor(selected / n) === r || selected % n === c)) bg = 'bg-slate-100 dark:bg-slate-700/40'
            const color = wrong ? 'text-rose-600 dark:text-rose-400' : isGiven ? 'font-extrabold text-slate-900 dark:text-slate-100' : 'font-semibold text-indigo-600 dark:text-indigo-300'
            const edgeRight = c < n - 1 && initial.cageOf[i + 1] !== ci
            const edgeBottom = r < n - 1 && initial.cageOf[i + n] !== ci
            return (
              <button
                key={i}
                role="gridcell"
                aria-label={`Row ${r + 1} column ${c + 1}${v ? `, ${v}` : ', empty'}${isGiven ? ', given' : `, cage ${cage.target}${OP_SYMBOL[cage.op]}`}`}
                aria-selected={isSel}
                onClick={() => setSelected(i)}
                className={`relative flex aspect-square items-center justify-center border border-slate-200 dark:border-slate-700 ${bg} ${color} ${CELL_TEXT[n]} ${paused ? 'text-transparent' : ''} outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500`}
              >
                {edgeRight && <span aria-hidden="true" className="pointer-events-none absolute -right-[1.5px] top-0 z-10 h-full w-[3px] bg-slate-800 dark:bg-slate-300" />}
                {edgeBottom && <span aria-hidden="true" className="pointer-events-none absolute -bottom-[1.5px] left-0 z-10 h-[3px] w-full bg-slate-800 dark:bg-slate-300" />}
                {!isGiven && cage.cells[0] === i && !paused && (
                  <span className={`absolute left-[6%] top-[4%] z-20 font-bold leading-none text-slate-700 dark:text-slate-200 ${CAGE_TEXT[n]}`}>
                    {cage.target}
                    {OP_SYMBOL[cage.op]}
                  </span>
                )}
                {v !== 0 ? (
                  v
                ) : notes[i] !== 0 ? (
                  <span className={`mt-3 grid h-[75%] w-full ${n === 4 ? 'grid-cols-2' : 'grid-cols-3'} place-items-center p-px leading-none text-slate-500 dark:text-slate-400 ${NOTE_TEXT[n]}`}>
                    {Array.from({ length: n }, (_, d) => (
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
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 rounded-xl bg-white dark:bg-slate-900">
            <p className="text-lg font-bold text-slate-700 dark:text-slate-200">Paused</p>
            <button onClick={() => setPaused(false)} className="rounded-2xl bg-indigo-600 px-6 py-2 font-bold text-white hover:bg-indigo-700">
              Resume
            </button>
          </div>
        )}
      </div>

      {done ? (
        <div className="mx-auto mt-6 max-w-[30rem] rounded-3xl bg-emerald-50 p-6 text-center ring-1 ring-emerald-200 dark:bg-emerald-500/10 dark:ring-emerald-500/30">
          <p className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-300">Solved! 🎉</p>
          <p className="mt-1 text-slate-600 dark:text-slate-300">
            {fmt(elapsed)} · {mistakes} {mistakes === 1 ? 'mistake' : 'mistakes'} · {hints} {hints === 1 ? 'hint' : 'hints'}
          </p>
          {newBest && (
            <p className="mt-1 text-sm font-semibold text-amber-600 dark:text-amber-400">
              New best time for {n}×{n} {KENKEN_LEVEL_LABEL[initial.level]}!
            </p>
          )}
          <button onClick={newGame} className="mt-4 rounded-2xl bg-indigo-600 px-6 py-2.5 font-bold text-white hover:bg-indigo-700">
            Play another
          </button>
        </div>
      ) : (
        <div className="mx-auto mt-4 max-w-[30rem]">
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
          <div className={`mt-3 grid gap-1.5 ${PAD_COLS[n]}`}>
            {Array.from({ length: n }, (_, d) => d + 1).map((d) => (
              <button
                key={d}
                onClick={() => enter(d)}
                disabled={remaining[d] === 0}
                aria-label={`Enter ${d}, ${remaining[d]} left`}
                className="flex flex-col items-center rounded-xl bg-indigo-50 py-2 text-xl font-bold text-indigo-700 hover:bg-indigo-100 disabled:opacity-30 dark:bg-indigo-500/10 dark:text-indigo-300 dark:hover:bg-indigo-500/20"
              >
                {d}
                <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500">{remaining[d]}</span>
              </button>
            ))}
          </div>
          <p className="mt-3 text-center text-xs text-slate-400 dark:text-slate-500">Keys: 1–{n} enter · arrows move · Backspace erase · N notes · H hint · Ctrl+Z undo</p>
        </div>
      )}
    </div>
  )
}
