import { useEffect, useMemo, useState } from 'react'
import SlidingDemo from '../../components/timepass/demos/SlidingDemo'
import { Choice, Pill, PlayHeader, ResultCard, SetupPage } from '../../components/timepass/ui'
import { fmt, ghostBtn, primaryBtn } from '../../components/timepass/uiHelpers'
import { SLIDING_LEVELS, SLIDING_LEVEL_LABEL, SLIDING_SIZES, bestTap3, generateSliding, isGoal, slideTo, type SlidingLevel, type SlidingSize } from '../../lib/timepass/sliding'
import { getBestTime, recordSolved } from '../../lib/timepass/slidingStore'

const SIZE_HINT: Record<SlidingSize, string> = { 3: '8-puzzle', 4: '15-puzzle' }
const LEVEL_HINT: Record<SlidingLevel, string> = { easy: 'A few slides', medium: 'A proper shuffle', hard: 'Thoroughly mixed' }

interface Settings {
  size: SlidingSize
  level: SlidingLevel
  round: number
}

export default function Sliding() {
  const [settings, setSettings] = useState<Settings | null>(null)
  const [size, setSize] = useState<SlidingSize>(3)
  const [level, setLevel] = useState<SlidingLevel>('easy')

  if (settings) {
    return <Game key={settings.round} size={settings.size} level={settings.level} onNext={() => setSettings({ ...settings, round: settings.round + 1 })} onExit={() => setSettings(null)} />
  }

  const best = getBestTime(size, level)
  return (
    <SetupPage
      title="Sliding Puzzle"
      intro="Slide the numbered tiles into order, using the one empty space. Every shuffle can be solved."
      demo={<SlidingDemo />}
      rules={
        <ul className="list-disc space-y-1 pl-5">
          <li>
            Put the tiles in order, <b>1, 2, 3 …</b> left to right and top to bottom, with the empty space last.
          </li>
          <li>Tap a tile in the same row or column as the empty space to slide it (and any tiles in between) towards the gap. Arrow keys work too.</li>
          <li>On 3×3 the game knows the fewest moves possible (<b>par</b>) and can hint the next one.</li>
          <li>Solve the top row first, then the next, and keep the finished tiles out of the way.</li>
        </ul>
      }
    >
      <Choice title="Board" first value={size} onChange={setSize} options={SLIDING_SIZES.map((s) => ({ value: s, label: `${s}×${s}`, hint: SIZE_HINT[s] }))} />
      <Choice title="Difficulty" value={level} onChange={setLevel} options={SLIDING_LEVELS.map((l) => ({ value: l, label: SLIDING_LEVEL_LABEL[l], hint: LEVEL_HINT[l] }))} />
      <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">{best !== null ? `Your best here: ${fmt(best)}` : 'No best time here yet.'}</p>
      <button onClick={() => setSettings({ size, level, round: 0 })} className={`${primaryBtn} mt-4`}>
        Start
      </button>
    </SetupPage>
  )
}

function Game({ size, level, onNext, onExit }: { size: SlidingSize; level: SlidingLevel; onNext: () => void; onExit: () => void }) {
  const puzzle = useMemo(() => generateSliding(size, level), [size, level])
  const [board, setBoard] = useState(puzzle.board)
  const [moves, setMoves] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [hints, setHints] = useState(0)
  const [hint, setHint] = useState<number | null>(null)
  const [newBest, setNewBest] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [gaveUp, setGaveUp] = useState(false)
  const solved = isGoal(board)
  const playing = !solved && !gaveUp

  useEffect(() => {
    if (!playing || helpOpen) return
    const id = window.setInterval(() => {
      if (!document.hidden) setElapsed((e) => e + 1)
    }, 1000)
    return () => window.clearInterval(id)
  }, [playing, helpOpen])

  const tap = (cell: number) => {
    if (!playing || helpOpen) return
    const r = slideTo(board, size, cell)
    if (!r) return
    setBoard(r.board)
    setMoves((m) => m + r.steps)
    setHint(null)
    if (isGoal(r.board)) setNewBest(recordSolved(size, level, elapsed))
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || helpOpen || !playing) return
      const gap = board.indexOf(0)
      // an arrow slides the tile on the opposite side of the gap in that direction (Left moves the tile right of the gap leftwards)
      const target = { ArrowLeft: gap + 1, ArrowRight: gap - 1, ArrowUp: gap + size, ArrowDown: gap - size }[e.key as 'ArrowLeft']
      if (target === undefined) return
      e.preventDefault()
      const sameRow = Math.floor(target / size) === Math.floor(gap / size)
      if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !sameRow) return
      if (target >= 0 && target < size * size) tap(target)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const askHint = () => {
    if (!playing || size !== 3) return
    const t = bestTap3(board)
    if (t === null) return
    setHint(t)
    setHints((h) => h + 1)
  }
  useEffect(() => {
    if (hint === null) return
    const t = window.setTimeout(() => setHint(null), 2500)
    return () => window.clearTimeout(t)
  }, [hint])

  const boardMax = size === 4 ? 'max-w-[22rem]' : 'max-w-[19rem]'
  const text = size === 4 ? 'text-2xl' : 'text-3xl'
  return (
    <div className="mx-auto max-w-xl px-4 py-6">
      <PlayHeader menu="Sliding" onExit={onExit} helpTitle="How to play the sliding puzzle" demo={<SlidingDemo />} onHelpChange={setHelpOpen} info={`${size}×${size} · ${SLIDING_LEVEL_LABEL[level]}`} />

      <div className="mb-4 mt-3 flex items-center justify-between text-sm">
        <Pill mono>⏱ {fmt(elapsed)}</Pill>
        <span className="text-slate-500 dark:text-slate-400">
          Moves <b className="text-slate-700 dark:text-slate-200">{moves}</b>
          {puzzle.par !== null && (
            <>
              {' '}
              · Par <b className="text-slate-700 dark:text-slate-200">{puzzle.par}</b>
            </>
          )}
          {size === 3 && (
            <>
              {' '}
              · Hints <b className="text-slate-700 dark:text-slate-200">{hints}</b>
            </>
          )}
        </span>
      </div>

      <div role="grid" aria-label="Sliding puzzle" className={`mx-auto grid w-full gap-1.5 rounded-3xl bg-slate-200 p-2 dark:bg-slate-900 ${boardMax}`} style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}>
        {board.map((v, i) =>
          v === 0 ? (
            <div key="gap" className="aspect-square rounded-2xl bg-slate-300/50 dark:bg-slate-800/60" aria-label="Empty space" />
          ) : (
            <button
              key={v}
              role="gridcell"
              onClick={() => tap(i)}
              disabled={!playing}
              aria-label={`Tile ${v}`}
              className={`aspect-square rounded-2xl font-extrabold text-white shadow-sm transition active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 ${text} ${
                v === i + 1 ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-indigo-600 hover:bg-indigo-700'
              } ${hint === i ? 'demo-pulse ring-4 ring-amber-400' : ''}`}
            >
              {v}
            </button>
          ),
        )}
      </div>
      <p className="mt-2 text-center text-xs text-slate-400 dark:text-slate-500">Green tiles are already in their place.</p>

      {playing ? (
        <div className="mt-4 grid grid-cols-3 gap-2">
          <button
            onClick={() => {
              setBoard(puzzle.board)
              setMoves(0)
              setHint(null)
            }}
            disabled={!moves}
            className={ghostBtn}
          >
            Restart
          </button>
          <button onClick={askHint} disabled={size !== 3} title={size === 3 ? undefined : 'Hints are only available on 3×3'} className={ghostBtn}>
            💡 Hint
          </button>
          <button onClick={() => setGaveUp(true)} className={ghostBtn}>
            Give up
          </button>
        </div>
      ) : (
        <ResultCard
          tone={solved ? 'win' : 'neutral'}
          title={solved ? 'Solved! 🎉' : 'No problem, try another.'}
          detail={solved ? `${fmt(elapsed)} · ${moves} moves${puzzle.par !== null ? ` (par ${puzzle.par})` : ''}${hints ? ` · ${hints} ${hints === 1 ? 'hint' : 'hints'}` : ''}` : 'This one does not count towards your record.'}
          extra={solved && newBest ? `New best time for ${size}×${size}, ${SLIDING_LEVEL_LABEL[level]}!` : undefined}
          buttons={[
            { label: 'Next puzzle', onClick: onNext, primary: true },
            { label: 'Change settings', onClick: onExit },
          ]}
        />
      )}
    </div>
  )
}
