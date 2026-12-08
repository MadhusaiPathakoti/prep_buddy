import { useEffect, useMemo, useRef, useState } from 'react'
import NBackDemo from '../../components/timepass/demos/NBackDemo'
import { Choice, Pill, PlayHeader, ResultCard, SetupPage } from '../../components/timepass/ui'
import { primaryBtn } from '../../components/timepass/uiHelpers'
import {
  NBACK_LETTERS, NBACK_NS, NBACK_PACES, NBACK_PASS, NBACK_SCORED, NBACK_STIMULI, NBACK_TIMING, generateSequence, judgeItem, scoreSession, targetCount,
  type NBackN, type NBackPace, type NBackScore, type NBackStimulus,
} from '../../lib/timepass/nback'
import { getBestAccuracy, recordSession } from '../../lib/timepass/nbackStore'

const N_HINT: Record<NBackN, string> = { 1: 'Compare with the last one', 2: 'Two steps back', 3: 'Three steps back' }
const STIMULUS_LABEL: Record<NBackStimulus, string> = { squares: 'Squares', letters: 'Letters' }
const STIMULUS_HINT: Record<NBackStimulus, string> = { squares: 'Where it lights up', letters: 'Which letter' }
const PACE_LABEL: Record<NBackPace, string> = { relaxed: 'Relaxed', normal: 'Normal', fast: 'Fast' }
const PACE_HINT = Object.fromEntries(NBACK_PACES.map((p) => [p, `${(NBACK_TIMING[p].stepMs / 1000).toFixed(1)} s per item`])) as Record<NBackPace, string>

interface Settings {
  n: NBackN
  stimulus: NBackStimulus
  pace: NBackPace
  round: number
}

export default function NBack() {
  const [settings, setSettings] = useState<Settings | null>(null)
  const [n, setN] = useState<NBackN>(1)
  const [stimulus, setStimulus] = useState<NBackStimulus>('squares')
  const [pace, setPace] = useState<NBackPace>('relaxed')

  if (settings) {
    return (
      <Game
        key={settings.round}
        n={settings.n}
        stimulus={settings.stimulus}
        pace={settings.pace}
        onNext={(nextN) => setSettings({ ...settings, n: nextN ?? settings.n, round: settings.round + 1 })}
        onExit={() => setSettings(null)}
      />
    )
  }

  const best = getBestAccuracy(n, stimulus)
  return (
    <SetupPage
      title="N-back"
      intro="Squares or letters appear one at a time. Say when the one on screen matches the one from N steps ago. A classic working-memory workout."
      demo={<NBackDemo />}
      rules={
        <ul className="list-disc space-y-1 pl-5">
          <li>
            One item appears at a time. Press <b>Match</b> (or Space) when it is the <b>same as the one N steps back</b>. Do nothing when it is not.
          </li>
          <li>1-back: same as the previous one. 2-back: same as the one before that. 3-back: three before. The first N items cannot be compared yet.</li>
          <li>
            Each session has {NBACK_SCORED} scored items, and {targetCount()} of them are matches. Pressing on a non-match counts against you just like missing a match.
          </li>
          <li>Your score is balanced accuracy, so pressing every time or never pressing scores 50%. Reach {NBACK_PASS}% to see when it is time to try the next N.</li>
        </ul>
      }
    >
      <Choice title="N" first value={n} onChange={setN} options={NBACK_NS.map((v) => ({ value: v, label: `${v}-back`, hint: N_HINT[v] }))} />
      <Choice title="Items" value={stimulus} onChange={setStimulus} options={NBACK_STIMULI.map((v) => ({ value: v, label: STIMULUS_LABEL[v], hint: STIMULUS_HINT[v] }))} />
      <Choice title="Pace" value={pace} onChange={setPace} options={NBACK_PACES.map((v) => ({ value: v, label: PACE_LABEL[v], hint: PACE_HINT[v] }))} />
      <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">{best !== null ? `Your best accuracy here: ${best}%` : 'No best score here yet.'}</p>
      <button onClick={() => setSettings({ n, stimulus, pace, round: 0 })} className={`${primaryBtn} mt-4`}>
        Start
      </button>
    </SetupPage>
  )
}

type Phase = 'ready' | 'play' | 'done'

const DOT: Record<NonNullable<ReturnType<typeof judgeItem>>, string> = {
  hit: 'bg-emerald-500',
  rejection: 'bg-slate-300 dark:bg-slate-600',
  miss: 'bg-rose-500',
  'false-alarm': 'bg-amber-500',
}

function Game({ n, stimulus, pace, onNext, onExit }: { n: NBackN; stimulus: NBackStimulus; pace: NBackPace; onNext: (n?: NBackN) => void; onExit: () => void }) {
  const seq = useMemo(() => generateSequence(n), [n])
  const timing = NBACK_TIMING[pace]
  const [phase, setPhase] = useState<Phase>('ready')
  const [idx, setIdx] = useState(0)
  const [lit, setLit] = useState(false)
  const [pressed, setPressed] = useState<boolean[]>([])
  const pressedRef = useRef<boolean[]>([])
  const [score, setScore] = useState<NBackScore | null>(null)
  const [newBest, setNewBest] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [tabHidden, setTabHidden] = useState(() => typeof document !== 'undefined' && document.hidden)
  const paused = helpOpen || tabHidden
  const playing = phase === 'play'

  useEffect(() => {
    const onVis = () => {
      setTabHidden(document.hidden)
      if (!document.hidden) setLit(true)
    }
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [])

  // each item: lit for showMs, then dark until stepMs, then the next one (the last item waits its full step so it can be answered)
  useEffect(() => {
    if (!playing || paused) return
    const hide = window.setTimeout(() => setLit(false), timing.showMs)
    const next = window.setTimeout(() => {
      if (idx < seq.length - 1) {
        setIdx(idx + 1)
        setLit(true)
        return
      }
      const s = scoreSession(seq, n, pressedRef.current)
      setScore(s)
      setNewBest(recordSession(n, stimulus, s.accuracy))
      setPhase('done')
    }, timing.stepMs)
    return () => {
      window.clearTimeout(hide)
      window.clearTimeout(next)
    }
  }, [playing, paused, idx, seq, n, stimulus, timing.showMs, timing.stepMs])

  const start = () => {
    pressedRef.current = []
    setPressed([])
    setIdx(0)
    setLit(true)
    setPhase('play')
  }

  const press = () => {
    if (!playing || paused || pressedRef.current[idx]) return
    pressedRef.current[idx] = true
    setPressed([...pressedRef.current])
  }

  const pressRef = useRef(press)
  useEffect(() => {
    pressRef.current = press
  })
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return
      const t = e.target as HTMLElement | null
      if (t && (t.tagName === 'BUTTON' || t.tagName === 'INPUT' || t.tagName === 'A')) return
      if (e.key === ' ' || e.key.toLowerCase() === 'm') {
        e.preventDefault()
        pressRef.current()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const cur = seq[idx]
  const donePressed = phase === 'done' ? pressedRef.current : pressed
  const doneCount = phase === 'done' ? seq.length : idx
  const pressedNow = !!pressed[idx]
  const eligible = score !== null && score.accuracy >= NBACK_PASS && n < 3

  return (
    <div className="mx-auto max-w-xl px-4 py-6">
      <PlayHeader
        menu="N-back"
        onExit={onExit}
        helpTitle="How to play N-back"
        demo={<NBackDemo />}
        onHelpChange={(open) => {
          setHelpOpen(open)
          if (!open) setLit(true)
        }}
        info={`${n}-back · ${STIMULUS_LABEL[stimulus]} · ${PACE_LABEL[pace]}`}
      />

      <div className="mb-4 mt-3 flex items-center justify-between text-sm">
        <Pill mono>
          {phase === 'ready' ? `0 / ${seq.length}` : `${Math.min(idx + 1, seq.length)} / ${seq.length}`}
        </Pill>
        <span className="text-slate-500 dark:text-slate-400">
          Match when it is the same as <b className="text-slate-700 dark:text-slate-200">{n === 1 ? 'the previous one' : `${n} back`}</b>
        </span>
      </div>

      <div className="relative mx-auto w-48">
        {stimulus === 'squares' ? (
          <div role="img" aria-label="Item display" className="grid grid-cols-3 gap-2 rounded-3xl bg-slate-200 p-3 dark:bg-slate-900">
            {Array.from({ length: 9 }, (_, i) => (
              <div key={i} className={`aspect-square rounded-xl transition-colors duration-100 ${playing && lit && !paused && cur === i ? 'bg-indigo-600 shadow-[0_0_16px_4px_rgba(99,102,241,0.5)] dark:bg-indigo-400' : 'bg-slate-300 dark:bg-slate-700'}`} />
            ))}
          </div>
        ) : (
          <div role="img" aria-label="Item display" className="flex aspect-square items-center justify-center rounded-3xl bg-slate-200 text-7xl font-extrabold text-indigo-700 dark:bg-slate-900 dark:text-indigo-300">
            {playing && lit && !paused ? NBACK_LETTERS[cur] : <span className="text-4xl text-slate-400 dark:text-slate-600">+</span>}
          </div>
        )}
        {paused && playing && <div className="absolute inset-0 flex items-center justify-center rounded-3xl bg-slate-900/60 text-lg font-bold text-white">Paused</div>}
      </div>

      <p aria-live="polite" className="sr-only">
        {playing && lit && !paused ? (stimulus === 'letters' ? `Letter ${NBACK_LETTERS[cur]}` : `Square ${Math.floor(cur / 3) + 1}, ${(cur % 3) + 1}`) : ''}
      </p>

      <div className="mx-auto mt-4 flex max-w-[26rem] flex-wrap justify-center gap-1.5" aria-hidden="true">
        {seq.map((_, i) => {
          const kind = i < doneCount ? judgeItem(seq, n, i, !!donePressed[i]) : null
          return <span key={i} className={`h-2.5 w-2.5 rounded-full ${kind ? DOT[kind] : i < n ? 'border border-dashed border-slate-400 dark:border-slate-500' : 'bg-slate-100 dark:bg-slate-800'}`} />
        })}
      </div>

      {phase === 'ready' && (
        <div className="mt-5 text-center">
          <p className="mb-3 text-sm text-slate-500 dark:text-slate-400">
            {seq.length} items, about {Math.round((seq.length * timing.stepMs) / 1000)} seconds. The first {n} {n === 1 ? 'item is' : 'items are'} just for remembering.
          </p>
          <button onClick={start} className={primaryBtn}>
            Start
          </button>
        </div>
      )}
      {phase === 'play' && (
        <button
          onClick={press}
          disabled={paused}
          className={`mt-5 w-full rounded-2xl py-5 text-xl font-extrabold transition active:scale-[0.98] ${pressedNow ? 'bg-emerald-500 text-white' : 'bg-indigo-600 text-white hover:bg-indigo-700'} disabled:opacity-60`}
        >
          {pressedNow ? 'Match ✓' : 'Match'} <span className="ml-1 hidden text-sm font-semibold opacity-80 sm:inline">(Space)</span>
        </button>
      )}
      {phase === 'done' && score && (
        <>
          <ResultCard
            tone={score.accuracy >= NBACK_PASS ? 'win' : 'neutral'}
            title={`${score.accuracy}% accuracy`}
            detail={`Caught ${score.hits} of ${score.targets} matches · ${score.falseAlarms} false ${score.falseAlarms === 1 ? 'alarm' : 'alarms'} · ${score.misses} missed${eligible ? ` · Ready for ${n + 1}-back?` : ''}`}
            extra={newBest ? `New best for ${n}-back with ${STIMULUS_LABEL[stimulus].toLowerCase()}!` : undefined}
            buttons={[
              ...(eligible ? [{ label: `Try ${n + 1}-back`, onClick: () => onNext((n + 1) as NBackN), primary: true }] : []),
              { label: 'Play again', onClick: () => onNext(), primary: !eligible },
              { label: 'Change settings', onClick: onExit },
            ]}
          />
          <div className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1">
              <i className={`h-2.5 w-2.5 rounded-full ${DOT.hit}`} /> caught a match
            </span>
            <span className="flex items-center gap-1">
              <i className={`h-2.5 w-2.5 rounded-full ${DOT.miss}`} /> missed a match
            </span>
            <span className="flex items-center gap-1">
              <i className={`h-2.5 w-2.5 rounded-full ${DOT['false-alarm']}`} /> pressed on a non-match
            </span>
            <span className="flex items-center gap-1">
              <i className={`h-2.5 w-2.5 rounded-full ${DOT.rejection}`} /> correctly left alone
            </span>
          </div>
        </>
      )}
    </div>
  )
}
