// Turns the keystroke log of one typing session into speed, accuracy and mistake analysis, and builds the "replay my mistakes" drill.
import { COMMON_WORDS, LONG_WORDS, pick, shuffle } from './content'
import { FINGERS, fingerFor, keyFor, type Finger } from './keyboard'

export interface Keystroke {
  /** Character expected at the cursor ('' for Backspace). */
  exp: string
  /** Character typed ('\b' for Backspace). */
  got: string
  /** Milliseconds since the first keystroke. */
  t: number
  /** Index in the text where the cursor was. */
  idx: number
}

export interface KeyStat {
  n: number
  err: number
  /** Sum of milliseconds taken to hit this key correctly, and how many samples. */
  lat: number
  latN: number
}

export interface SessionMetrics {
  seconds: number
  netWpm: number
  grossWpm: number
  /** Correct keystrokes / all keystrokes (Backspace not counted), 0-100. */
  accuracy: number
  keystrokes: number
  errors: number
  /** Characters left wrong at the end (free mode only). */
  uncorrected: number
  charsDone: number
  perKey: Record<string, KeyStat>
  confusions: { exp: string; got: string; n: number }[]
  perFinger: Record<Finger, { n: number; err: number; avgMs: number | null }>
  mistakenWords: string[]
  slowKeys: { key: string; avgMs: number }[]
  /** Net WPM in equal time slices across the session. */
  timeline: { from: number; to: number; wpm: number; errors: number }[]
  /** 0-100, higher means a steadier pace across the timeline. */
  consistency: number
}

const norm = (c: string) => (c === ' ' ? ' ' : keyFor(c).key)

/** Word spans of the text, so an error index can be mapped back to its word. */
function wordAt(text: string, idx: number): string | null {
  if (text[idx] === ' ' || idx >= text.length) return null
  let s = idx
  let e = idx
  while (s > 0 && text[s - 1] !== ' ') s--
  while (e < text.length && text[e] !== ' ') e++
  return text.slice(s, e)
}

export function analyse(text: string, log: Keystroke[], finalTyped: string, seconds: number): SessionMetrics {
  const secs = Math.max(seconds, 0.5)
  const mins = secs / 60
  const typed = log.filter((k) => k.got !== '\b')
  const errorsLog = typed.filter((k) => k.got !== k.exp)
  let correctFinal = 0
  for (let i = 0; i < finalTyped.length; i++) if (finalTyped[i] === text[i]) correctFinal++
  const uncorrected = finalTyped.length - correctFinal

  const perKey: Record<string, KeyStat> = {}
  const conf = new Map<string, number>()
  const words = new Set<string>()
  let prevT = 0
  for (const k of log) {
    const dt = k.t - prevT
    prevT = k.t
    if (k.got === '\b') continue
    const key = norm(k.exp)
    const s = (perKey[key] ??= { n: 0, err: 0, lat: 0, latN: 0 })
    s.n++
    if (k.got !== k.exp) {
      s.err++
      conf.set(`${k.exp}\u0000${k.got}`, (conf.get(`${k.exp}\u0000${k.got}`) ?? 0) + 1)
      const w = wordAt(text, k.idx)
      if (w) words.add(w.replace(/^[^\w]+|[^\w]+$/g, '') || w)
    } else if (dt > 0 && dt < 3000 && k !== log[0]) {
      s.lat += dt
      s.latN++
    }
  }

  const perFinger = Object.fromEntries(FINGERS.map((f) => [f, { n: 0, err: 0, avgMs: null as number | null, _lat: 0, _latN: 0 }])) as Record<
    Finger,
    { n: number; err: number; avgMs: number | null; _lat: number; _latN: number }
  >
  for (const [key, s] of Object.entries(perKey)) {
    const f = fingerFor(key)
    if (!f) continue
    perFinger[f].n += s.n
    perFinger[f].err += s.err
    perFinger[f]._lat += s.lat
    perFinger[f]._latN += s.latN
  }
  for (const f of FINGERS) {
    const p = perFinger[f]
    p.avgMs = p._latN ? Math.round(p._lat / p._latN) : null
    delete (p as Partial<typeof p>)._lat
    delete (p as Partial<typeof p>)._latN
  }

  const slowKeys = Object.entries(perKey)
    .filter(([k, s]) => k !== ' ' && s.latN >= 3)
    .map(([key, s]) => ({ key, avgMs: Math.round(s.lat / s.latN) }))
    .sort((a, b) => b.avgMs - a.avgMs)
    .slice(0, 5)

  // Timeline: up to 12 slices, at least 5 s each. A slice's WPM counts the correct characters typed in it.
  const slices = Math.max(1, Math.min(12, Math.floor(secs / 5)))
  const width = secs / slices
  const timeline = Array.from({ length: slices }, (_, i) => ({ from: Math.round(i * width), to: Math.round((i + 1) * width), wpm: 0, errors: 0 }))
  for (const k of typed) {
    const i = Math.min(slices - 1, Math.floor(k.t / 1000 / width))
    if (k.got === k.exp) timeline[i].wpm++
    else timeline[i].errors++
  }
  for (const s of timeline) s.wpm = Math.round(s.wpm / 5 / (width / 60))
  const mean = timeline.reduce((a, s) => a + s.wpm, 0) / slices
  const sd = Math.sqrt(timeline.reduce((a, s) => a + (s.wpm - mean) ** 2, 0) / slices)
  const consistency = mean > 0 ? Math.max(0, Math.round(100 - (sd / mean) * 100)) : 0

  return {
    seconds: Math.round(secs),
    netWpm: Math.max(0, Math.round(correctFinal / 5 / mins)),
    grossWpm: Math.round(typed.length / 5 / mins),
    accuracy: typed.length ? Math.round(((typed.length - errorsLog.length) / typed.length) * 1000) / 10 : 0,
    keystrokes: typed.length,
    errors: errorsLog.length,
    uncorrected,
    charsDone: finalTyped.length,
    perKey,
    confusions: [...conf.entries()].map(([k, n]) => { const [exp, got] = k.split('\u0000'); return { exp, got, n } }).sort((a, b) => b.n - a.n).slice(0, 8),
    perFinger,
    mistakenWords: [...words].slice(0, 30),
    slowKeys,
    timeline,
    consistency,
  }
}

/** Keys ranked by how badly they need practice: error rate first, slowness second. */
export function weakKeys(perKey: Record<string, KeyStat>, limit = 6, minSamples = 3): { key: string; errRate: number; avgMs: number | null; score: number }[] {
  const rows = Object.entries(perKey)
    .filter(([k, s]) => k !== ' ' && s.n >= minSamples)
    .map(([key, s]) => ({ key, errRate: s.err / s.n, avgMs: s.latN ? s.lat / s.latN : null }))
  const lats = rows.map((r) => r.avgMs).filter((x): x is number => x !== null)
  const avgLat = lats.length ? lats.reduce((a, b) => a + b, 0) / lats.length : 0
  return rows
    .map((r) => ({ ...r, avgMs: r.avgMs === null ? null : Math.round(r.avgMs), score: r.errRate * 3 + (r.avgMs && avgLat ? Math.max(0, r.avgMs / avgLat - 1) : 0) }))
    .filter((r) => r.score > 0.05)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
}

const LETTERS = 'abcdefghijklmnopqrstuvwxyz'

/**
 * The replay drill: for each weak key, the key on its own, paired with its home-row neighbours and with the key it was confused with,
 * then real words that contain it; then every mistaken word three times. Shuffled in blocks so the same key does not repeat endlessly.
 */
export function buildReplay(opts: { keys: string[]; confusions?: { exp: string; got: string }[]; words?: string[] }): string {
  const blocks: string[][] = []
  const pool = [...COMMON_WORDS, ...LONG_WORDS]
  for (const key of opts.keys.slice(0, 6)) {
    const b: string[] = []
    const isLetter = LETTERS.includes(key)
    b.push(key.repeat(3), key.repeat(3))
    if (isLetter) {
      for (const anchor of ['f', 'j']) b.push(`${anchor}${key}${anchor}`)
      const confused = opts.confusions?.find((c) => norm(c.exp) === key && LETTERS.includes(norm(c.got)))
      if (confused) { const o = norm(confused.got); b.push(`${key}${o}${key}`, `${o}${key}${o}`, `${key}${key}${o}`) }
      const ws = pool.filter((w) => w.includes(key))
      for (let i = 0; i < 4 && ws.length; i++) b.push(pick(ws))
    } else {
      for (let i = 0; i < 3; i++) b.push(`${pick(COMMON_WORDS)}${key}`)
    }
    blocks.push(b)
  }
  for (const w of (opts.words ?? []).slice(0, 12)) blocks.push([w, w, w])
  if (!blocks.length) return ''
  return shuffle(blocks).flat().join(' ')
}
