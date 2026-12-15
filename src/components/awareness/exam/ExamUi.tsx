import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { EXAM_BANK_PATH, topicOf, type ExamScope } from '../../../lib/awareness/examBank'
import { THEMES } from '../../../lib/awareness/theme'
import { cardClass, chipClass } from './examStyles'

export function BackToBank() {
  return (
    <Link to={EXAM_BANK_PATH} className="text-sm text-slate-400 hover:text-slate-600 dark:text-slate-500">
      ← Exam question bank
    </Link>
  )
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`${cardClass} ${className}`}>{children}</div>
}

export function TopicChip({ topic }: { topic: string }) {
  const meta = topicOf(topic)
  const t = THEMES[meta.theme]
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${t.soft} ${t.text}`}>
      <span aria-hidden="true">{meta.icon}</span> {meta.label}
    </span>
  )
}

export function ScopeChips({ value, onChange, disabled }: { value: ExamScope; onChange: (s: ExamScope) => void; disabled?: boolean }) {
  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" disabled={disabled} onClick={() => onChange('banking')} aria-pressed={value === 'banking'} className={chipClass(value === 'banking')}>
        🏦 Banking &amp; finance only
      </button>
      <button type="button" disabled={disabled} onClick={() => onChange('all')} aria-pressed={value === 'all'} className={chipClass(value === 'all')}>
        🌍 Include general current affairs
      </button>
    </div>
  )
}

/** Compact "learnt" toggle that sits beside the star. */
export function LearntToggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={on}
      title={on ? 'Remove from learnt' : 'Mark as learnt'}
      className={[
        'inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition active:scale-95',
        on ? 'bg-emerald-600 text-white hover:bg-emerald-700' : 'bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-emerald-600 dark:bg-slate-700 dark:text-slate-400',
      ].join(' ')}
    >
      ✓ {on ? 'Learnt' : 'Mark learnt'}
    </button>
  )
}

/** Loading and failure states shared by the exam-bank pages. */
export function BankStatus({ error, children }: { error: boolean; children?: ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      {children ?? <BackToBank />}
      {error ? (
        <p className="mt-6 rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">Could not load the question bank. Check your connection and reload the page.</p>
      ) : (
        <p className="mt-6 text-slate-400 dark:text-slate-500">Loading the question bank…</p>
      )}
    </div>
  )
}
