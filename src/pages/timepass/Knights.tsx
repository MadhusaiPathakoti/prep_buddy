import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import HowToPlay from '../../components/timepass/HowToPlay'
import KnightsDemo from '../../components/timepass/demos/KnightsDemo'
import { KNIGHTS_LEVELS, KNIGHTS_LEVEL_LABEL, KNIGHTS_SIZES, generateKnights, reasoningTable, type KnightsLevel, type KnightsSize } from '../../lib/timepass/knights'
import { getBestTime, recordSolved } from '../../lib/timepass/knightsStore'

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

const SIZE_HINT: Record<KnightsSize, string> = { 3: 'Quick', 4: 'Standard', 5: 'Challenge' }
const LEVEL_HINT: Record<KnightsLevel, string> = { easy: 'Plain statements', medium: 'Adds either/or', hard: 'Adds if-then and counts' }

interface Settings {
  size: KnightsSize
  level: KnightsLevel
  /** Bumps for every new puzzle so the same settings give a fresh one. */
  round: number
}

export default function Knights() {
  const [settings, setSettings] = useState<Settings | null>(null)
  const [size, setSize] = useState<KnightsSize>(3)
  const [level, setLevel] = useState<KnightsLevel>('easy')

  if (settings) {
    return <PuzzleView key={settings.round} size={settings.size} level={settings.level} onNext={() => setSettings({ ...settings, round: settings.round + 1 })} onExit={() => setSettings(null)} />
  }

  const best = getBestTime(size, level)
  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <Link to="/timepass" className="text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600">
        ← Timepass
      </Link>
      <h1 className="mb-1 mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">Knights &amp; Knaves</h1>
      <p className="mb-4 text-slate-500 dark:text-slate-400">The classic truth-teller and liar puzzle. Every puzzle has exactly one answer you can reach by logic alone.</p>

      <div className="mb-6">
        <h2 className="mb-2 font-bold text-slate-900 dark:text-slate-100">Watch a sample play</h2>
        <KnightsDemo />
      </div>

      <div className="mb-6 rounded-3xl bg-white p-5 text-sm text-slate-600 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700">
        <h2 className="mb-2 font-bold text-slate-900 dark:text-slate-100">How to play</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            On this island every person is either a <b>knight</b>, who <b>always tells the truth</b>, or a <b>knave</b>, who <b>always lies</b>.
          </li>
          <li>Each person says one thing. Work out who is a knight and who is a knave.</li>
          <li>Try assuming someone is a knight, follow what that forces, and look for a contradiction. That is how these puzzles are solved in reasoning exams.</li>
        </ul>
      </div>

      <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">People</h2>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {KNIGHTS_SIZES.map((s) => (
            <button
              key={s}
              onClick={() => setSize(s)}
              className={`rounded-2xl px-3 py-3 text-center transition ${size === s ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600'}`}
            >
              <span className="block text-lg font-bold">{s}</span>
              <span className={`text-xs ${size === s ? 'text-indigo-100' : 'text-slate-400 dark:text-slate-400'}`}>{SIZE_HINT[s]}</span>
            </button>
          ))}
        </div>

        <h2 className="mt-5 text-sm font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">Difficulty</h2>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {KNIGHTS_LEVELS.map((l) => (
            <button
              key={l}
              onClick={() => setLevel(l)}
              className={`rounded-2xl px-3 py-3 text-center transition ${level === l ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600'}`}
            >
              <span className="block text-lg font-bold">{KNIGHTS_LEVEL_LABEL[l]}</span>
              <span className={`text-xs ${level === l ? 'text-indigo-100' : 'text-slate-400 dark:text-slate-400'}`}>{LEVEL_HINT[l]}</span>
            </button>
          ))}
        </div>

        <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">{best !== null ? `Your best here: ${fmt(best)}` : 'No best time here yet.'}</p>
        <button onClick={() => setSettings({ size, level, round: 0 })} className="mt-4 w-full rounded-2xl bg-indigo-600 py-3 text-lg font-bold text-white transition hover:bg-indigo-700">
          Start
        </button>
      </div>
    </div>
  )
}

type Guess = boolean | null

function PuzzleView({ size, level, onNext, onExit }: { size: KnightsSize; level: KnightsLevel; onNext: () => void; onExit: () => void }) {
  const puzzle = useMemo(() => generateKnights(size, level), [size, level])
  const [answers, setAnswers] = useState<Guess[]>(() => new Array(size).fill(null))
  const [locked, setLocked] = useState<boolean[]>(() => new Array(size).fill(false))
  const [elapsed, setElapsed] = useState(0)
  const [mistakes, setMistakes] = useState(0)
  const [hints, setHints] = useState(0)
  const [message, setMessage] = useState<string | null>(null)
  const [status, setStatus] = useState<'playing' | 'solved' | 'gaveup'>('playing')
  const [newBest, setNewBest] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)

  // the clock stands still while the how-to-play dialog is open
  useEffect(() => {
    if (status !== 'playing' || helpOpen) return
    const id = window.setInterval(() => {
      if (!document.hidden) setElapsed((e) => e + 1)
    }, 1000)
    return () => window.clearInterval(id)
  }, [status, helpOpen])

  const playing = status === 'playing'
  const allChosen = answers.every((a) => a !== null)
  const table = useMemo(() => reasoningTable(puzzle), [puzzle])

  const choose = (i: number, knight: boolean) => {
    if (!playing || locked[i]) return
    setMessage(null)
    setAnswers((a) => a.map((v, k) => (k === i ? (v === knight ? null : knight) : v)))
  }

  const check = () => {
    if (!playing || !allChosen) return
    if (answers.every((a, i) => a === puzzle.solution[i])) {
      setStatus('solved')
      setMessage(null)
      setNewBest(recordSolved(size, level, elapsed))
    } else {
      setMistakes((m) => m + 1)
      setMessage('Not quite. Re-read each statement: a knight’s must be true, and a knave’s must be false.')
    }
  }

  const hint = () => {
    if (!playing) return
    // reveal a person whose answer is missing or wrong
    const open = puzzle.solution.map((_, i) => i).filter((i) => !locked[i] && answers[i] !== puzzle.solution[i])
    if (open.length === 0) return
    const at = open[Math.floor(Math.random() * open.length)]
    setAnswers((a) => a.map((v, k) => (k === at ? puzzle.solution[at] : v)))
    setLocked((l) => l.map((v, k) => v || k === at))
    setHints((h) => h + 1)
    setMessage(null)
  }

  const giveUp = () => {
    if (!playing) return
    setAnswers(puzzle.solution.slice())
    setStatus('gaveup')
    setMessage(null)
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-6">
      <div className="flex items-center justify-between">
        <button onClick={onExit} className="text-sm text-slate-400 hover:text-slate-600 dark:text-slate-500">
          ← Knights &amp; Knaves menu
        </button>
        <span className="flex items-center gap-3">
          <HowToPlay title="How to play Knights &amp; Knaves" onOpenChange={setHelpOpen}>
            <KnightsDemo />
          </HowToPlay>
          <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
            {size} people · {KNIGHTS_LEVEL_LABEL[level]}
          </span>
        </span>
      </div>

      <div className="mb-4 mt-3 flex items-center justify-between text-sm">
        <span className="rounded-full bg-white px-3 py-1 font-mono font-semibold text-slate-700 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700">⏱ {fmt(elapsed)}</span>
        <span className="text-slate-500 dark:text-slate-400">
          Mistakes <b className={mistakes ? 'text-rose-600 dark:text-rose-400' : 'text-slate-700 dark:text-slate-200'}>{mistakes}</b> · Hints <b className="text-slate-700 dark:text-slate-200">{hints}</b>
        </span>
      </div>

      <p className="mb-3 text-sm text-slate-500 dark:text-slate-400">
        You meet {size} islanders. Knights always tell the truth; knaves always lie. Who is who?
      </p>

      <ul className="space-y-3">
        {puzzle.people.map((p, i) => {
          const a = answers[i]
          const revealed = status !== 'playing'
          const right = revealed && a === puzzle.solution[i]
          return (
            <li key={p.name} className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-lg font-extrabold text-white">{p.name}</span>
                <p className="flex-1 rounded-2xl rounded-tl-sm bg-slate-100 px-4 py-2 text-slate-800 dark:bg-slate-700 dark:text-slate-100">
                  <span className="mr-1 text-slate-400">&ldquo;</span>
                  {p.text}
                  <span className="ml-1 text-slate-400">&rdquo;</span>
                </p>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 text-sm font-semibold">
                {[true, false].map((isKnight) => {
                  const on = a === isKnight
                  const tone = revealed && on ? (right ? 'bg-emerald-600 text-white ring-emerald-600' : 'bg-rose-600 text-white ring-rose-600') : on ? 'bg-indigo-600 text-white ring-indigo-600' : 'bg-white text-slate-700 ring-slate-200 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700 dark:hover:bg-slate-700'
                  return (
                    <button
                      key={String(isKnight)}
                      onClick={() => choose(i, isKnight)}
                      aria-pressed={on}
                      disabled={!playing || locked[i]}
                      className={`rounded-xl py-2.5 ring-1 transition disabled:cursor-default ${tone}`}
                    >
                      {isKnight ? '🛡️ Knight' : '🎭 Knave'}
                      {locked[i] && on ? ' · hint' : ''}
                    </button>
                  )
                })}
              </div>
            </li>
          )
        })}
      </ul>

      {message && <p className="mt-4 rounded-2xl bg-amber-50 px-4 py-2 text-center text-sm text-amber-800 ring-1 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-200 dark:ring-amber-500/30">{message}</p>}

      {playing ? (
        <div className="mt-4">
          <button onClick={check} disabled={!allChosen} className="w-full rounded-2xl bg-indigo-600 py-3 text-lg font-bold text-white transition hover:bg-indigo-700 disabled:opacity-40">
            Check my answer
          </button>
          <div className="mt-2 grid grid-cols-2 gap-2 text-sm font-semibold">
            <button onClick={hint} className="rounded-xl bg-white py-2.5 text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700 dark:hover:bg-slate-700">
              💡 Hint
            </button>
            <button onClick={giveUp} className="rounded-xl bg-white py-2.5 text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700 dark:hover:bg-slate-700">
              Show the answer
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          <div
            className={`rounded-3xl p-6 text-center ring-1 ${
              status === 'solved' ? 'bg-emerald-50 ring-emerald-200 dark:bg-emerald-500/10 dark:ring-emerald-500/30' : 'bg-slate-50 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700'
            }`}
          >
            {status === 'solved' ? (
              <>
                <p className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-300">Solved! 🎉</p>
                <p className="mt-1 text-slate-600 dark:text-slate-300">
                  {fmt(elapsed)} · {mistakes} {mistakes === 1 ? 'mistake' : 'mistakes'} · {hints} {hints === 1 ? 'hint' : 'hints'}
                </p>
                {newBest && (
                  <p className="mt-1 text-sm font-semibold text-amber-600 dark:text-amber-400">
                    New best time for {size} people, {KNIGHTS_LEVEL_LABEL[level]}!
                  </p>
                )}
              </>
            ) : (
              <p className="text-lg font-bold text-slate-700 dark:text-slate-200">Here is the answer. This one does not count towards your record.</p>
            )}
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <button onClick={onNext} className="rounded-2xl bg-indigo-600 px-6 py-2.5 font-bold text-white hover:bg-indigo-700">
                Next puzzle
              </button>
              <button onClick={onExit} className="rounded-2xl bg-white px-6 py-2.5 font-bold text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700">
                Change settings
              </button>
            </div>
          </div>

          <details className="rounded-3xl bg-white p-4 ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
            <summary className="cursor-pointer font-semibold text-slate-700 dark:text-slate-200">Why is this the only answer?</summary>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Every possible arrangement is listed. A ✓ means the person&apos;s statement fits what they would be (a knight said something true, or a knave said something false). Only one row has a ✓ for everybody.
            </p>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-center text-sm">
                <thead>
                  <tr className="text-slate-500 dark:text-slate-400">
                    {puzzle.people.map((p) => (
                      <th key={p.name} className="px-2 py-1 font-semibold">
                        {p.name}
                      </th>
                    ))}
                    <th className="px-2 py-1 font-semibold" aria-label="Verdict" />
                  </tr>
                </thead>
                <tbody>
                  {table.map((row, r) => (
                    <tr key={r} className={row.ok ? 'bg-emerald-50 font-semibold dark:bg-emerald-500/10' : ''}>
                      {row.assign.map((isKnight, i) => (
                        <td key={i} className="px-2 py-1">
                          <span className={isKnight ? 'text-indigo-600 dark:text-indigo-300' : 'text-slate-500 dark:text-slate-400'}>{isKnight ? 'Knight' : 'Knave'}</span>{' '}
                          <span className={row.fits[i] ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500 dark:text-rose-400'} aria-label={row.fits[i] ? 'fits' : 'does not fit'}>
                            {row.fits[i] ? '✓' : '✗'}
                          </span>
                        </td>
                      ))}
                      <td className="px-2 py-1 text-xs">{row.ok ? 'the answer' : ''}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </div>
      )}
    </div>
  )
}
