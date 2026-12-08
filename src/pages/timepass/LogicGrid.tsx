import { useEffect, useMemo, useState } from 'react'
import LogicGridDemo from '../../components/timepass/demos/LogicGridDemo'
import { Choice, Pill, PlayHeader, ResultCard, SetupPage } from '../../components/timepass/ui'
import { fmt, ghostBtn, primaryBtn } from '../../components/timepass/uiHelpers'
import { CATEGORY_COUNT, GRID_LEVELS, autoCrossed, GRID_LEVEL_LABEL, GRID_SIZES, generateGrid, type GridLevel, type GridPuzzle, type GridSize } from '../../lib/timepass/logicgrid'
import { getBestTime, recordSolved } from '../../lib/timepass/logicgridStore'

const SIZE_HINT: Record<GridSize, string> = { 3: 'Quick', 4: 'Standard', 5: 'Challenge' }
const LEVEL_HINT: Record<GridLevel, string> = { easy: 'Is / is not', medium: 'Adds either-or', hard: 'Adds “exactly one”' }

interface Settings {
  size: GridSize
  level: GridLevel
  round: number
}

export default function LogicGrid() {
  const [settings, setSettings] = useState<Settings | null>(null)
  const [size, setSize] = useState<GridSize>(3)
  const [level, setLevel] = useState<GridLevel>('easy')

  if (settings) {
    return <Game key={settings.round} size={settings.size} level={settings.level} onNext={() => setSettings({ ...settings, round: settings.round + 1 })} onExit={() => setSettings(null)} />
  }

  const best = getBestTime(size, level)
  return (
    <SetupPage
      title="Logic Grid"
      intro="Who owns what? Use the clues to match every person with their pet, drink and more. One answer, found by elimination."
      demo={<LogicGridDemo />}
      rules={
        <ul className="list-disc space-y-1 pl-5">
          <li>
            Each person has exactly <b>one</b> item from every category, and no two people share an item.
          </li>
          <li>
            Tap a square in a grid to cycle <b>✗</b> (cannot be) → <b>✓</b> (is) → blank. A ✓ crosses out the rest of its row and column for you.
          </li>
          <li>Read the clues and mark what they tell you. A clue like “is not” gives you a ✗; “is” gives you a ✓.</li>
          <li>
            Use the grids against each other: if the cat owner is Ann and Ann drinks tea, then the cat owner drinks tea.
          </li>
          <li>Win by marking the correct ✓ for every person in the top two grids.</li>
        </ul>
      }
    >
      <Choice title="People" first value={size} onChange={setSize} options={GRID_SIZES.map((s) => ({ value: s, label: String(s), hint: SIZE_HINT[s] }))} />
      <Choice title="Difficulty" value={level} onChange={setLevel} options={GRID_LEVELS.map((l) => ({ value: l, label: GRID_LEVEL_LABEL[l], hint: LEVEL_HINT[l] }))} />
      <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">{best !== null ? `Your best here: ${fmt(best)}` : 'No best time here yet.'}</p>
      <button onClick={() => setSettings({ size, level, round: 0 })} className={`${primaryBtn} mt-4`}>
        Start
      </button>
    </SetupPage>
  )
}

/** A mark in a cell: 0 blank, 1 ✗, 2 ✓. */
type Mark = 0 | 1 | 2

/** Grids are listed for every pair of categories (a before b); the first CATEGORY_COUNT - 1 involve the people and decide the win. */
const PAIRS: [number, number][] = []
for (let a = 0; a < CATEGORY_COUNT; a++) for (let b = a + 1; b < CATEGORY_COUNT; b++) PAIRS.push([a, b])

function Game({ size, level, onNext, onExit }: { size: GridSize; level: GridLevel; onNext: () => void; onExit: () => void }) {
  const puzzle = useMemo(() => generateGrid(size, level), [size, level])
  // marks[pair][row * size + col] with rows = items of the pair's second category, columns = items of its first
  const [marks, setMarks] = useState<Mark[][]>(() => PAIRS.map(() => new Array<Mark>(size * size).fill(0)))
  const [struck, setStruck] = useState<boolean[]>(() => new Array(puzzle.clues.length).fill(false))
  const [elapsed, setElapsed] = useState(0)
  const [mistakes, setMistakes] = useState(0)
  const [hints, setHints] = useState(0)
  const [wrong, setWrong] = useState<Set<string>>(new Set())
  const [note, setNote] = useState<string | null>(null)
  const [newBest, setNewBest] = useState(false)
  const [gaveUp, setGaveUp] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)

  const truth = (pair: number, row: number, col: number) => {
    const [a, b] = PAIRS[pair]
    return puzzle.solution[a][col] === puzzle.solution[b][row]
  }
  const complete = (m: Mark[][]) => PAIRS.every(([a], pi) => a !== 0 || m[pi].every((v, k) => (v === 2) === truth(pi, Math.floor(k / size), k % size)))
  const solved = !gaveUp && complete(marks)
  const playing = !solved && !gaveUp

  useEffect(() => {
    if (!playing || helpOpen) return
    const id = window.setInterval(() => {
      if (!document.hidden) setElapsed((e) => e + 1)
    }, 1000)
    return () => window.clearInterval(id)
  }, [playing, helpOpen])

  const setMark = (pair: number, k: number, v: Mark) => {
    const next = marks.map((g, gi) => (gi === pair ? g.map((x, i) => (i === k ? v : x)) : g))
    setMarks(next)
    setWrong(new Set())
    setNote(null)
    if (complete(next)) setNewBest(recordSolved(size, level, elapsed))
  }
  const cycle = (pair: number, k: number) => {
    if (!playing || helpOpen) return
    setMark(pair, k, ((marks[pair][k] + 1) % 3) as Mark)
  }

  const check = () => {
    const bad = new Set<string>()
    marks.forEach((g, pi) =>
      g.forEach((v, k) => {
        if (v === 0) return
        if ((v === 2) !== truth(pi, Math.floor(k / size), k % size)) bad.add(`${pi}-${k}`)
      }),
    )
    setWrong(bad)
    if (bad.size) {
      setMistakes((m) => m + 1)
      setNote(`${bad.size} ${bad.size === 1 ? 'mark is' : 'marks are'} wrong (ringed in red). Tap one to change it.`)
    } else setNote('Everything you have marked so far is correct. Keep going!')
  }

  const hint = () => {
    // fill in one correct ✓ in the people grids that is not marked yet
    const options: [number, number][] = []
    PAIRS.forEach(([a], pi) => {
      if (a !== 0) return
      marks[pi].forEach((v, k) => {
        if (truth(pi, Math.floor(k / size), k % size) && v !== 2) options.push([pi, k])
      })
    })
    if (!options.length) return
    const [pi, k] = options[Math.floor(Math.random() * options.length)]
    setMark(pi, k, 2)
    setHints((h) => h + 1)
  }

  const showAnswer = () => {
    setMarks(PAIRS.map((_, pi) => Array.from({ length: size * size }, (_, k) => (truth(pi, Math.floor(k / size), k % size) ? 2 : 1) as Mark)))
    setGaveUp(true)
    setWrong(new Set())
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-6">
      <PlayHeader menu="Logic Grid" onExit={onExit} helpTitle="How to play Logic Grid" demo={<LogicGridDemo />} onHelpChange={setHelpOpen} info={`${size} people · ${GRID_LEVEL_LABEL[level]}`} />

      <div className="mb-3 mt-3 flex items-center justify-between text-sm">
        <Pill mono>⏱ {fmt(elapsed)}</Pill>
        <span className="text-slate-500 dark:text-slate-400">
          Mistakes <b className={mistakes ? 'text-rose-600 dark:text-rose-400' : 'text-slate-700 dark:text-slate-200'}>{mistakes}</b> · Hints <b className="text-slate-700 dark:text-slate-200">{hints}</b>
        </span>
      </div>

      <Clues puzzle={puzzle} struck={struck} onToggle={(i) => setStruck((s) => s.map((v, k) => (k === i ? !v : v)))} />

      <div className="mt-4 space-y-4">
        {PAIRS.map(([a, b], pi) => (
          <Grid key={pi} puzzle={puzzle} a={a} b={b} marks={marks[pi]} wrong={wrong} pair={pi} disabled={!playing} onCycle={(k) => cycle(pi, k)} />
        ))}
      </div>

      {note && <p className="mt-4 rounded-2xl bg-amber-50 px-4 py-2 text-center text-sm text-amber-800 ring-1 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-200 dark:ring-amber-500/30">{note}</p>}

      {playing ? (
        <div className="mt-4 grid grid-cols-3 gap-2">
          <button onClick={check} className={ghostBtn}>
            Check my marks
          </button>
          <button onClick={hint} className={ghostBtn}>
            💡 Hint
          </button>
          <button onClick={showAnswer} className={ghostBtn}>
            Show answer
          </button>
        </div>
      ) : (
        <ResultCard
          tone={solved ? 'win' : 'neutral'}
          title={solved ? 'Solved! 🎉' : 'Here is the answer.'}
          detail={solved ? `${fmt(elapsed)} · ${mistakes} ${mistakes === 1 ? 'mistake' : 'mistakes'} · ${hints} ${hints === 1 ? 'hint' : 'hints'}` : 'This one does not count towards your record.'}
          extra={solved && newBest ? `New best time for ${size} people, ${GRID_LEVEL_LABEL[level]}!` : undefined}
          buttons={[
            { label: 'Next puzzle', onClick: onNext, primary: true },
            { label: 'Change settings', onClick: onExit },
          ]}
        />
      )}
    </div>
  )
}

function Clues({ puzzle, struck, onToggle }: { puzzle: GridPuzzle; struck: boolean[]; onToggle: (i: number) => void }) {
  return (
    <div className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
      <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">Clues (tap one to tick it off)</h2>
      <ol className="space-y-1.5">
        {puzzle.texts.map((t, i) => (
          <li key={i}>
            <button onClick={() => onToggle(i)} aria-pressed={struck[i]} className={`flex w-full gap-2 rounded-xl px-2 py-1 text-left text-sm transition hover:bg-slate-50 dark:hover:bg-slate-700 ${struck[i] ? 'text-slate-400 line-through dark:text-slate-500' : 'text-slate-800 dark:text-slate-100'}`}>
              <span className="w-5 shrink-0 font-bold text-indigo-600 dark:text-indigo-300">{i + 1}.</span>
              <span>{t}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  )
}

function Grid({ puzzle, a, b, marks, wrong, pair, disabled, onCycle }: { puzzle: GridPuzzle; a: number; b: number; marks: Mark[]; wrong: Set<string>; pair: number; disabled: boolean; onCycle: (k: number) => void }) {
  const n = puzzle.size
  const ca = puzzle.cats[a]
  const cb = puzzle.cats[b]
  const auto = autoCrossed(marks, n)
  return (
    <div className="rounded-3xl bg-white p-3 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
      <h3 className="mb-2 px-1 text-sm font-bold text-slate-700 dark:text-slate-200">
        {ca.name} × {cb.name}
      </h3>
      <div className="overflow-x-auto">
        <table className="mx-auto border-separate border-spacing-1 text-center">
          <thead>
            <tr>
              <th />
              {ca.items.map((it, c) => (
                <th key={it} className="w-10 px-0.5 pb-1 text-[11px] font-semibold leading-tight text-slate-500 dark:text-slate-400 sm:w-12">
                  <span className="block text-base">{ca.emoji[c]}</span>
                  {it}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {cb.items.map((it, r) => (
              <tr key={it}>
                <th className="pr-2 text-right text-[11px] font-semibold leading-tight text-slate-500 dark:text-slate-400">
                  <span className="mr-1 text-base">{cb.emoji[r]}</span>
                  {it}
                </th>
                {ca.items.map((_, c) => {
                  const k = r * n + c
                  const v = marks[k]
                  const isAuto = auto[k]
                  const bad = wrong.has(`${pair}-${k}`)
                  return (
                    <td key={c} className="p-0">
                      <button
                        onClick={() => onCycle(k)}
                        disabled={disabled}
                        aria-label={`${ca.items[c]} and ${it}: ${v === 2 ? 'yes' : v === 1 ? 'no' : isAuto ? 'ruled out' : 'unknown'}`}
                        className={`flex h-9 w-9 items-center justify-center rounded-lg text-lg font-extrabold transition sm:h-10 sm:w-10 ${
                          v === 2 ? 'bg-emerald-500 text-white' : v === 1 ? 'bg-slate-200 text-rose-500 dark:bg-slate-700' : 'bg-slate-100 text-slate-300 hover:bg-slate-200 dark:bg-slate-700/60 dark:text-slate-600 dark:hover:bg-slate-600'
                        } ${bad ? 'ring-2 ring-rose-500' : ''}`}
                      >
                        {v === 2 ? '✓' : v === 1 ? '✗' : isAuto ? '·' : ''}
                      </button>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
