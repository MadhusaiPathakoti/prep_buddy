import type { ReactNode } from 'react'
import { DI_TAGS, DI_TAG_ICON, DI_TAG_LABEL, type DiTag } from '../../lib/di/types'

export function pill(active: boolean): string {
  return [
    'rounded-lg px-4 py-2 text-sm font-semibold transition',
    active ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600',
  ].join(' ')
}

export function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <div className="mt-6 first:mt-0">
      <h2 className="font-semibold text-slate-800 dark:text-slate-200">{title}</h2>
      {hint && <p className="text-xs text-slate-400 dark:text-slate-500">{hint}</p>}
      <div className="mt-3 flex flex-wrap gap-2">{children}</div>
    </div>
  )
}

/** Type chips: tapping toggles; nothing chosen means every type. */
export function TagChips({ value, onChange, available = DI_TAGS }: { value: DiTag[]; onChange: (t: DiTag[]) => void; available?: DiTag[] }) {
  return (
    <>
      <button onClick={() => onChange([])} className={pill(value.length === 0)}>
        All types (mixed)
      </button>
      {available.map((t) => (
        <button key={t} onClick={() => onChange(value.includes(t) ? value.filter((x) => x !== t) : [...value, t])} className={pill(value.includes(t))}>
          <span aria-hidden="true">{DI_TAG_ICON[t]} </span>
          {DI_TAG_LABEL[t]}
        </button>
      ))}
    </>
  )
}

export function TagBadges({ tags }: { tags: DiTag[] }) {
  return (
    <>
      {tags.map((t) => (
        <span key={t} className="rounded-full bg-indigo-50 dark:bg-indigo-500/15 px-2.5 py-0.5 text-xs font-medium text-indigo-700 dark:text-indigo-300">
          {DI_TAG_ICON[t]} {DI_TAG_LABEL[t]}
        </span>
      ))}
    </>
  )
}
