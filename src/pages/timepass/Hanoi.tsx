import { useEffect, useRef, useState } from 'react'
import Disc from '../../components/timepass/Disc'
import HanoiDemo from '../../components/timepass/demos/HanoiDemo'
import { Choice, Pill, PlayHeader, ResultCard, SetupPage } from '../../components/timepass/ui'
import { fmt, ghostBtn, primaryBtn } from '../../components/timepass/uiHelpers'
import { GOAL_PEG, HANOI_SIZES, applyMove, canMove, initialPegs, isSolved, optimalMoves, parMoves, type HanoiMove, type HanoiSize, type Pegs } from '../../lib/timepass/hanoi'
import { getBestMoves, recordSolved } from '../../lib/timepass/hanoiStore'

const PEG_NAMES = ['A', 'B', 'C']
const SIZE_HINT: Record<number, string> = { 3: '7 moves', 4: '15', 5: '31', 6: '63', 7: '127', 8: '255' }

export default function Hanoi() {
  const [discs, setDiscs] = useState<HanoiSize | null>(null)
  const [pick, setPick] = useState<HanoiSize>(3)
  const [round, setRound] = useState(0)

  if (discs) return <Game key={round} discs={discs} onNext={() => setRound((r) => r + 1)} onExit={() => setDiscs(null)} />

  const best = getBestMoves(pick)
  return (
    <SetupPage
      title="Tower of Hanoi"
      intro="Move the whole tower to the last peg, one disc at a time. The shortest way takes exactly 2ⁿ − 1 moves."
      demo={<HanoiDemo />}
      rules={
        <ul className="list-disc space-y-1 pl-5">
          <li>
            Move all the discs from peg <b>A</b> to peg <b>C</b>.
          </li>
          <li>Move one disc at a time: tap the peg to take the top disc from, then the peg to put it on.</li>
          <li>
            A bigger disc may <b>never</b> sit on a smaller one.
          </li>
          <li>
            With <i>n</i> discs the best possible is <b>2ⁿ − 1</b> moves. To move n discs, first move the top n − 1 out of the way, move the big one, then bring the n − 1 back on top.
          </li>
        </ul>
      }
    >
      <Choice title="Number of discs" first value={pick} onChange={setPick} options={HANOI_SIZES.map((s) => ({ value: s, label: String(s), hint: SIZE_HINT[s] }))} />
      <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">{best !== null ? `Your fewest moves with ${pick} discs: ${best} (best possible ${parMoves(pick)})` : 'No record here yet.'}</p>
      <button onClick={() => setDiscs(pick)} className={`${primaryBtn} mt-4`}>
        Start
      </button>
    </SetupPage>
  )
}

function Game({ discs, onNext, onExit }: { discs: HanoiSize; onNext: () => void; onExit: () => void }) {
  const [pegs, setPegs] = useState<Pegs>(() => initialPegs(discs))
  const [history, setHistory] = useState<HanoiMove[]>([])
  const [from, setFrom] = useState<number | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [hint, setHint] = useState<HanoiMove | null>(null)
  const [hints, setHints] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [newBest, setNewBest] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [watching, setWatching] = useState(false)
  const [gaveUp, setGaveUp] = useState(false)
  const solved = isSolved(pegs, discs) && !gaveUp && !watching
  const playing = !solved && !gaveUp
  const par = parMoves(discs)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const pegsRef = useRef(pegs)
  useEffect(() => {
    pegsRef.current = pegs
  })

  useEffect(() => {
    if (!playing || helpOpen || watching) return
    const id = window.setInterval(() => {
      if (!document.hidden) setElapsed((e) => e + 1)
    }, 1000)
    return () => window.clearInterval(id)
  }, [playing, helpOpen, watching])

  const choosePeg = (i: number) => {
    if (!playing || watching || helpOpen) return
    setHint(null)
    if (from === null) {
      if (!pegs[i].length) return setMessage('That peg is empty. Pick a peg with a disc on it.')
      setMessage(null)
      return setFrom(i)
    }
    if (from === i) {
      setFrom(null)
      return setMessage(null)
    }
    if (!canMove(pegs, from, i)) {
      setMessage('A bigger disc can never go on a smaller one.')
      return setFrom(null)
    }
    const next = applyMove(pegs, [from, i])
    setPegs(next)
    setHistory((h) => [...h, [from, i]])
    setFrom(null)
    setMessage(null)
    if (isSolved(next, discs)) setNewBest(recordSolved(discs, history.length + 1))
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || helpOpen) return
      if (e.key >= '1' && e.key <= '3') choosePeg(Number(e.key) - 1)
      else if (e.key === 'Escape') setFrom(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const undo = () => {
    if (!playing || watching || !history.length) return
    const [a, b] = history[history.length - 1]
    setPegs(applyMove(pegs, [b, a]))
    setHistory((h) => h.slice(0, -1))
    setFrom(null)
    setHint(null)
    setMessage(null)
  }
  const restart = () => {
    setPegs(initialPegs(discs))
    setHistory([])
    setFrom(null)
    setHint(null)
    setMessage(null)
  }
  const askHint = () => {
    if (!playing || watching) return
    const [m] = optimalMoves(pegs, discs)
    setHint(m)
    setHints((h) => h + 1)
    setFrom(null)
  }
  // "Show me": plays the shortest solution from the current position, one move at a time
  const watch = () => {
    if (!playing || watching) return
    setWatching(true)
    setHint(null)
    setFrom(null)
    const plan = optimalMoves(pegsRef.current, discs)
    let i = 0
    const tick = () => {
      if (i >= plan.length) {
        setWatching(false)
        setGaveUp(true)
        return
      }
      setPegs((p) => applyMove(p, plan[i]))
      i++
      timer.current = window.setTimeout(tick, 600)
    }
    timer.current = window.setTimeout(tick, 400)
  }

  const moves = history.length
  const tall = discs * 1.75 + 1.5 // rem
  return (
    <div className="mx-auto max-w-xl px-4 py-6">
      <PlayHeader menu="Hanoi" onExit={onExit} helpTitle="How to play Tower of Hanoi" demo={<HanoiDemo />} onHelpChange={setHelpOpen} info={`${discs} discs`} />

      <div className="mb-4 mt-3 flex items-center justify-between text-sm">
        <Pill mono>⏱ {fmt(elapsed)}</Pill>
        <span className="text-slate-500 dark:text-slate-400">
          Moves <b className="text-slate-700 dark:text-slate-200">{moves}</b> / best possible <b className="text-slate-700 dark:text-slate-200">{par}</b> · Hints <b className="text-slate-700 dark:text-slate-200">{hints}</b>
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {pegs.map((stack, i) => {
          const selected = from === i
          const hintFrom = hint?.[0] === i
          const hintTo = hint?.[1] === i
          return (
            <button
              key={i}
              onClick={() => choosePeg(i)}
              disabled={!playing || watching}
              aria-label={`Peg ${PEG_NAMES[i]}, ${stack.length} ${stack.length === 1 ? 'disc' : 'discs'}${i === GOAL_PEG ? ', the goal' : ''}`}
              aria-pressed={selected}
              className={`relative flex flex-col justify-end rounded-2xl p-1.5 pb-2 text-center transition focus-visible:outline-2 focus-visible:outline-indigo-500 ${
                selected ? 'bg-indigo-100 ring-2 ring-indigo-500 dark:bg-indigo-500/20' : hintFrom ? 'demo-pulse bg-amber-100 ring-2 ring-amber-500 dark:bg-amber-500/20' : hintTo ? 'bg-emerald-100 ring-2 ring-emerald-500 dark:bg-emerald-500/20' : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700'
              }`}
              style={{ height: `${tall}rem` }}
            >
              <span className="absolute bottom-7 left-1/2 top-2 w-2 -translate-x-1/2 rounded-full bg-slate-300 dark:bg-slate-600" aria-hidden="true" />
              <span className="relative flex flex-col-reverse gap-0.5">
                {stack.map((d) => (
                  <Disc key={d} size={d} discs={discs} className={selected && d === stack[stack.length - 1] ? '-translate-y-2 ring-2 ring-indigo-500' : ''} />
                ))}
              </span>
              <span className={`relative mt-1 text-xs font-bold ${i === GOAL_PEG ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'}`}>
                {PEG_NAMES[i]}
                {i === GOAL_PEG ? ' · goal' : i === 0 ? ' · start' : ''}
              </span>
            </button>
          )
        })}
      </div>

      <p className="mt-3 min-h-[1.5rem] text-center text-sm text-slate-500 dark:text-slate-400" aria-live="polite">
        {message ?? (hint ? `Hint: move the top disc from ${PEG_NAMES[hint[0]]} to ${PEG_NAMES[hint[1]]}.` : watching ? 'Watching the shortest solution…' : from !== null ? `Moving from ${PEG_NAMES[from]}: now pick where it goes.` : playing ? 'Tap a peg to pick up its top disc (or press 1, 2, 3).' : '')}
      </p>

      {playing ? (
        <div className="mt-3 grid grid-cols-4 gap-2">
          <button onClick={undo} disabled={!history.length || watching} className={ghostBtn}>
            ↶ Undo
          </button>
          <button onClick={restart} disabled={!history.length || watching} className={ghostBtn}>
            Restart
          </button>
          <button onClick={askHint} disabled={watching} className={ghostBtn}>
            💡 Hint
          </button>
          <button onClick={watch} disabled={watching} className={ghostBtn}>
            ▶ Show me
          </button>
        </div>
      ) : (
        <ResultCard
          tone={solved ? 'win' : 'neutral'}
          title={solved ? 'Tower moved! 🎉' : 'That is the shortest way.'}
          detail={solved ? `${moves} moves · best possible ${par} · ${fmt(elapsed)} · ${hints} ${hints === 1 ? 'hint' : 'hints'}${moves === par ? ' · perfect!' : ''}` : 'This one does not count towards your record.'}
          extra={solved && newBest ? `New fewest moves for ${discs} discs!` : undefined}
          buttons={[
            { label: 'Play again', onClick: onNext, primary: true },
            { label: 'Change discs', onClick: onExit },
          ]}
        />
      )}
    </div>
  )
}
