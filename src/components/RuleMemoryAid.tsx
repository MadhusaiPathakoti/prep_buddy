import { getMemory } from '../lib/grammarRules'

interface RuleMemoryAidProps {
  ruleId: number
  /** Only the one-line trick, for answer feedback in the games. */
  compact?: boolean
  /** With `compact`: a trick to show instead of the rule's own. */
  hook?: string
}

/** A rule's memory trick and, when it has one, its mind map of words to remember. */
export default function RuleMemoryAid({ ruleId, compact = false, hook }: RuleMemoryAidProps) {
  const memory = getMemory(ruleId)
  if (!memory) return null

  if (compact)
    return (
      <p className="mt-2 rounded-lg bg-amber-50 dark:bg-amber-500/10 px-3 py-2 text-xs leading-relaxed text-amber-900 dark:text-amber-200">
        <span className="font-semibold">🧠 Memory trick:</span> {hook ?? memory.hook}
      </p>
    )

  return (
    <section aria-label="Memory trick" className="mt-4 rounded-2xl bg-amber-50 dark:bg-amber-500/10 px-4 py-3 ring-1 ring-amber-200 dark:ring-amber-500/30">
      <p className="text-xs font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-300">🧠 Memory trick</p>
      <p className="mt-1 text-sm font-semibold leading-relaxed text-amber-950 dark:text-amber-100">{memory.hook}</p>
      {memory.map && (
        <div className="mt-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-300">Mind map</p>
          <ul className="mt-2 space-y-2 border-l-2 border-amber-300 dark:border-amber-500/50 pl-3">
            {memory.map.map((branch) => (
              <li key={branch.label} className="relative">
                <span aria-hidden="true" className="absolute -left-3 top-2.5 h-0.5 w-2.5 bg-amber-300 dark:bg-amber-500/50" />
                <span className="text-sm font-bold text-amber-900 dark:text-amber-200">{branch.label}</span>
                <span className="sr-only">: </span>
                <span className="mt-1 flex flex-wrap gap-1.5">
                  {branch.words.map((w, i) => (
                    <span key={i} className="rounded-full bg-white dark:bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:text-slate-200 ring-1 ring-amber-200 dark:ring-amber-500/30">
                      {w}
                      {i < branch.words.length - 1 && <span className="sr-only">, </span>}
                    </span>
                  ))}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
