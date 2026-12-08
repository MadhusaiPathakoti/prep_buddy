import { useEffect, useMemo, useState } from 'react'
import MemoryMatrixDemo from '../../components/timepass/demos/MemoryMatrixDemo'
import { Choice, Pill, PlayHeader, ResultCard, SetupPage } from '../../components/timepass/ui'
import { ghostBtn, primaryBtn } from '../../components/timepass/uiHelpers'
import {
  MATRIX_LEVELS, MATRIX_LEVEL_LABEL, MATRIX_LIVES, afterRound, generatePattern, isOver, newMatrixGame, roundConfig, roundsCleared, tapCell,
  type MatrixGame, type MatrixLevel,
} from '../../lib/timepass/memorymatrix'
import { getBestRounds, recordGame } from '../../lib/timepass/memorymatrixStore'

const LEVEL_HINT: Record<MatrixLevel, string> = { easy: 'Start with 3, slow flash', medium: 'Start with 4', hard: 'Start with 5, quick flash' }

interface Settings {
  level: MatrixLevel
  round: number
}

export default function MemoryMatrix() {
  const [settings, setSettings] = useState<Settings | null>(null)
  const [level, setLevel] = useState<MatrixLevel>('easy')

  if (settings) {
    return <Game key={settings.round} level={settings.level} onNext={() => setSettings({ ...settings, round: settings.round + 1 })} onExit={() => setSettings(null)} />
  }

  const best = getBestRounds(level)
  return (
    <SetupPage
      title="Memory Matrix"
      intro="A pattern of squares flashes on a grid. When it disappears, tap the squares you remember. Each round adds one more."
      demo={<MemoryMatrixDemo />}
      rules={
        <ul className="list-disc space-y-1 pl-5">
          <li>Press Start and watch the squares light up for a moment. Look at the shape they make, not just each square on its own.</li>
          <li>When they vanish, tap every square that was lit, in any order.</li>
          <li>Find them all to clear the round. The next round has one more square, and the grid grows when it gets crowded.</li>
          <li>
            A wrong tap costs one of your <b>{MATRIX_LIVES} lives</b>. Your score is the number of rounds you cleared before the lives ran out.
          </li>
        </ul>
      }
    >
      <Choice title="Difficulty" first value={level} onChange={setLevel} options={MATRIX_LEVELS.map((l) => ({ value: l, label: MATRIX_LEVEL_LABEL[l], hint: LEVEL_HINT[l] }))} />
      <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">{best !== null ? `Your best here: ${best} ${best === 1 ? 'round' : 'rounds'}` : 'No record here yet.'}</p>
      <button onClick={() => setSettings({ level, round: 0 })} className={`${primaryBtn} mt-4`}>
        Start
      </button>
    </SetupPage>
  )
}

type Phase = 'ready' | 'show' | 'recall' | 'result'

function Game({ level, onNext, onExit }: { level: MatrixLevel; onNext: () => void; onExit: () => void }) {
  const [game, setGame] = useState<MatrixGame>(newMatrixGame)
  const [phase, setPhase] = useState<Phase>('ready')
  const [pattern, setPattern] = useState<number[]>([])
  const [tapped, setTapped] = useState<number[]>([])
  const [missed, setMissed] = useState<number | null>(null)
  const [cleared, setCleared] = useState(false)
  const [newBest, setNewBest] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const over = isOver(game)
  const cfg = useMemo(() => roundConfig(game.round, level), [game.round, level])
  const total = cfg.side * cfg.side

  // the flash: while the help dialog is open the pattern is hidden and the clock waits, so it starts again in full when the dialog closes
  useEffect(() => {
    if (phase !== 'show' || helpOpen) return
    const t = window.setTimeout(() => setPhase('recall'), cfg.showMs)
    return () => window.clearTimeout(t)
  }, [phase, helpOpen, cfg.showMs])

  const start = () => {
    setPattern(generatePattern(cfg.side, cfg.tiles))
    setTapped([])
    setMissed(null)
    setPhase('show')
  }

  const tap = (cell: number) => {
    if (phase !== 'recall' || helpOpen) return
    const r = tapCell(pattern, tapped, cell)
    if (r.kind === 'ignore') return
    if (r.kind === 'miss') {
      const next = afterRound(game, false)
      setMissed(cell)
      setCleared(false)
      setGame(next)
      setPhase('result')
      if (isOver(next)) setNewBest(recordGame(level, roundsCleared(next)))
      return
    }
    setTapped(r.tapped)
    if (r.done) {
      setCleared(true)
      setGame(afterRound(game, true))
      setPhase('result')
    }
  }

  // leaving mid-game still counts the rounds already cleared (a finished game was recorded when the last life went)
  const leave = () => {
    if (!over) recordGame(level, roundsCleared(game))
    onExit()
  }

  const lit = phase === 'show' && !helpOpen
  const revealing = phase === 'result' && !cleared
  const gap = cfg.side >= 6 ? 'gap-1' : 'gap-1.5'
  const status =
    phase === 'ready'
      ? `Round ${game.round}: ${cfg.tiles} squares on a ${cfg.side}×${cfg.side} grid.`
      : phase === 'show'
        ? 'Memorise!'
        : phase === 'recall'
          ? `Tap the ${cfg.tiles} squares you saw: ${tapped.length} of ${cfg.tiles} found.`
          : cleared
            ? `Round ${game.round - 1} cleared! 🎉`
            : over
              ? 'That was your last life.'
              : 'Not that one. The squares that were lit are outlined.'

  return (
    <div className="mx-auto max-w-xl px-4 py-6">
      <PlayHeader menu="Memory Matrix" onExit={leave} helpTitle="How to play Memory Matrix" demo={<MemoryMatrixDemo />} onHelpChange={setHelpOpen} info={`${MATRIX_LEVEL_LABEL[level]} · Round ${game.round}`} />

      <div className="mb-4 mt-3 flex items-center justify-between text-sm">
        <Pill>
          <span aria-label={`${game.lives} of ${MATRIX_LIVES} lives left`}>
            {Array.from({ length: MATRIX_LIVES }, (_, k) => (
              <span key={k} className={k < game.lives ? '' : 'opacity-25 grayscale'}>
                ❤️
              </span>
            ))}
          </span>
        </Pill>
        <span className="text-slate-500 dark:text-slate-400">
          Cleared <b className="text-slate-700 dark:text-slate-200">{roundsCleared(game)}</b>
        </span>
      </div>

      <div role="grid" aria-label="Memory Matrix grid" className={`mx-auto grid w-full max-w-[22rem] rounded-3xl bg-slate-200 p-3 dark:bg-slate-900 ${gap}`} style={{ gridTemplateColumns: `repeat(${cfg.side}, minmax(0, 1fr))` }}>
        {Array.from({ length: total }, (_, i) => {
          const found = tapped.includes(i) || (phase === 'result' && cleared && pattern.includes(i))
          const miss = missed === i
          const inPattern = pattern.includes(i)
          return (
            <button
              key={`${game.round}-${i}`}
              role="gridcell"
              disabled={phase !== 'recall'}
              onClick={() => tap(i)}
              aria-label={`Square ${Math.floor(i / cfg.side) + 1}, ${(i % cfg.side) + 1}${found ? ', found' : ''}`}
              className={`aspect-square rounded-xl transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 ${
                miss
                  ? 'demo-pop bg-rose-500'
                  : found
                    ? 'bg-emerald-500'
                    : lit && inPattern
                      ? 'bg-amber-300 shadow-[0_0_18px_4px_rgba(251,191,36,0.55)]'
                      : 'bg-slate-300 dark:bg-slate-700'
              } ${phase === 'recall' ? 'hover:bg-slate-400 active:scale-95 dark:hover:bg-slate-600' : ''} ${revealing && inPattern && !found ? 'ring-4 ring-amber-400' : ''}`}
            />
          )
        })}
      </div>

      <p aria-live="polite" className={`mt-4 text-center text-sm font-semibold ${phase === 'show' ? 'text-amber-600 dark:text-amber-300' : 'text-slate-600 dark:text-slate-300'}`}>
        {status}
      </p>

      {phase === 'ready' && (
        <button onClick={start} className={`${primaryBtn} mt-4`}>
          Show the pattern
        </button>
      )}
      {phase === 'result' && !over && (
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button onClick={start} className="rounded-2xl bg-indigo-600 py-3 text-lg font-bold text-white transition hover:bg-indigo-700">
            {cleared ? 'Next round' : 'Try again'}
          </button>
          <button onClick={leave} className={`${ghostBtn} text-base`}>
            End game
          </button>
        </div>
      )}
      {phase === 'result' && over && (
        <ResultCard
          tone={roundsCleared(game) > 0 ? 'win' : 'neutral'}
          title="Game over"
          detail={`You cleared ${roundsCleared(game)} ${roundsCleared(game) === 1 ? 'round' : 'rounds'} on ${MATRIX_LEVEL_LABEL[level]}.`}
          extra={newBest ? `New best on ${MATRIX_LEVEL_LABEL[level]}!` : undefined}
          buttons={[
            { label: 'Play again', onClick: onNext, primary: true },
            { label: 'Change settings', onClick: onExit },
          ]}
        />
      )}
    </div>
  )
}
