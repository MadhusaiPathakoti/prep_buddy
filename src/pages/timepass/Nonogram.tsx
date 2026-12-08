import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import NonogramDemo from '../../components/timepass/demos/NonogramDemo'
import { Choice, Pill, PlayHeader, ResultCard, SetupPage } from '../../components/timepass/ui'
import { fmt, ghostBtn, primaryBtn } from '../../components/timepass/uiHelpers'
import {
  NONOGRAM_LEVELS, NONOGRAM_LEVEL_LABEL, NONOGRAM_SIZES, generateNonogram, hintFor, isSolved, lineDone, mistakes,
  type NonogramHint, type NonogramLevel, type NonogramSize, type PlayerCell,
} from '../../lib/timepass/nonogram'
import { getBestTime, recordSolved } from '../../lib/timepass/nonogramStore'

const SIZE_HINT: Record<NonogramSize, string> = { 5: 'Quick', 8: 'Standard', 10: 'Big' }
const LEVEL_HINT: Record<NonogramLevel, string> = { easy: 'Lots of clues to start', medium: 'A bit of thinking', hard: 'Long chains of logic' }
const BOARD_MAX: Record<NonogramSize, string> = { 5: 'max-w-[22rem]', 8: 'max-w-[26rem]', 10: 'max-w-[30rem]' }

interface Settings {
  size: NonogramSize
  level: NonogramLevel
  round: number
}

export default function Nonogram() {
  const [settings, setSettings] = useState<Settings | null>(null)
  const [size, setSize] = useState<NonogramSize>(5)
  const [level, setLevel] = useState<NonogramLevel>('easy')

  if (settings) {
    return <Game key={settings.round} size={settings.size} level={settings.level} onNext={() => setSettings({ ...settings, round: settings.round + 1 })} onExit={() => setSettings(null)} />
  }

  const best = getBestTime(size, level)
  return (
    <SetupPage
      title="Nonograms"
      intro="Also called Picross. Use the numbers to work out which squares to fill, and a hidden picture appears."
      demo={<NonogramDemo />}
      rules={
        <ul className="list-disc space-y-1 pl-5">
          <li>
            The numbers beside a row or column are the lengths of the runs of filled squares in it, in order. <b>3 1</b> means a run of three, a gap, then a run of one.
          </li>
          <li>Tap a square to fill it. Switch to ✕ mode (or right-click) to mark squares you know are empty. Drag to paint a whole line.</li>
          <li>A clue fades when its line is complete. The puzzle is done when your filled squares match every clue.</li>
          <li>Every puzzle can be solved by looking at one line at a time, so there is never a need to guess. Check shows your mistakes, and Hint points at a square you can work out.</li>
        </ul>
      }
    >
      <Choice title="Board size" first value={size} onChange={setSize} options={NONOGRAM_SIZES.map((s) => ({ value: s, label: `${s}×${s}`, hint: SIZE_HINT[s] }))} />
      <Choice title="Difficulty" value={level} onChange={setLevel} options={NONOGRAM_LEVELS.map((l) => ({ value: l, label: NONOGRAM_LEVEL_LABEL[l], hint: LEVEL_HINT[l] }))} />
      <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">{best !== null ? `Your best here: ${fmt(best)}` : 'No best time here yet.'}</p>
      <button onClick={() => setSettings({ size, level, round: 0 })} className={`${primaryBtn} mt-4`}>
        Start
      </button>
    </SetupPage>
  )
}

type Mode = 'fill' | 'mark'

interface Stroke {
  /** What the stroke paints: 1 fill, 2 ✕, 0 erase. */
  value: PlayerCell
  /** The state the first square had; an erase only clears squares in that same state. */
  from: PlayerCell
  start: number
  axis: 'row' | 'col' | null
  changed: boolean
}

function Game({ size, level, onNext, onExit }: { size: NonogramSize; level: NonogramLevel; onNext: () => void; onExit: () => void }) {
  const puzzle = useMemo(() => generateNonogram(size, level), [size, level])
  const total = size * size
  const [cells, setCellsState] = useState<PlayerCell[]>(() => new Array<PlayerCell>(total).fill(0))
  const live = useRef(cells)
  const [history, setHistory] = useState<PlayerCell[][]>([])
  const [mode, setMode] = useState<Mode>('fill')
  const [elapsed, setElapsed] = useState(0)
  const elapsedRef = useRef(0)
  const [hints, setHints] = useState(0)
  const [checks, setChecks] = useState(0)
  const [hint, setHint] = useState<NonogramHint | null>(null)
  const [flagged, setFlagged] = useState<number[]>([])
  const [note, setNote] = useState<string | null>(null)
  const [active, setActive] = useState<number | null>(null)
  const [newBest, setNewBest] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [gaveUp, setGaveUp] = useState(false)
  const stroke = useRef<Stroke | null>(null)
  const recorded = useRef(false)
  const cellRefs = useRef<(HTMLButtonElement | null)[]>([])
  const [focusCell, setFocusCell] = useState(0)

  const solved = isSolved(puzzle.solution, cells)
  const playing = !solved && !gaveUp
  const shown: PlayerCell[] = gaveUp ? puzzle.solution.map((s): PlayerCell => (s === 1 ? 1 : 0)) : cells

  useEffect(() => {
    elapsedRef.current = elapsed
  }, [elapsed])

  useEffect(() => {
    if (!playing || helpOpen) return
    const id = window.setInterval(() => {
      if (!document.hidden) setElapsed((e) => e + 1)
    }, 1000)
    return () => window.clearInterval(id)
  }, [playing, helpOpen])

  useEffect(() => {
    if (!hint && !note) return
    const t = window.setTimeout(() => {
      setHint(null)
      setNote(null)
    }, 3500)
    return () => window.clearTimeout(t)
  }, [hint, note])

  const setCells = (next: PlayerCell[]) => {
    live.current = next
    setCellsState(next)
    setFlagged([])
    setHint(null)
    setNote(null)
    if (!recorded.current && isSolved(puzzle.solution, next)) {
      recorded.current = true
      setNewBest(recordSolved(size, level, elapsedRef.current))
    }
  }

  const canPlay = () => playing && !helpOpen && !recorded.current

  const beginStroke = (cell: number, as: Mode) => {
    if (!canPlay()) return
    const from = live.current[cell]
    const paint: PlayerCell = as === 'fill' ? 1 : 2
    const value: PlayerCell = from === paint ? 0 : paint
    stroke.current = { value, from, start: cell, axis: null, changed: false }
    setHistory((h) => [...h, live.current])
    paintCell(cell)
  }

  const paintCell = (cell: number) => {
    const s = stroke.current
    if (!s || !canPlay()) return
    const r0 = Math.floor(s.start / size)
    const c0 = s.start % size
    const r = Math.floor(cell / size)
    const c = cell % size
    if (cell !== s.start) {
      if (!s.axis) {
        if (r === r0) s.axis = 'row'
        else if (c === c0) s.axis = 'col'
        else return
      }
      if (s.axis === 'row' ? r !== r0 : c !== c0) return
    }
    const cur = live.current[cell]
    // painting never overwrites the other kind of mark during a drag; erasing only clears squares like the one the stroke began on
    if (cell !== s.start) {
      if (s.value === 0) {
        if (cur !== s.from) return
      } else if (cur !== 0 && cur !== s.value) return
    }
    if (cur === s.value) return
    const next = live.current.slice()
    next[cell] = s.value
    s.changed = true
    setCells(next)
  }

  const endStroke = () => {
    const s = stroke.current
    stroke.current = null
    if (s && !s.changed) setHistory((h) => h.slice(0, -1))
  }

  const cellAt = (e: ReactPointerEvent): number | null => {
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-cell]')
    return el ? Number(el.getAttribute('data-cell')) : null
  }

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    const target = (e.target as HTMLElement).closest('[data-cell]')
    if (!target || (e.pointerType === 'mouse' && e.button !== 0 && e.button !== 2)) return
    const cell = Number(target.getAttribute('data-cell'))
    e.currentTarget.setPointerCapture(e.pointerId)
    setFocusCell(cell)
    setActive(cell)
    beginStroke(cell, e.button === 2 ? 'mark' : mode)
    cellRefs.current[cell]?.focus({ preventScroll: true })
  }
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const cell = cellAt(e)
    if (cell !== null) setActive(cell)
    if (stroke.current && cell !== null) paintCell(cell)
  }

  const undo = () => {
    if (!playing || !history.length) return
    const prev = history[history.length - 1]
    setHistory((h) => h.slice(0, -1))
    setCells(prev)
  }
  const clearAll = () => {
    if (!playing || !cells.some(Boolean)) return
    setHistory((h) => [...h, cells])
    setCells(new Array<PlayerCell>(total).fill(0))
  }
  const askHint = () => {
    if (!playing) return
    const h = hintFor(puzzle, cells)
    if (!h) return
    setHint(h)
    setHints((n) => n + 1)
  }
  const check = () => {
    if (!playing) return
    const bad = mistakes(puzzle.solution, cells)
    setChecks((n) => n + 1)
    setFlagged(bad)
    setNote(bad.length ? `${bad.length} ${bad.length === 1 ? 'square is' : 'squares are'} wrong (outlined in red).` : 'No mistakes so far ✓')
  }

  // keyboard: arrows move, Space/Enter fills (via the button's own click), X marks, Backspace clears, Ctrl+Z undoes
  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (helpOpen) return
    const k = e.key
    if ((e.ctrlKey || e.metaKey) && k.toLowerCase() === 'z') {
      e.preventDefault()
      undo()
      return
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return
    const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -size, ArrowDown: size }[k as 'ArrowLeft']
    if (d !== undefined) {
      e.preventDefault()
      const next = focusCell + d
      const wraps = (k === 'ArrowLeft' && focusCell % size === 0) || (k === 'ArrowRight' && focusCell % size === size - 1)
      if (next < 0 || next >= total || wraps) return
      setFocusCell(next)
      setActive(next)
      cellRefs.current[next]?.focus()
    } else if (k === 'x' || k === 'X') {
      e.preventDefault()
      beginStroke(focusCell, 'mark')
      endStroke()
    } else if (k === 'Backspace' || k === 'Delete') {
      e.preventDefault()
      if (canPlay() && live.current[focusCell]) {
        setHistory((h) => [...h, live.current])
        const next = live.current.slice()
        next[focusCell] = 0
        setCells(next)
      }
    }
  }

  const rowClueMax = Math.max(...puzzle.rowClues.map((c) => c.length))
  const clueW = `${Math.max(2, rowClueMax) * (size === 10 ? 0.85 : 1) + 0.9}rem`
  const clueText = size === 10 ? 'text-xs' : 'text-sm'
  const rowOf = (i: number) => Math.floor(i / size)
  const colOf = (i: number) => i % size
  const rowHot = (r: number) => (active !== null && rowOf(active) === r) || (hint?.kind === 'row' && hint.index === r)
  const colHot = (c: number) => (active !== null && colOf(active) === c) || (hint?.kind === 'col' && hint.index === c)
  const rowCells = (r: number) => shown.slice(r * size, r * size + size)
  const colCells = (c: number) => Array.from({ length: size }, (_, r) => shown[r * size + c])
  const clueTone = (hot: boolean, done: boolean, hinted: boolean) =>
    `font-bold leading-tight transition ${hinted ? 'text-amber-600 dark:text-amber-300' : hot ? 'text-indigo-700 dark:text-indigo-300' : 'text-slate-600 dark:text-slate-300'} ${done ? 'opacity-35' : ''}`

  return (
    <div className="mx-auto max-w-xl px-4 py-6">
      <PlayHeader menu="Nonograms" onExit={onExit} helpTitle="How to play Nonograms" demo={<NonogramDemo />} onHelpChange={setHelpOpen} info={`${size}×${size} · ${NONOGRAM_LEVEL_LABEL[level]}`} />

      <div className="mb-4 mt-3 flex items-center justify-between text-sm">
        <Pill mono>⏱ {fmt(elapsed)}</Pill>
        <span className="text-slate-500 dark:text-slate-400">
          Hints <b className="text-slate-700 dark:text-slate-200">{hints}</b> · Checks <b className="text-slate-700 dark:text-slate-200">{checks}</b>
        </span>
      </div>

      <div className={`mx-auto w-full ${BOARD_MAX[size]}`}>
        <div className="grid gap-0.5" style={{ gridTemplateColumns: `${clueW} repeat(${size}, minmax(0, 1fr))` }}>
          <div />
          {puzzle.colClues.map((clue, c) => (
            <div key={`c${c}`} className={`flex flex-col items-center justify-end rounded-t-md pb-0.5 ${clueText} ${colHot(c) ? 'bg-indigo-100/70 dark:bg-indigo-500/15' : ''} ${clueTone(colHot(c), lineDone(clue, colCells(c)), hint?.kind === 'col' && hint.index === c)}`}>
              {clue.map((v, k) => (
                <span key={k}>{v}</span>
              ))}
            </div>
          ))}
        </div>
        <div
          role="grid"
          aria-label={`Nonogram ${size} by ${size}`}
          className="select-none"
          style={{ touchAction: 'none' }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endStroke}
          onPointerCancel={endStroke}
          onPointerLeave={() => setActive(null)}
          onContextMenu={(e) => e.preventDefault()}
          onKeyDown={onKeyDown}
        >
          <div className="grid gap-0.5" style={{ gridTemplateColumns: `${clueW} repeat(${size}, minmax(0, 1fr))` }}>
            {Array.from({ length: size }, (_, r) => (
              <div key={`r${r}`} className="contents" role="row">
                <div className={`flex items-center justify-end gap-1 rounded-l-md pr-1.5 ${clueText} ${rowHot(r) ? 'bg-indigo-100/70 dark:bg-indigo-500/15' : ''} ${clueTone(rowHot(r), lineDone(puzzle.rowClues[r], rowCells(r)), hint?.kind === 'row' && hint.index === r)}`}>
                  {puzzle.rowClues[r].map((v, k) => (
                    <span key={k}>{v}</span>
                  ))}
                </div>
                {Array.from({ length: size }, (_, c) => {
                  const i = r * size + c
                  const v = shown[i]
                  const bad = flagged.includes(i)
                  const isHint = hint?.cell === i
                  const guide = size === 10 ? `${c % 5 === 4 && c < size - 1 ? 'border-r-2 border-r-slate-400 dark:border-r-slate-400' : ''} ${r % 5 === 4 && r < size - 1 ? 'border-b-2 border-b-slate-400 dark:border-b-slate-400' : ''}` : ''
                  return (
                    <button
                      key={i}
                      ref={(el) => {
                        cellRefs.current[i] = el
                      }}
                      role="gridcell"
                      data-cell={i}
                      tabIndex={i === focusCell ? 0 : -1}
                      disabled={!playing}
                      aria-label={`Row ${r + 1}, column ${c + 1}, ${v === 1 ? 'filled' : v === 2 ? 'marked empty' : 'blank'}`}
                      onClick={(e) => {
                        // a keyboard or assistive-technology activation (a real click has detail > 0 and is handled by the pointer events)
                        if (e.detail === 0) {
                          beginStroke(i, mode)
                          endStroke()
                        }
                      }}
                      className={`flex aspect-square items-center justify-center rounded-sm text-base font-bold leading-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-500 ${guide} ${
                        v === 1 ? 'bg-indigo-600 dark:bg-indigo-400' : 'bg-white text-slate-400 dark:bg-slate-700 dark:text-slate-300'
                      } ${bad ? 'z-10 ring-2 ring-rose-500' : ''} ${isHint ? 'demo-pulse z-10 ring-4 ring-amber-400' : ''}`}
                    >
                      {v === 2 ? '✕' : ''}
                    </button>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <p aria-live="polite" className="mt-3 min-h-[2.5rem] text-center text-sm text-indigo-600 dark:text-indigo-300">
        {hint
          ? `Look at ${hint.kind} ${hint.index + 1} (clue ${(hint.kind === 'row' ? puzzle.rowClues : puzzle.colClues)[hint.index].join(' ')}): the pulsing square must be ${hint.value === 1 ? 'filled' : 'empty (✕)'}.`
          : note ?? (playing ? '' : '')}
      </p>

      {playing ? (
        <>
          <div className="mt-1 grid grid-cols-2 gap-2" role="group" aria-label="Tap mode">
            {(['fill', 'mark'] as const).map((m) => (
              <button
                key={m}
                aria-pressed={mode === m}
                onClick={() => setMode(m)}
                className={`rounded-xl py-2.5 text-sm font-bold transition ${mode === m ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600'}`}
              >
                {m === 'fill' ? '■ Fill' : '✕ Mark empty'}
              </button>
            ))}
          </div>
          <div className="mt-2 grid grid-cols-5 gap-2">
            <button onClick={undo} disabled={!history.length} className={ghostBtn}>
              ↶ Undo
            </button>
            <button onClick={clearAll} disabled={!cells.some(Boolean)} className={ghostBtn}>
              Clear
            </button>
            <button onClick={askHint} className={ghostBtn}>
              💡 Hint
            </button>
            <button onClick={check} className={ghostBtn}>
              ✓ Check
            </button>
            <button onClick={() => setGaveUp(true)} className={ghostBtn}>
              Give up
            </button>
          </div>
        </>
      ) : (
        <ResultCard
          tone={solved ? 'win' : 'neutral'}
          title={solved ? 'Picture complete! 🎉' : 'Here is the picture.'}
          detail={solved ? `${fmt(elapsed)} · ${hints} ${hints === 1 ? 'hint' : 'hints'} · ${checks} ${checks === 1 ? 'check' : 'checks'}` : 'This one does not count towards your record.'}
          extra={solved && newBest ? `New best time for ${size}×${size}, ${NONOGRAM_LEVEL_LABEL[level]}!` : undefined}
          buttons={[
            { label: 'Next puzzle', onClick: onNext, primary: true },
            { label: 'Change settings', onClick: onExit },
          ]}
        />
      )}
    </div>
  )
}
