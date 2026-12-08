import { useEffect, useMemo, useState } from 'react'
import LightsOutDemo from '../../components/timepass/demos/LightsOutDemo'
import { Choice, Pill, PlayHeader, ResultCard, SetupPage } from '../../components/timepass/ui'
import { ghostBtn, primaryBtn } from '../../components/timepass/uiHelpers'
import { LIGHTS_LEVELS, LIGHTS_LEVEL_LABEL, LIGHTS_SIZES, bestSolution, generateLights, press, pressMask, type LightsLevel, type LightsSize } from '../../lib/timepass/lightsout'
import { getBestMoves, recordSolved } from '../../lib/timepass/lightsoutStore'

const SIZE_HINT: Record<LightsSize, string> = { 3: 'Warm-up', 4: 'Tricky', 5: 'Classic' }
const LEVEL_HINT: Record<LightsLevel, string> = { easy: 'Few presses', medium: 'More presses', hard: 'The long ones' }

interface Settings {
  size: LightsSize
  level: LightsLevel
  round: number
}

export default function LightsOut() {
  const [settings, setSettings] = useState<Settings | null>(null)
  const [size, setSize] = useState<LightsSize>(5)
  const [level, setLevel] = useState<LightsLevel>('easy')

  if (settings) {
    return <Game key={settings.round} size={settings.size} level={settings.level} onNext={() => setSettings({ ...settings, round: settings.round + 1 })} onExit={() => setSettings(null)} />
  }

  const best = getBestMoves(size, level)
  return (
    <SetupPage
      title="Lights Out"
      intro="Pressing a light flips it and its neighbours. Turn every light off, in as few presses as you can."
      demo={<LightsOutDemo />}
      rules={
        <ul className="list-disc space-y-1 pl-5">
          <li>
            Tap a light: it and the lights directly <b>above, below, left and right</b> of it flip (on ↔ off).
          </li>
          <li>Switch every light off to win. Every puzzle can be solved.</li>
          <li>
            <b>Par</b> is the fewest presses that can possibly work. Pressing the same light twice cancels out, so the trick is to find which lights to press once.
          </li>
          <li>Work row by row: a light in the top row can only be fixed by pressing the light just below it.</li>
        </ul>
      }
    >
      <Choice title="Board size" first value={size} onChange={setSize} options={LIGHTS_SIZES.map((s) => ({ value: s, label: `${s}×${s}`, hint: SIZE_HINT[s] }))} />
      <Choice title="Difficulty" value={level} onChange={setLevel} options={LIGHTS_LEVELS.map((l) => ({ value: l, label: LIGHTS_LEVEL_LABEL[l], hint: LEVEL_HINT[l] }))} />
      <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">{best !== null ? `Your fewest presses here: ${best}` : 'No record here yet.'}</p>
      <button onClick={() => setSettings({ size, level, round: 0 })} className={`${primaryBtn} mt-4`}>
        Start
      </button>
    </SetupPage>
  )
}

function Game({ size, level, onNext, onExit }: { size: LightsSize; level: LightsLevel; onNext: () => void; onExit: () => void }) {
  const puzzle = useMemo(() => generateLights(size, level), [size, level])
  const [board, setBoard] = useState(puzzle.board)
  const [history, setHistory] = useState<number[]>([])
  const [hints, setHints] = useState(0)
  const [hint, setHint] = useState<number | null>(null)
  const [newBest, setNewBest] = useState(false)
  const [gaveUp, setGaveUp] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const N = size * size
  const solved = board === 0
  const moves = history.length
  const playing = !solved && !gaveUp

  useEffect(() => {
    if (hint === null) return
    const t = window.setTimeout(() => setHint(null), 2500)
    return () => window.clearTimeout(t)
  }, [hint])

  const tap = (cell: number) => {
    if (!playing || helpOpen) return
    const next = press(board, size, cell)
    setBoard(next)
    setHistory((h) => [...h, cell])
    setHint(null)
    if (next === 0) setNewBest(recordSolved(size, level, moves + 1))
  }
  const undo = () => {
    if (!playing || !history.length) return
    setBoard((b) => press(b, size, history[history.length - 1]))
    setHistory((h) => h.slice(0, -1))
    setHint(null)
  }
  const reset = () => {
    setBoard(puzzle.board)
    setHistory([])
    setHint(null)
  }
  const askHint = () => {
    if (!playing) return
    const best = bestSolution(board, size)
    if (best === null) return
    const cells = Array.from({ length: N }, (_, i) => i).filter((i) => (best >> i) & 1)
    setHint(cells[Math.floor(Math.random() * cells.length)])
    setHints((h) => h + 1)
  }
  // the lights a press at the hovered/hinted cell would flip, shown as a faint ring
  const flips = hint !== null ? pressMask(size, hint) : 0

  const boardMax = size === 5 ? 'max-w-[22rem]' : size === 4 ? 'max-w-[19rem]' : 'max-w-[16rem]'
  return (
    <div className="mx-auto max-w-xl px-4 py-6">
      <PlayHeader menu="Lights Out" onExit={onExit} helpTitle="How to play Lights Out" demo={<LightsOutDemo />} onHelpChange={setHelpOpen} info={`${size}×${size} · ${LIGHTS_LEVEL_LABEL[level]}`} />

      <div className="mb-4 mt-3 flex items-center justify-between text-sm">
        <Pill mono>
          Presses {moves}
        </Pill>
        <span className="text-slate-500 dark:text-slate-400">
          Par <b className="text-slate-700 dark:text-slate-200">{puzzle.par}</b> · Hints <b className="text-slate-700 dark:text-slate-200">{hints}</b>
        </span>
      </div>

      <div role="grid" aria-label="Lights Out board" className={`mx-auto grid w-full gap-2 rounded-3xl bg-slate-200 p-3 dark:bg-slate-900 ${boardMax}`} style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}>
        {Array.from({ length: N }, (_, i) => {
          const on = ((board >> i) & 1) === 1
          const isHint = hint === i
          const faint = (flips >> i) & 1 && !isHint
          return (
            <button
              key={i}
              role="gridcell"
              onClick={() => tap(i)}
              disabled={!playing}
              aria-label={`Row ${Math.floor(i / size) + 1}, column ${(i % size) + 1}, light ${on ? 'on' : 'off'}`}
              className={`aspect-square rounded-2xl transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 ${
                on ? 'bg-amber-300 shadow-[0_0_18px_4px_rgba(251,191,36,0.55)] hover:bg-amber-200' : 'bg-slate-400 hover:bg-slate-500 dark:bg-slate-700 dark:hover:bg-slate-600'
              } ${isHint ? 'demo-pulse ring-4 ring-indigo-500' : faint ? 'ring-2 ring-indigo-400/70' : ''}`}
            />
          )
        })}
      </div>

      {hint !== null && <p className="mt-3 text-center text-sm text-indigo-600 dark:text-indigo-300">Pressing the ringed light is part of a shortest solution. The faint rings show what it flips.</p>}

      {playing ? (
        <div className="mt-4 grid grid-cols-4 gap-2">
          <button onClick={undo} disabled={!history.length} className={ghostBtn}>
            ↶ Undo
          </button>
          <button onClick={reset} disabled={!history.length} className={ghostBtn}>
            Restart
          </button>
          <button onClick={askHint} className={ghostBtn}>
            💡 Hint
          </button>
          <button onClick={() => setGaveUp(true)} className={ghostBtn}>
            Give up
          </button>
        </div>
      ) : (
        <ResultCard
          tone={solved ? 'win' : 'neutral'}
          title={solved ? 'All lights out! 🎉' : 'No problem, try another.'}
          detail={solved ? `${moves} ${moves === 1 ? 'press' : 'presses'} · par ${puzzle.par} · ${hints} ${hints === 1 ? 'hint' : 'hints'}${moves === puzzle.par ? ' · perfect!' : ''}` : 'This one does not count towards your record.'}
          extra={solved && newBest ? `New fewest presses for ${size}×${size}, ${LIGHTS_LEVEL_LABEL[level]}!` : undefined}
          buttons={[
            { label: 'Next puzzle', onClick: onNext, primary: true },
            { label: 'Change settings', onClick: onExit },
          ]}
        />
      )}
    </div>
  )
}
