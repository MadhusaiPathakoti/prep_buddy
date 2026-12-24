export const PV_BASE = '/english/perfection-vocab'

export function LoadError({ error, retry }: { error: string; retry?: () => void }) {
  return (
    <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">
      {error}{' '}
      {retry && (
        <button onClick={retry} className="font-semibold underline">
          Try again
        </button>
      )}
    </p>
  )
}

export function Loading() {
  return <p className="text-sm text-slate-500 dark:text-slate-400">Loading…</p>
}

/** A word's synonyms and antonyms, which come from the app's own banks (the PDF gives none). */
export function Related({ synonyms, antonyms }: { synonyms: string[]; antonyms: string[] }) {
  if (synonyms.length + antonyms.length === 0) return null
  return (
    <div className="mt-2 space-y-1 text-sm" title="From this app's word banks">
      {synonyms.length > 0 && (
        <p>
          <span className="font-semibold text-emerald-700 dark:text-emerald-300">Synonyms: </span>
          <span className="text-slate-600 dark:text-slate-400">{synonyms.join(', ')}</span>
        </p>
      )}
      {antonyms.length > 0 && (
        <p>
          <span className="font-semibold text-rose-700 dark:text-rose-300">Antonyms: </span>
          <span className="text-slate-600 dark:text-slate-400">{antonyms.join(', ')}</span>
        </p>
      )}
    </div>
  )
}
