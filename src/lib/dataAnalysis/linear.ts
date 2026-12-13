import { F, fadd, fdiv, fmul, fsub, type Frac } from '../mocks/quant/util'

/**
 * Exact (fraction) linear algebra for Data Sufficiency. Every statement is a set of linear equations in the unknowns, and the
 * hidden true values satisfy all of them, so a target is "determined" by a set of equations when it takes the same value
 * at every solution of the system: for a linear target c·x that means c·n = 0 for every direction n of the solution space;
 * for a ratio (a·x)/(b·x) it means (a − r·b)·n = 0 with r the ratio at the true values.
 */

export interface Eq {
  /** One coefficient per unknown. */
  coef: number[]
  rhs: number
}

export type Target = { kind: 'lin'; coef: number[] } | { kind: 'ratio'; num: number[]; den: number[] }

const Z = F(0)
const isZero = (f: Frac) => f.n === 0

/** A basis of the null space of the equations' coefficient matrix (directions in which the solution can move). */
export function nullBasis(eqs: Eq[], nvars: number): Frac[][] {
  const rows: Frac[][] = eqs.map((e) => e.coef.map((c) => F(c)))
  const pivots: number[] = []
  let r = 0
  for (let c = 0; c < nvars && r < rows.length; c++) {
    let p = -1
    for (let i = r; i < rows.length; i++) if (!isZero(rows[i][c])) p = p < 0 ? i : p
    if (p < 0) continue
    ;[rows[r], rows[p]] = [rows[p], rows[r]]
    const pv = rows[r][c]
    rows[r] = rows[r].map((x) => fdiv(x, pv))
    for (let i = 0; i < rows.length; i++) {
      if (i === r || isZero(rows[i][c])) continue
      const k = rows[i][c]
      rows[i] = rows[i].map((x, j) => fsub(x, fmul(k, rows[r][j])))
    }
    pivots.push(c)
    r++
  }
  const free = [...Array(nvars).keys()].filter((c) => !pivots.includes(c))
  return free.map((f) => {
    const v: Frac[] = Array(nvars).fill(Z)
    v[f] = F(1)
    pivots.forEach((pc, i) => {
      v[pc] = fsub(Z, rows[i][f])
    })
    return v
  })
}

const dot = (a: number[], v: Frac[]): Frac => a.reduce<Frac>((s, ai, i) => fadd(s, fmul(F(ai), v[i])), Z)

/** The value of the target at the true values. */
export function targetValue(t: Target, truth: number[]): Frac {
  const x = truth.map((v) => F(v))
  return t.kind === 'lin' ? dot(t.coef, x) : fdiv(dot(t.num, x), dot(t.den, x))
}

/** True when the equations fix the target (the truth is always a solution, by construction). */
export function determines(eqs: Eq[], nvars: number, t: Target, truth: number[]): boolean {
  const basis = nullBasis(eqs, nvars)
  if (t.kind === 'lin') return basis.every((n) => isZero(dot(t.coef, n)))
  const r = targetValue(t, truth)
  const diff = t.num.map((a, i) => fsub(F(a), fmul(r, F(t.den[i]))))
  return basis.every((n) => isZero(diff.reduce<Frac>((s, d, i) => fadd(s, fmul(d, n[i])), Z)))
}

/** Rank of the coefficient matrix (number of independent equations). */
export function rank(eqs: Eq[], nvars: number): number {
  return nvars - nullBasis(eqs, nvars).length
}

/** Checks that the truth satisfies every equation (a template bug otherwise). */
export function satisfied(eqs: Eq[], truth: number[]): boolean {
  return eqs.every((e) => {
    const lhs = e.coef.reduce((s, c, i) => s + c * truth[i], 0)
    return Math.abs(lhs - e.rhs) < 1e-9
  })
}
