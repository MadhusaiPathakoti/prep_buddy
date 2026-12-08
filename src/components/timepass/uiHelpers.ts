// Plain helpers shared by the Timepass game pages: the clock format and the two standard button styles.
export const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

export const primaryBtn = 'w-full rounded-2xl bg-indigo-600 py-3 text-lg font-bold text-white transition hover:bg-indigo-700 disabled:opacity-40'

export const ghostBtn =
  'rounded-xl bg-white py-2.5 text-sm font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50 disabled:opacity-40 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700 dark:hover:bg-slate-700'
