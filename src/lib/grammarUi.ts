import { RULES, type RuleRange, type SpotScope } from './grammarRules'

export const pillClass = (active: boolean) =>
  [
    'rounded-lg px-4 py-2 text-sm font-semibold transition',
    active ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200',
  ].join(' ')

/** Why a scope produced nothing, phrased for the setup screen. */
export function emptyScopeMessage(scope: SpotScope): string {
  if (scope === 'due') return 'Nothing is due for review yet — learn a few rules in Rule Lab first, or pick "All rules".'
  if (scope === 'weak') return 'No rules are marked "Needs work" right now. Nice!'
  return 'No questions available for that selection.'
}

export const FIRST_RULE = RULES[0].id
export const LAST_RULE = RULES[RULES.length - 1].id

/** The range typed in, or null while a box is empty or out of 1–120. Reversed numbers (33 to 21) are put the right way round. */
export function readRange(from: string, to: string): RuleRange | null {
  const a = Number(from)
  const b = Number(to)
  const ok = (n: number) => from !== '' && to !== '' && Number.isInteger(n) && n >= FIRST_RULE && n <= LAST_RULE
  if (!ok(a) || !ok(b)) return null
  return { from: Math.min(a, b), to: Math.max(a, b) }
}

export const rangeErrorText = `Enter two rule numbers from ${FIRST_RULE} to ${LAST_RULE}.`
