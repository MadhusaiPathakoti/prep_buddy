import { useEffect, useRef, useState } from 'react'
import MinesweeperDemo from '../../components/timepass/demos/MinesweeperDemo'
import { Choice, Pill, PlayHeader, ResultCard, SetupPage } from '../../components/timepass/ui'
import { fmt, ghostBtn, primaryBtn } from '../../components/timepass/uiHelpers'
import { MINE_CONFIGS, MINE_LEVELS, MINE_LEVEL_LABEL, deduce, floodReveal, generateBoard, neighboursOf, type MineBoard, type MineLevel } from '../../lib/timepass/minesweeper'
import { getBestTime, recordSolved } from '../../lib/timepass/minesweeperStore'

const LEVEL_HINT: Record<MineLevel, string> = { easy: '8×8 · 10 mines', medium: '10×10 · 18', hard: '12×12 · 30' }
const NUMBER_COLORS = ['', 'text-blue-600 dark:text-blue-400', 'text-emerald-600 dark:text-emerald-400', 'text-rose-600 dark:text-rose-400', 'text-indigo-700 dark:text-indigo-300', 'text-amber-700 dark:text-amber-400', 'text-teal-600 dark:text-teal-400', 'text-slate-900 dark:text-slate-100', 'text-slate-500']

export default function Minesweeper() {
  const [level, setLevel] = useState<MineLevel | null>(null)
  const [pick, setPick] = useState<MineLevel>('easy')
  const [round, setRound] = useState(0)

  if (level) return <Game key={round} level={level} onNext={() => setRound((r) => r + 1)} onExit={() => setLevel(null)} />

  const best = getBestTime(pick)
  return (
    <SetupPage
      title="Minesweeper"
      intro="Clear the field without touching a mine. Every board here can be solved by pure logic, so you never need to guess."
      demo={<MinesweeperDemo />}
      rules={
        <ul className="list-disc space-y-1 pl-5">
          <li>Tap a square to open it. Your <b>first tap is always safe</b>.</li>
          <li>A number shows how many of the 8 squares around it hold mines. A blank square has none, so its neighbours open by themselves.</li>
          <li>
            Mark squares you know are mines with a <b>flag</b> (use the 🚩 button, a long press, or right-click).
          </li>
          <li>Open every safe square to win. Tap a number whose flags are all placed to open the rest of its neighbours at once.</li>
          <li>Stuck? 💡 Hint finds a square that is certainly safe or certainly a mine.</li>
        </ul>
      }
    >
      <Choice title="Difficulty" first value={pick} onChange={setPick} options={MINE_LEVELS.map((l) => ({ value: l, label: MINE_LEVEL_LABEL[l], hint: LEVEL_HINT[l] }))} />
      <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">{best !== null ? `Your best here: ${fmt(best)}` : 'No best time here yet.'}</p>
      <button onClick={() => setLevel(pick)} className={`${primaryBtn} mt-4`}>
        Start
      </button>
    </SetupPage>
  )
}

type Status = 'ready' | 'playing' | 'won' | 'lost'

function Game({ level, onNext, onExit }: { level: MineLevel; onNext: () => void; onExit: () => void }) {
  const cfg = MINE_CONFIGS[level]
  const total = cfg.rows * cfg.cols
  const [board, setBoard] = useState<MineBoard | null>(null)
  const [revealed, setRevealed] = useState<boolean[]>(() => new Array(total).fill(false))
  const [flags, setFlags] = useState<boolean[]>(() => new Array(total).fill(false))
  const [status, setStatus] = useState<Status>('ready')
  const [flagMode, setFlagMode] = useState(false)
  const [boom, setBoom] = useState<number | null>(null)
  const [elapsed, setElapsed] = useState(0)
  const [hints, setHints] = useState(0)
  const [hint, setHint] = useState<{ cell: number; mine: boolean } | null>(null)
  const [note, setNote] = useState<string | null>(null)
  const [newBest, setNewBest] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const pressTimer = useRef<number | undefined>(undefined)
  const longPressed = useRef(false)
  const grid = useRef<HTMLDivElement>(null)

  const over = status === 'won' || status === 'lost'
  const flagCount = flags.filter(Boolean).length

  useEffect(() => {
    if (status !== 'playing' || helpOpen) return
    const id = window.setInterval(() => {
      if (!document.hidden) setElapsed((e) => e + 1)
    }, 1000)
    return () => window.clearInterval(id)
  }, [status, helpOpen])

  useEffect(() => {
    if (hint === null) return
    const t = window.setTimeout(() => setHint(null), 3000)
    return () => window.clearTimeout(t)
  }, [hint])
  useEffect(() => () => window.clearTimeout(pressTimer.current), [])

  const finishWin = (rev: boolean[], b: MineBoard) => {
    setStatus('won')
    setFlags(b.mines.slice())
    setRevealed(rev)
    setNewBest(recordSolved(level, elapsed))
  }

  const open = (cell: number) => {
      if (over || helpOpen || flags[cell]) return
      setHint(null)
      setNote(null)
      let b = board
      const rev = revealed.slice()
      if (!b) {
        b = generateBoard(cfg, cell)
        setBoard(b)
        setStatus('playing')
      }
      if (revealed[cell]) {
        // chord: a number with all its flags placed opens the rest of its neighbours
        const around = neighboursOf(cfg, cell)
        if (b.counts[cell] === 0 || around.filter((n) => flags[n]).length !== b.counts[cell]) return
        let hit: number | null = null
        for (const n of around) {
          if (flags[n] || rev[n]) continue
          if (b.mines[n]) hit = n
          else floodReveal(cfg, b.mines, b.counts, rev, n)
        }
        setRevealed(rev)
        if (hit !== null) {
          setBoom(hit)
          setStatus('lost')
          return
        }
      } else if (b.mines[cell]) {
        setBoom(cell)
        setStatus('lost')
        return
      } else {
        floodReveal(cfg, b.mines, b.counts, rev, cell)
        setRevealed(rev)
      }
      if (rev.filter(Boolean).length === total - cfg.mines) finishWin(rev, b)
  }

  const toggleFlag = (cell: number) => {
    if (over || helpOpen || revealed[cell] || !board) return
    setFlags((f) => f.map((v, i) => (i === cell ? !v : v)))
    setHint(null)
  }

  const askHint = () => {
    if (over) return
    if (!board) return setNote('Open any square first. The first square is always safe, and then hints can show you what is certain.')
    const d = deduce(cfg, board.counts, revealed, cfg.mines)
    const mineHint = d.mines.find((c) => !flags[c])
    const safeHint = d.safe.find((c) => !revealed[c])
    if (safeHint !== undefined) setHint({ cell: safeHint, mine: false })
    else if (mineHint !== undefined) setHint({ cell: mineHint, mine: true })
    else return setNote('Every certain mine is already flagged. Look for numbers whose mines are all flagged and open their neighbours.')
    setHints((h) => h + 1)
  }

  const onKey = (e: React.KeyboardEvent, cell: number) => {
    const r = Math.floor(cell / cfg.cols)
    const c = cell % cfg.cols
    const move = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key as 'ArrowLeft']
    if (move) {
      e.preventDefault()
      const rr = Math.max(0, Math.min(cfg.rows - 1, r + move[0]))
      const cc = Math.max(0, Math.min(cfg.cols - 1, c + move[1]))
      grid.current?.querySelector<HTMLButtonElement>(`[data-cell="${rr * cfg.cols + cc}"]`)?.focus()
    } else if (e.key === 'f' || e.key === 'F') {
      e.preventDefault()
      toggleFlag(cell)
    }
  }

  const reset = () => onNext()
  return (
    <div className="mx-auto max-w-xl px-4 py-6">
      <PlayHeader menu="Minesweeper" onExit={onExit} helpTitle="How to play Minesweeper" demo={<MinesweeperDemo />} onHelpChange={setHelpOpen} info={`${cfg.rows}×${cfg.cols} · ${MINE_LEVEL_LABEL[level]}`} />

      <div className="mb-3 mt-3 flex items-center justify-between text-sm">
        <Pill mono>⏱ {fmt(elapsed)}</Pill>
        <span className="text-slate-500 dark:text-slate-400">
          💣 <b className="text-slate-700 dark:text-slate-200">{Math.max(0, cfg.mines - flagCount)}</b> left · Hints <b className="text-slate-700 dark:text-slate-200">{hints}</b>
        </span>
      </div>

      <div ref={grid} role="grid" aria-label="Minesweeper board" className="mx-auto grid w-full max-w-[28rem] gap-0.5 rounded-2xl bg-slate-300 p-1 select-none dark:bg-slate-900" style={{ gridTemplateColumns: `repeat(${cfg.cols}, minmax(0, 1fr))`, touchAction: 'manipulation' }}>
        {Array.from({ length: total }, (_, i) => {
          const isOpen = revealed[i]
          const flagged = flags[i]
          const mine = board?.mines[i] ?? false
          const n = board?.counts[i] ?? 0
          const showMine = status === 'lost' && mine && !flagged
          const wrongFlag = status === 'lost' && flagged && !mine
          const isHint = hint?.cell === i
          let cls = 'bg-slate-100 hover:bg-white dark:bg-slate-600 dark:hover:bg-slate-500'
          if (isOpen) cls = 'bg-white dark:bg-slate-950'
          if (boom === i) cls = 'bg-rose-500'
          else if (showMine) cls = 'bg-rose-100 dark:bg-rose-500/25'
          return (
            <button
              key={i}
              role="gridcell"
              data-cell={i}
              aria-label={isOpen ? (n ? `${n} nearby mines` : 'empty') : flagged ? 'flagged' : 'unopened'}
              onClick={() => {
                if (longPressed.current) {
                  longPressed.current = false
                  return
                }
                if (flagMode && !isOpen) toggleFlag(i)
                else open(i)
              }}
              onContextMenu={(e) => {
                e.preventDefault()
                toggleFlag(i)
              }}
              onPointerDown={(e) => {
                if (e.pointerType === 'mouse') return
                longPressed.current = false
                window.clearTimeout(pressTimer.current)
                pressTimer.current = window.setTimeout(() => {
                  longPressed.current = true
                  toggleFlag(i)
                }, 420)
              }}
              onPointerUp={() => window.clearTimeout(pressTimer.current)}
              onPointerLeave={() => window.clearTimeout(pressTimer.current)}
              onPointerCancel={() => window.clearTimeout(pressTimer.current)}
              onKeyDown={(e) => onKey(e, i)}
              className={`relative flex aspect-square items-center justify-center rounded-md text-base font-extrabold leading-none transition-colors sm:text-lg ${cls} ${NUMBER_COLORS[n]} ${isHint ? 'demo-pulse z-10 ring-4 ' + (hint?.mine ? 'ring-rose-500' : 'ring-emerald-500') : 'focus-visible:outline-2 focus-visible:outline-indigo-500'}`}
            >
              {isOpen ? (n || '') : flagged ? (wrongFlag ? '❌' : '🚩') : showMine || boom === i ? '💣' : isHint && hint?.mine ? '💣' : ''}
            </button>
          )
        })}
      </div>

      {note && <p className="mt-3 rounded-2xl bg-amber-50 px-4 py-2 text-center text-sm text-amber-800 ring-1 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-200 dark:ring-amber-500/30">{note}</p>}
      {hint && <p className="mt-3 text-center text-sm text-indigo-600 dark:text-indigo-300">{hint.mine ? 'The red-ringed square is certainly a mine. Flag it.' : 'The green-ringed square is certainly safe. Open it.'}</p>}

      {!over ? (
        <div className="mt-4 grid grid-cols-3 gap-2">
          <button onClick={() => setFlagMode((m) => !m)} aria-pressed={flagMode} className={`${ghostBtn} ${flagMode ? '!bg-indigo-600 !text-white !ring-indigo-600' : ''}`}>
            {flagMode ? '🚩 Flagging' : '⛏️ Digging'}
          </button>
          <button onClick={askHint} className={ghostBtn}>
            💡 Hint
          </button>
          <button onClick={reset} className={ghostBtn}>
            New board
          </button>
        </div>
      ) : (
        <ResultCard
          tone={status === 'won' ? 'win' : 'neutral'}
          title={status === 'won' ? 'Field cleared! 🎉' : 'Boom! 💥'}
          detail={status === 'won' ? `${fmt(elapsed)} · ${hints} ${hints === 1 ? 'hint' : 'hints'}` : 'This board could be solved without guessing. Look for what the numbers force.'}
          extra={status === 'won' && newBest ? `New best time for ${MINE_LEVEL_LABEL[level]}!` : undefined}
          buttons={[
            { label: 'New board', onClick: onNext, primary: true },
            { label: 'Change difficulty', onClick: onExit },
          ]}
        />
      )}
    </div>
  )
}
