import type { DwType } from '../data/descriptive/types'

export const wordCount = (s: string): number => {
  const t = s.trim()
  return t ? t.split(/\s+/).filter((w) => /[A-Za-z0-9₹]/.test(w)).length : 0
}

const SIGN_OFF = /^(regards|warm regards|best regards|kind regards|yours (sincerely|faithfully|truly)|thank you\.?|thanking you)[,.]?\s*$/i
const SALUTATION = /^(dear\b.*|sir\/madam,?|sir,|madam,|respected .*)$/i

/**
 * Words that count towards the word limit: the body, without an email's To/Subject lines, a letter's address blocks,
 * a précis title, or the sign-off and signature. Examiners judge the length of what you wrote, not your address.
 */
export function bodyWordCount(type: DwType, text: string): number {
  let lines = text.split('\n').map((l) => l.trim())
  if (type === 'email' || type === 'letter') {
    // a salutation is a short line of its own; "Dear Sir, I am writing…" on one line is body text
    const sal = lines.findIndex((l) => SALUTATION.test(l) && l.split(/\s+/).length <= 5)
    if (sal >= 0) lines = lines.slice(sal + 1)
    else lines = lines.filter((l) => !/^(to|subject|cc|from)\s*:/i.test(l))
    const close = lines.findIndex((l) => SIGN_OFF.test(l))
    if (close >= 0) lines = lines.slice(0, close)
  }
  if (type === 'precis') lines = lines.filter((l) => !/^title\s*:/i.test(l))
  return wordCount(lines.join('\n'))
}

// ── attempts saved on this device ──

export interface DwAttempt {
  taskId: string
  text: string
  seconds: number
  words: number
  /** Indexes of checklist points the learner ticked as covered. */
  covered: number[]
  /** Self-score out of 10, or the AI score when one was received. */
  score: number | null
  aiScore?: number | null
  at: number
}

const ATTEMPTS = 'dw:attempts'
const DRAFT = (id: string) => `dw:draft:${id}`

export function loadAttempts(): DwAttempt[] {
  try {
    const raw = localStorage.getItem(ATTEMPTS)
    const v = raw ? JSON.parse(raw) : []
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}

export function saveAttempt(a: DwAttempt) {
  try {
    const all = loadAttempts().filter((x) => !(x.taskId === a.taskId && x.at === a.at))
    localStorage.setItem(ATTEMPTS, JSON.stringify([a, ...all].slice(0, 200)))
  } catch {
    // storage unavailable: the attempt simply is not remembered
  }
}

export const latestAttempt = (taskId: string, all = loadAttempts()): DwAttempt | undefined => all.find((a) => a.taskId === taskId)

export function loadDraft(id: string): string {
  try {
    return localStorage.getItem(DRAFT(id)) ?? ''
  } catch {
    return ''
  }
}

export function saveDraft(id: string, text: string) {
  try {
    if (text) localStorage.setItem(DRAFT(id), text)
    else localStorage.removeItem(DRAFT(id))
  } catch {
    // ignore
  }
}

// ── AI feedback ──

export interface DwFeedback {
  score: number
  criteria: { name: string; score: number; max: number; comment: string }[]
  strengths: string[]
  improvements: string[]
  corrections: { wrong: string; right: string }[]
}

export async function requestFeedback(input: {
  type: DwType
  prompt: string
  passage?: string
  words: [number, number]
  answer: string
}): Promise<DwFeedback | null> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 25000)
  try {
    const res = await fetch('/api/qb?action=dwevaluate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
      signal: controller.signal,
    })
    if (!res.ok) return null
    const data = await res.json()
    return data && typeof data.score === 'number' && Array.isArray(data.criteria) ? (data as DwFeedback) : null
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

export const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(Math.max(0, s) % 60).padStart(2, '0')}`
