import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Keyboard from '../../components/typing/Keyboard'
import { fingerHint, FINGERS, FINGER_SHORT, keyFor, shiftSide } from '../../lib/typing/keyboard'
import { buildDrill, DRILL_CONTENT, lessonById, nextLesson, STAGES, type DrillContent, type TypingMode } from '../../lib/typing/lessons'
import { analyse, buildReplay, weakKeys, type Keystroke, type SessionMetrics } from '../../lib/typing/metrics'
import { getGuidedKeys, getKeyTotals, markGuided, recordSession, resetGuided, starsFor } from '../../lib/typing/store'

interface Spec {
  kind: 'lesson' | 'drill' | 'replay'
  id: string
  title: string
  subtitle?: string
  text: string
  mode: TypingMode
  seconds?: number
  targetWpm?: number
  focus?: string
  lessonId?: string
}

function specFromParams(p: { id?: string; content?: string; secs?: string }, weak: boolean): Spec | null {
  if (weak) {
    const keys = weakKeys(getKeyTotals(), 6).map((k) => k.key)
    const text = buildReplay({ keys })
    if (!text) return null
    return { kind: 'replay', id: 'weak-keys', title: 'Weak keys practice', subtitle: `Built from your history: ${keys.join(' ')}`, text, mode: 'strict', focus: keys.join('') }
  }
  if (p.id) {
    const l = lessonById(p.id)
    if (!l) return null
    const stage = STAGES.find((s) => s.id === l.stage)
    return { kind: 'lesson', id: l.id, title: l.title, subtitle: stage?.title, text: l.build(), mode: l.mode, targetWpm: l.targetWpm, focus: l.newKeys?.length && l.newKeys.length <= 10 ? l.newKeys : '', lessonId: l.id }
  }
  if (p.content && p.secs) {
    const c = DRILL_CONTENT.find((d) => d.id === p.content)
    const secs = Number(p.secs)
    if (!c || !(secs >= 10 && secs <= 600)) return null
    return { kind: 'drill', id: `drill-${c.id}-${secs}`, title: `${secs < 60 ? `${secs} s` : `${secs / 60} min`} drill`, subtitle: c.label, text: buildDrill(c.id as DrillContent, secs), mode: 'free', seconds: secs }
  }
  return null
}

export default function TypingPlay({ weak = false }: { weak?: boolean }) {
  const params = useParams()
  const [spec, setSpec] = useState<Spec | null>(() => specFromParams(params, weak))
  const [round, setRound] = useState(0)
  const [result, setResult] = useState<{ m: SessionMetrics; stars: number; newBest: boolean } | null>(null)

  const paramKey = `${params.id}|${params.content}|${params.secs}|${weak}`
  const lastKey = useRef(paramKey)
  useEffect(() => {
    if (lastKey.current === paramKey) return
    lastKey.current = paramKey
    setSpec(specFromParams(params, weak))
    setResult(null)
    setRound((r) => r + 1)
  }, [paramKey, params, weak])

  useEffect(() => { window.scrollTo({ top: 0 }) }, [round, result])

  if (!spec) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center text-slate-500 dark:text-slate-400">
        <p>{weak ? 'Not enough typing history yet to find your weak keys. Play a few lessons first.' : 'That lesson does not exist.'}</p>
        <Link to="/typing" className="mt-4 inline-block font-semibold text-indigo-600 dark:text-indigo-400">← Typing</Link>
      </div>
    )
  }

  const finish = (m: SessionMetrics) => {
    const stars = spec.targetWpm ? starsFor(m, spec.targetWpm) : 0
    const { newBest } = recordSession(
      { date: new Date().toISOString(), id: spec.id, title: spec.subtitle ? `${spec.subtitle} · ${spec.title}` : spec.title, kind: spec.kind, wpm: m.netWpm, accuracy: m.accuracy, seconds: m.seconds, errors: m.errors },
      m,
      spec.lessonId ? { id: spec.lessonId, stars } : undefined,
    )
    setResult({ m, stars, newBest })
  }

  const again = () => {
    const fresh = spec.kind === 'replay' ? spec : specFromParams(params, weak) ?? spec
    setSpec(fresh)
    setResult(null)
    setRound((r) => r + 1)
  }

  const replay = (m: SessionMetrics) => {
    const keys = weakKeys(m.perKey, 6, 1).map((k) => k.key)
    const text = buildReplay({ keys, confusions: m.confusions, words: m.mistakenWords })
    if (!text) return
    setSpec({ kind: 'replay', id: 'replay', title: 'Mistake replay', subtitle: spec.kind === 'replay' ? spec.subtitle : `From: ${spec.title}`, text, mode: 'strict', focus: keys.join('') })
    setResult(null)
    setRound((r) => r + 1)
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Link to="/typing" className="text-sm text-slate-400 hover:text-slate-600 dark:text-slate-500">← Typing</Link>
      <div className="mb-4 mt-1 flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">
          {spec.title}
          {spec.subtitle && <span className="ml-2 text-base font-medium text-slate-400 dark:text-slate-500">{spec.subtitle}</span>}
        </h1>
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-500 dark:bg-slate-700 dark:text-slate-300">
          {spec.mode === 'strict' ? 'Wrong keys must be retyped' : 'Backspace allowed'}
          {spec.targetWpm ? ` · target ${spec.targetWpm} WPM` : ''}
        </span>
      </div>
      {result ? (
        <Results spec={spec} m={result.m} stars={result.stars} newBest={result.newBest} onAgain={again} onReplay={() => replay(result.m)} />
      ) : (
        <Session key={round} spec={spec} onDone={finish} />
      )}
    </div>
  )
}

// ---------------- the typing session ----------------

function Session({ spec, onDone }: { spec: Spec; onDone: (m: SessionMetrics) => void }) {
  const { text, mode, seconds } = spec
  const [typed, setTyped] = useState('')
  const [errorAt, setErrorAt] = useState<Set<number>>(() => new Set())
  const [wrong, setWrong] = useState<string | null>(null)
  const [elapsed, setElapsed] = useState(0)
  const [started, setStarted] = useState(false)
  const [caps, setCaps] = useState(false)
  const [paused, setPaused] = useState(false)
  const [counts, setCounts] = useState({ n: 0, ok: 0 })
  // Hand guide: in lessons the hands show until each key (and each Shift) has been typed right once; "always" keeps them on.
  const [learnt, setLearnt] = useState<Set<string>>(() => getGuidedKeys())
  const [handsMode, setHandsMode] = useState<'auto' | 'always' | 'off'>(() => (spec.kind === 'lesson' ? 'auto' : 'off'))

  const log = useRef<Keystroke[]>([])
  const start = useRef<number | null>(null)
  const typedRef = useRef('')
  const done = useRef(false)
  const pausedAt = useRef<number | null>(null)

  const end = useCallback(() => {
    if (done.current) return
    done.current = true
    const lastKeyT = log.current.length ? log.current[log.current.length - 1].t / 1000 : 0
    // Timed drills count the clock (up to the limit); untimed sessions end at the last key pressed.
    const secs = seconds && start.current !== null ? Math.min(seconds, pausedAt.current ?? (performance.now() - start.current) / 1000) : lastKeyT
    onDone(analyse(text, log.current, typedRef.current, secs))
  }, [onDone, seconds, text])

  useEffect(() => {
    if (!started || paused) return
    const id = window.setInterval(() => {
      if (start.current === null) return
      const s = (performance.now() - start.current) / 1000
      setElapsed(s)
      if (seconds && s >= seconds) end()
    }, 100)
    return () => window.clearInterval(id)
  }, [started, paused, seconds, end])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (done.current || e.ctrlKey || e.metaKey || e.altKey) return
      setCaps(e.getModifierState?.('CapsLock') ?? false)
      if (paused) return
      const isChar = e.key.length === 1
      if (!isChar && e.key !== 'Backspace') return
      e.preventDefault()
      const now = performance.now()
      if (start.current === null) {
        if (!isChar) return
        start.current = now
        setStarted(true)
      }
      const t = now - start.current
      const cur = typedRef.current
      const idx = cur.length
      if (e.key === 'Backspace') {
        if (mode === 'free' && cur.length) {
          log.current.push({ exp: '', got: '\b', t, idx })
          typedRef.current = cur.slice(0, -1)
          setTyped(typedRef.current)
        }
        return
      }
      const exp = text[idx]
      if (exp === undefined) return
      log.current.push({ exp, got: e.key, t, idx })
      setCounts((c) => ({ n: c.n + 1, ok: c.ok + (e.key === exp ? 1 : 0) }))
      if (e.key !== exp) {
        setErrorAt((s) => new Set(s).add(idx))
        setWrong(e.key)
        window.setTimeout(() => setWrong((w) => (w === e.key ? null : w)), 250)
        if (mode === 'strict') return
      } else {
        setWrong(null)
        const ids = guideIds(exp)
        if (spec.kind === 'lesson') setLearnt((l) => {
          if (ids.every((id) => l.has(id))) return l
          markGuided(ids)
          return new Set([...l, ...ids])
        })
      }
      typedRef.current = cur + e.key
      setTyped(typedRef.current)
      if (typedRef.current.length >= text.length) end()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [text, mode, end, paused, spec.kind])

  // Keep the current line in view: the text box shows three lines and scrolls by line.
  const boxRef = useRef<HTMLDivElement>(null)
  const curRef = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const box = boxRef.current
    const cur = curRef.current
    if (!box || !cur) return
    const line = cur.offsetHeight || 40
    box.scrollTop = Math.max(0, cur.offsetTop - line * 0.9)
  }, [typed])

  const tokens = useMemo(() => {
    const out: { start: number; chars: string }[] = []
    let i = 0
    for (const part of text.split(/(?<= )/)) { out.push({ start: i, chars: part }); i += part.length }
    return out
  }, [text])

  const correct = useMemo(() => { let c = 0; for (let i = 0; i < typed.length; i++) if (typed[i] === text[i]) c++; return c }, [typed, text])
  const mins = Math.max(elapsed, 1) / 60
  const liveWpm = started ? Math.round(correct / 5 / mins) : 0
  const liveAcc = counts.n ? Math.round((counts.ok / counts.n) * 100) : 100
  const next = text[typed.length]
  const needsGuide = next !== undefined && guideIds(next).some((id) => !learnt.has(id))
  const showHands = handsMode === 'always' || (handsMode === 'auto' && next !== undefined && (!started || needsGuide))
  // Keep room for the hands while this text still has unlearnt keys, so the page does not jump each time they appear.
  const uniqueChars = useMemo(() => [...new Set(text)], [text])
  const reserveHands = handsMode === 'always' || (handsMode === 'auto' && (!started || uniqueChars.some((c) => guideIds(c).some((id) => !learnt.has(id)))))
  const progress = seconds ? Math.min(1, elapsed / seconds) : typed.length / text.length

  const pauseToggle = () => {
    if (!started) return
    if (!paused) {
      pausedAt.current = start.current !== null ? (performance.now() - start.current) / 1000 : 0
      setPaused(true)
    } else {
      // shift the start so the paused time does not count
      if (start.current !== null) start.current = performance.now() - (pausedAt.current ?? elapsed) * 1000
      pausedAt.current = null
      setPaused(false)
    }
  }

  return (
    <div>
      <div className="mb-3 grid grid-cols-3 gap-2 text-center">
        <LiveStat label="WPM" value={String(liveWpm)} />
        <LiveStat label="Accuracy" value={`${liveAcc}%`} />
        <LiveStat label={seconds ? 'Time left' : 'Time'} value={fmtSecs(seconds ? Math.max(0, seconds - elapsed) : elapsed)} />
      </div>
      <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
        <div className="h-full rounded-full bg-indigo-500 transition-[width]" style={{ width: `${progress * 100}%` }} />
      </div>

      <div className="relative rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
        <div ref={boxRef} className="relative h-[7.5rem] overflow-hidden font-mono text-xl leading-10 sm:text-2xl" aria-label="Text to type">
          {tokens.map((tok) => (
            <span key={tok.start} className="inline-block whitespace-pre">
              {[...tok.chars].map((ch, j) => {
                const i = tok.start + j
                const isCur = i === typed.length
                let cls = 'text-slate-400 dark:text-slate-500'
                if (i < typed.length) {
                  if (typed[i] !== ch) cls = 'bg-rose-200 text-rose-800 dark:bg-rose-500/30 dark:text-rose-200'
                  else if (errorAt.has(i)) cls = 'text-amber-600 dark:text-amber-400'
                  else cls = 'text-slate-900 dark:text-slate-100'
                }
                if (isCur) cls = `${wrong ? 'bg-rose-500' : 'bg-indigo-600'} text-white rounded-sm`
                return (
                  <span key={j} ref={isCur ? curRef : undefined} className={cls}>
                    {i < typed.length && typed[i] !== ch && ch === ' ' ? '·' : ch === ' ' && isCur ? ' ' : ch}
                  </span>
                )
              })}
            </span>
          ))}
        </div>
        {!started && (
          <div className="pointer-events-none absolute inset-x-0 -bottom-3 text-center">
            <span className="rounded-full bg-indigo-600 px-3 py-1 text-xs font-semibold text-white shadow">Start typing — the clock starts on your first key</span>
          </div>
        )}
        {paused && (
          <button onClick={pauseToggle} className="absolute inset-0 flex items-center justify-center rounded-3xl bg-white/80 text-lg font-bold text-slate-700 backdrop-blur-sm dark:bg-slate-900/80 dark:text-slate-200">
            Paused — click to resume
          </button>
        )}
      </div>

      <div className="mt-4 flex min-h-6 items-center justify-between gap-2 text-sm">
        <span className="text-slate-500 dark:text-slate-400">{next !== undefined ? <>Next: <b className="text-slate-800 dark:text-slate-100">{fingerHint(next)}</b></> : ' '}</span>
        {caps && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">Caps Lock is on</span>}
      </div>

      <div className="mt-3 rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
        {showHands && !started && (
          <p className="mb-3 text-center text-sm font-medium text-indigo-700 dark:text-indigo-300">
            Rest your fingers on <b>A S D F</b> and <b>J K L ;</b> (feel the bumps on F and J), thumbs on Space. Press the key the blue finger shows.
          </p>
        )}
        <Keyboard next={next} focus={spec.focus} wrong={wrong} hands={reserveHands ? showHands : undefined} />
        <div className="mt-2 flex items-center justify-end gap-1 text-xs text-slate-500 dark:text-slate-400">
          <span className="mr-1">Hands:</span>
          {(['auto', 'always', 'off'] as const).map((m) => (
            <button key={m} onClick={(e) => { setHandsMode(m); e.currentTarget.blur() }} aria-pressed={handsMode === m}
              title={m === 'auto' ? 'Show the hands until each key has been typed once' : m === 'always' ? 'Always show the hands' : 'Hide the hands'}
              className={`rounded-full px-2 py-0.5 ${handsMode === m ? 'bg-indigo-600 text-white' : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600'}`}>
              {m === 'auto' ? 'Until learnt' : m === 'always' ? 'Always' : 'Off'}
            </button>
          ))}
          {handsMode === 'auto' && learnt.size > 0 && (
            <button onClick={(e) => { resetGuided(); setLearnt(new Set()); e.currentTarget.blur() }} className="ml-2 underline hover:text-slate-700 dark:hover:text-slate-200" title="Show the hands again for every key">
              Relearn all
            </button>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <button onClick={pauseToggle} disabled={!started} className={ghost}>{paused ? 'Resume' : 'Pause'}</button>
        <button onClick={end} disabled={!started} className={ghost}>Finish now</button>
      </div>
      <p className="mt-4 text-center text-xs text-slate-400 dark:text-slate-500">Needs a physical keyboard. Keep your eyes on the screen, not your hands.</p>
    </div>
  )
}

/** What the hand guide must have seen typed for a character: its key, plus the Shift used for capitals and symbols. */
function guideIds(ch: string): string[] {
  const side = shiftSide(ch)
  const ids = [keyFor(ch).key]
  if (side) ids.push(side === 'left' ? 'ShiftL' : 'ShiftR')
  return ids
}

const ghost =
  'rounded-xl bg-white px-4 py-2 text-sm font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50 disabled:opacity-40 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700 dark:hover:bg-slate-700'
const primary = 'rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-40'

const fmtSecs = (s: number) => { const t = Math.floor(s); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}` }

function LiveStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white py-2 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
      <div className="text-2xl font-extrabold tabular-nums text-slate-900 dark:text-slate-100">{value}</div>
      <div className="text-xs font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">{label}</div>
    </div>
  )
}

// ---------------- results ----------------

const showKey = (k: string) => (k === ' ' ? 'Space' : k)

function Results({ spec, m, stars, newBest, onAgain, onReplay }: { spec: Spec; m: SessionMetrics; stars: number; newBest: boolean; onAgain: () => void; onReplay: () => void }) {
  const navigate = useNavigate()
  const nl = spec.lessonId ? nextLesson(spec.lessonId) : undefined
  const hasMistakes = m.errors > 0 || m.mistakenWords.length > 0
  const weak = weakKeys(m.perKey, 6, 1)
  const verdict =
    m.accuracy < 90 ? 'Slow down — accuracy below 90% means the fingers are guessing. Speed follows accuracy.'
      : m.accuracy < 95 ? 'Good. Replay your mistakes to push accuracy above 95%.'
        : spec.targetWpm && m.netWpm < spec.targetWpm ? `Very accurate. Now aim for ${spec.targetWpm} WPM: keep a steady rhythm rather than bursts.`
          : 'Excellent — accurate and on pace.'

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter') { e.preventDefault(); if (hasMistakes) onReplay(); else onAgain() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [hasMistakes, onAgain, onReplay])

  return (
    <div className="space-y-4">
      <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">Session result</h2>
          <span className="flex items-center gap-2 text-sm">
            {newBest && <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-semibold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">New best</span>}
            {spec.targetWpm !== undefined && <span className="text-xl tracking-widest text-amber-500" aria-label={`${stars} of 3 stars`}>{'★'.repeat(stars)}<span className="text-slate-300 dark:text-slate-600">{'★'.repeat(3 - stars)}</span></span>}
          </span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Tile label="Net WPM" value={m.netWpm} hint="correct chars ÷ 5 per minute" big />
          <Tile label="Accuracy" value={`${m.accuracy}%`} hint={`${m.keystrokes - m.errors} of ${m.keystrokes} keys right`} big />
          <Tile label="Gross WPM" value={m.grossWpm} hint="all keys pressed" />
          <Tile label="Errors" value={m.errors} hint={spec.mode === 'free' ? `${m.uncorrected} left uncorrected` : 'wrong keys pressed'} />
          <Tile label="Time" value={fmtSecs(m.seconds)} />
          <Tile label="Characters" value={m.charsDone} />
          <Tile label="Consistency" value={m.timeline.length > 1 ? `${m.consistency}%` : '—'} hint="steadiness of pace" />
          <Tile label="Mistaken words" value={m.mistakenWords.length} />
        </div>
        <p className="mt-4 rounded-2xl bg-indigo-50 px-4 py-3 text-sm text-indigo-900 dark:bg-indigo-500/10 dark:text-indigo-200">{verdict}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {hasMistakes && <button onClick={onReplay} className={primary}>Replay my mistakes ↵</button>}
          <button onClick={onAgain} className={hasMistakes ? ghost : primary}>{spec.kind === 'replay' ? 'Replay again' : 'Try again'}{hasMistakes ? '' : ' ↵'}</button>
          {nl && <button onClick={() => navigate(`/typing/lesson/${nl.id}`)} className={ghost}>Next lesson: {nl.title} →</button>}
          <Link to="/typing" className={ghost}>All lessons</Link>
        </div>
        {hasMistakes && <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">The replay drills the keys you missed or were slow on, the keys you confused them with, and every mistaken word three times.</p>}
      </div>

      {m.timeline.length > 1 && (
        <Card title="Speed over the session">
          <SpeedChart timeline={m.timeline} />
        </Card>
      )}

      <Card title="Where the mistakes were">
        <Keyboard heat={m.perKey} />
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card title="Keys to practise">
          {weak.length ? (
            <ul className="space-y-1.5 text-sm">
              {weak.map((w) => (
                <li key={w.key} className="flex items-center justify-between">
                  <kbd className="min-w-8 rounded-md bg-slate-100 px-2 py-0.5 text-center font-mono font-bold text-slate-800 dark:bg-slate-700 dark:text-slate-100">{showKey(w.key)}</kbd>
                  <span className="text-slate-500 dark:text-slate-400">{Math.round(w.errRate * 100)}% errors{w.avgMs !== null ? ` · ${w.avgMs} ms` : ''}</span>
                </li>
              ))}
            </ul>
          ) : <Empty>No weak keys this time.</Empty>}
        </Card>
        <Card title="Typed instead">
          {m.confusions.length ? (
            <ul className="space-y-1.5 text-sm">
              {m.confusions.map((c) => (
                <li key={c.exp + c.got} className="flex items-center justify-between">
                  <span className="font-mono">
                    <b className="text-emerald-700 dark:text-emerald-400">{showKey(c.exp)}</b>
                    <span className="mx-2 text-slate-400">→</span>
                    <b className="text-rose-600 dark:text-rose-400">{showKey(c.got)}</b>
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">×{c.n}</span>
                </li>
              ))}
            </ul>
          ) : <Empty>No mix-ups.</Empty>}
        </Card>
        <Card title="Mistaken words">
          {m.mistakenWords.length ? (
            <div className="flex flex-wrap gap-1.5">
              {m.mistakenWords.map((w) => <span key={w} className="rounded-lg bg-rose-50 px-2 py-0.5 font-mono text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">{w}</span>)}
            </div>
          ) : <Empty>Every word was clean.</Empty>}
        </Card>
        <Card title="Slowest keys">
          {m.slowKeys.length ? (
            <ul className="space-y-1.5 text-sm">
              {m.slowKeys.map((s) => (
                <li key={s.key} className="flex items-center justify-between">
                  <kbd className="min-w-8 rounded-md bg-slate-100 px-2 py-0.5 text-center font-mono font-bold text-slate-800 dark:bg-slate-700 dark:text-slate-100">{showKey(s.key)}</kbd>
                  <span className="text-slate-500 dark:text-slate-400">{s.avgMs} ms on average</span>
                </li>
              ))}
            </ul>
          ) : <Empty>Not enough presses per key to tell.</Empty>}
        </Card>
      </div>

      <Card title="By finger">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-slate-400 dark:text-slate-500">
                <th className="py-1 font-medium">Finger</th><th className="py-1 text-right font-medium">Presses</th><th className="py-1 text-right font-medium">Errors</th><th className="py-1 text-right font-medium">Error rate</th><th className="py-1 text-right font-medium">Avg time</th>
              </tr>
            </thead>
            <tbody>
              {FINGERS.filter((f) => m.perFinger[f].n > 0).map((f) => {
                const p = m.perFinger[f]
                const rate = Math.round((p.err / p.n) * 100)
                return (
                  <tr key={f} className="border-t border-slate-100 text-slate-700 dark:border-slate-700 dark:text-slate-300">
                    <td className="py-1.5">{FINGER_SHORT[f]}</td>
                    <td className="py-1.5 text-right tabular-nums">{p.n}</td>
                    <td className="py-1.5 text-right tabular-nums">{p.err}</td>
                    <td className={`py-1.5 text-right tabular-nums ${rate >= 10 ? 'font-semibold text-rose-600 dark:text-rose-400' : ''}`}>{rate}%</td>
                    <td className="py-1.5 text-right tabular-nums">{p.avgMs !== null ? `${p.avgMs} ms` : '—'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}

function Tile({ label, value, hint, big }: { label: string; value: string | number; hint?: string; big?: boolean }) {
  return (
    <div className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-900/40">
      <div className={`${big ? 'text-3xl' : 'text-xl'} font-extrabold tabular-nums text-slate-900 dark:text-slate-100`}>{value}</div>
      <div className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{label}</div>
      {hint && <div className="mt-0.5 text-[11px] text-slate-400 dark:text-slate-500">{hint}</div>}
    </div>
  )
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
      <h3 className="mb-3 font-bold text-slate-900 dark:text-slate-100">{title}</h3>
      {children}
    </div>
  )
}

const Empty = ({ children }: { children: React.ReactNode }) => <p className="text-sm text-slate-400 dark:text-slate-500">{children}</p>

/** Net WPM per time slice as thin bars on a zero baseline, with the error count marked under any slice that had errors. */
function SpeedChart({ timeline }: { timeline: SessionMetrics['timeline'] }) {
  const [hover, setHover] = useState<number | null>(null)
  const max = Math.max(10, ...timeline.map((s) => s.wpm))
  const top = Math.ceil(max / 10) * 10
  const W = 600, H = 160, padL = 32, padB = 22, padT = 8
  const bw = (W - padL) / timeline.length
  const y = (v: number) => padT + (H - padT - padB) * (1 - v / top)
  const h = hover !== null ? timeline[hover] : null
  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Words per minute across the session">
        {[0, top / 2, top].map((v) => (
          <g key={v}>
            <line x1={padL} x2={W} y1={y(v)} y2={y(v)} className="stroke-slate-200 dark:stroke-slate-700" strokeWidth={1} />
            <text x={padL - 6} y={y(v) + 4} textAnchor="end" className="fill-slate-400 text-[10px]">{v}</text>
          </g>
        ))}
        {timeline.map((s, i) => {
          const x = padL + i * bw + 2
          const w = Math.max(2, bw - 4)
          const barH = Math.max(0, y(0) - y(s.wpm))
          return (
            <g key={i} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
              <rect x={padL + i * bw} y={padT} width={bw} height={H - padT - padB} fill="transparent" />
              {barH > 0 && <path d={`M${x},${y(0)} v${-(barH - 4)} q0,-4 4,-4 h${w - 8} q4,0 4,4 v${barH - 4} z`} className={hover === i ? 'fill-indigo-700 dark:fill-indigo-300' : 'fill-indigo-500 dark:fill-indigo-400'} />}
              {s.errors > 0 && <circle cx={x + w / 2} cy={H - padB + 9} r={3} className="fill-rose-500" />}
            </g>
          )
        })}
        <text x={padL} y={H - 2} className="fill-slate-400 text-[10px]">0 s</text>
        <text x={W} y={H - 2} textAnchor="end" className="fill-slate-400 text-[10px]">{timeline[timeline.length - 1].to} s</text>
      </svg>
      {h && (
        <div className="pointer-events-none absolute right-2 top-0 rounded-lg bg-slate-900 px-2 py-1 text-xs text-white shadow dark:bg-slate-100 dark:text-slate-900">
          {h.from}–{h.to} s: <b>{h.wpm} WPM</b>{h.errors ? `, ${h.errors} error${h.errors === 1 ? '' : 's'}` : ''}
        </div>
      )}
      <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">Bars: net WPM in each slice. <span className="text-rose-500">●</span> slice had errors. Hover a bar for details.</p>
    </div>
  )
}
