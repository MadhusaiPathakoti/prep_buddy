// Surds & Indices templates: laws of indices, negative and fractional powers, solving for x, roots, surds, rationalising, comparing
// surds, nested radicals and endless roots. Each template works its answer out one way and checks it another (ensure) and carries
// its own 20-second method.
import type { Rng } from '../../mocks/rng'
import type { MockDifficulty } from '../../mocks/types'
import { F, fadd, fdiv, fmul, fsub, ensure, gcd, need, nq, ratioStr, strQ, type Frac } from '../../mocks/quant/util'
import type { Drafted } from '../boats'
import { f as fmt } from '../shortcutKit'
import { TOPIC, fracText, isSquare, linStr, minus, others, sqfree, withShortcut, type Tpl } from './surdsClocksUtil'

// ------------------------------------------------------------------------------------------------ surd text helpers
type Term = [number, number] // coefficient × √radicand (radicand 1 is a plain number)

function normTerms(terms: Term[]): Term[] {
  const m = new Map<number, number>()
  for (const [c, n] of terms) {
    const [s, r] = sqfree(n)
    m.set(r, (m.get(r) ?? 0) + c * s)
  }
  return [...m.entries()].filter(([, c]) => c !== 0).map(([r, c]): Term => [c, r])
}
function surdStr(terms: Term[]): string {
  const t = normTerms(terms)
  if (!t.length) return '0'
  return t
    .map(([c, r], i) => {
      const a = Math.abs(c)
      const body = r === 1 ? `${a}` : a === 1 ? `√${r}` : `${a}√${r}`
      return i === 0 ? (c < 0 ? `−${body}` : body) : `${c < 0 ? '−' : '+'} ${body}`
    })
    .join(' ')
}
const surdVal = (terms: Term[]): number => terms.reduce((s, [c, n]) => s + c * Math.sqrt(n), 0)
/** √n, or the whole number when n is a perfect square. */
const rtStr = (n: number): string => (isSquare(n) ? String(Math.round(Math.sqrt(n))) : `√${n}`)
/** The n-th root of a, as exams write it: √a, ³√a, and a^(1/n) beyond that. */
const rt = (n: number, a: number): string => (n === 2 ? `√${a}` : n === 3 ? `³√${a}` : `${a}^(1/${n})`)

function surdWrongs(terms: Term[], correct: string): string[] {
  const out: string[] = []
  terms.forEach((t, i) => {
    const swap = (nt: Term): Term[] => terms.map((x, j) => (j === i ? nt : x))
    for (const dc of [-2, -1, 1, 2]) if (t[0] + dc !== 0) out.push(surdStr(swap([t[0] + dc, t[1]])))
    out.push(surdStr(swap([-t[0], t[1]])))
    if (t[1] !== 1) for (const dr of [-1, 1, 2]) if (t[1] + dr > 1) out.push(surdStr(swap([t[0], t[1] + dr])))
  })
  return others(correct, out)
}

function fracWrongs(f: Frac, extra: Frac[] = []): string[] {
  const tries: (() => Frac)[] = [
    () => F(f.n + 1, f.d),
    () => F(f.n - 1, f.d),
    () => F(f.n, f.d + 1),
    () => F(f.n, f.d - 1),
    () => F(f.d, f.n),
    () => F(f.n * 2, f.d),
    () => F(f.n, f.d * 2),
    () => F(f.n + 2, f.d),
    () => F(f.n, f.d + 2),
  ]
  const out: string[] = []
  for (const x of extra) out.push(fracText(x))
  for (const t of tries) {
    try {
      out.push(fracText(t()))
    } catch {
      /* skip */
    }
  }
  return others(fracText(f), out)
}

const big = (b: number, e: number): bigint => BigInt(b) ** BigInt(e)

// ------------------------------------------------------------------------------------------------ laws of indices
function laws(rng: Rng, d: MockDifficulty): Drafted {
  const hard = d === 'hard'
  const b = rng.pick([2, 2, 3, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])
  const form = rng.int(0, hard ? 5 : 3)
  let text = ''
  let E = 0
  let direct = 0n
  let lines: string[] = []
  if (form === 0) {
    const m = rng.int(2, 9)
    const n = rng.int(2, 9)
    const p = rng.int(1, m + n - 1)
    E = m + n - p
    direct = (big(b, m) * big(b, n)) / big(b, p)
    text = `(${b}^${m} × ${b}^${n}) ÷ ${b}^${p}`
    lines = [`Same base: multiply → add the powers, divide → subtract them.`, `${b}^(${m} + ${n} − ${p}) = ${b}^${m + n - p}.`]
  } else if (form === 1) {
    const m = rng.int(2, 5)
    const n = rng.int(2, 4)
    const p = rng.int(1, m * n - 1)
    E = m * n - p
    direct = big(b, m * n) / big(b, p)
    text = `(${b}^${m})^${n} ÷ ${b}^${p}`
    lines = [`Power of a power: multiply the indices. (${b}^${m})^${n} = ${b}^${m * n}.`, `Then divide: ${b}^(${m * n} − ${p}) = ${b}^${E}.`]
  } else if (form === 2) {
    const [a, c] = rng.pick([[2, 5], [4, 25], [2, 3], [3, 4], [5, 6], [2, 7], [3, 5], [8, 125], [5, 4]])
    const m = rng.int(2, 6)
    need(Math.pow(a * c, m) <= 2_000_000, 'too big')
    const val = Math.pow(a * c, m)
    ensure(BigInt(a) ** BigInt(m) * BigInt(c) ** BigInt(m) === BigInt(val), 'equal powers mismatch')
    return withShortcut(
      nq(rng, TOPIC, `Find the value of ${a}^${m} × ${c}^${m}.`, val, [Math.pow(a, m) + Math.pow(c, m), Math.pow(a * c, m + 1), Math.pow(a * c, m - 1), val * 2, val + a * c], `Same index: ${a}^${m} × ${c}^${m} = (${a} × ${c})^${m} = ${a * c}^${m} = ${val}.`),
      val,
      `Same index, different bases: a^m × b^m = (ab)^m.`,
      `${a} × ${c} = ${a * c}, so the value is ${a * c}^${m}.`,
      `${a * c}^${m} = ${fmt(val)}.`,
    )
  } else if (form === 3) {
    const m = rng.int(2, 6)
    const n = rng.int(2, 6)
    const p = rng.int(2, 6)
    const q = rng.int(1, m + n + p - 1)
    E = m + n + p - q
    direct = (big(b, m) * big(b, n) * big(b, p)) / big(b, q)
    text = `(${b}^${m} × ${b}^${n} × ${b}^${p}) ÷ ${b}^${q}`
    lines = [`Add the powers on top and subtract the power below.`, `${b}^(${m} + ${n} + ${p} − ${q}) = ${b}^${E}.`]
  } else if (form === 4) {
    const m = rng.int(2, 4)
    const n = rng.int(2, 3)
    const p = rng.int(1, 6)
    const q = rng.int(1, 3)
    const r = rng.int(1, 3)
    E = m * n + p - q * r
    need(E >= 1, 'index not positive')
    direct = (big(b, m * n) * big(b, p)) / big(b, q * r)
    text = `(${b}^${m})^${n} × ${b}^${p} ÷ (${b}^${q})^${r}`
    lines = [`Power of a power: multiply the indices: ${m} × ${n} = ${m * n} and ${q} × ${r} = ${q * r}.`, `${b}^(${m * n} + ${p} − ${q * r}) = ${b}^${E}.`]
  } else {
    const m = rng.int(2, 6)
    const n = rng.int(1, 4)
    const p = rng.int(3, 8)
    const q = rng.int(1, 4)
    E = m - n + p - q
    need(E >= 1, 'index not positive')
    direct = (big(b, m) * big(b, p)) / (big(b, n) * big(b, q))
    text = `${b}^${m} ÷ ${b}^${n} × ${b}^${p} ÷ ${b}^${q}`
    lines = [`Multiply → add the powers, divide → subtract: ${m} − ${n} + ${p} − ${q} = ${E}.`, `So it is ${b}^${E}.`]
  }
  need(E >= 1 && Math.pow(b, E) <= 1_000_000, 'value out of range')
  const val = b ** E
  ensure(direct === BigInt(val), 'laws of indices mismatch')
  const wrong = [b ** (E + 1), b ** (E - 1), b ** (E + 2), b ** Math.max(1, E - 2), val * 2, val + b]
  const q = nq(rng, TOPIC, `Find the value of ${text}.`, val, wrong, `${text} = ${b}^${E} = ${val}.`)
  return withShortcut(q, val, ...lines, `${b}^${E} = ${fmt(val)}.`)
}

// ------------------------------------------------------------------------------------------------ zero and negative powers
function negPow(rng: Rng, d: MockDifficulty): Drafted {
  const hard = d === 'hard'
  const form = rng.int(0, hard ? 3 : 2)
  const ppow = (b: number, e: number): Frac => (e >= 0 ? F(b ** e) : F(1, b ** -e))
  if (form === 0) {
    const [p, q] = rng.pick([[2, 3], [3, 2], [1, 2], [2, 5], [3, 4], [4, 3], [5, 2], [1, 3], [3, 5], [5, 3], [2, 1], [3, 1]])
    const n = rng.int(2, hard ? 4 : 3)
    const ans = F(q ** n, p ** n)
    ensure(Math.abs(Math.pow(p / q, -n) - q ** n / p ** n) < 1e-9, 'negative power mismatch')
    const text = `(${p}/${q})^(−${n})`
    const wrong = fracWrongs(ans, [F(p ** n, q ** n), F(-(q ** n), p ** n), F(q * n, p), F(q ** n, p), F(q, p ** n)])
    const qs = strQ(rng, { topic: TOPIC, stem: `Find the value of ${text}.`, correct: fracText(ans), wrong, why: `A negative power turns the fraction upside down: (${p}/${q})^(−${n}) = (${q}/${p})^${n} = ${q ** n}/${p ** n} = ${fracText(ans)}.` })
    return withShortcut(qs, fracText(ans), `Negative index: flip the fraction and make the index positive.`, `(${p}/${q})^(−${n}) = (${q}/${p})^${n}.`, `${q}^${n}/${p}^${n} = ${q ** n}/${p ** n} = ${fracText(ans)}.`)
  }
  if (form === 1) {
    const b = rng.pick([2, 3, 4, 5, 10])
    const k = rng.int(1, 3)
    const j = rng.int(1, 3)
    const c = rng.pick([2, 3, 5, 6, 7])
    const text = `${c}^0 + ${b}^(−${k}) + ${b}^${j}`
    const ans = fadd(fadd(F(1), ppow(b, -k)), ppow(b, j))
    ensure(Math.abs(1 + Math.pow(b, -k) + Math.pow(b, j) - ans.n / ans.d) < 1e-9, 'sum with negative power mismatch')
    const wrong = fracWrongs(ans, [fsub(fadd(F(1), ppow(b, j)), ppow(b, -k)), fadd(F(c), fadd(ppow(b, -k), ppow(b, j))), F(1 + b ** j - k, 1), fadd(F(1), F(b ** j - k * b))])
    const qs = strQ(rng, { topic: TOPIC, stem: `Find the value of ${text}.`, correct: fracText(ans), wrong, why: `${c}^0 = 1, ${b}^(−${k}) = 1/${b ** k}, ${b}^${j} = ${b ** j}.\nSum = 1 + 1/${b ** k} + ${b ** j} = ${fracText(ans)}.` })
    return withShortcut(qs, fracText(ans), `Anything^0 = 1, and a^(−n) = 1/a^n.`, `${c}^0 = 1, ${b}^(−${k}) = 1/${b ** k}, ${b}^${j} = ${b ** j}.`, `1 + ${b ** j} + 1/${b ** k} = ${fracText(ans)}.`)
  }
  if (form === 2) {
    const b = rng.pick([2, 3, 5, 10])
    const m = rng.int(1, 5)
    const n = rng.int(1, 5)
    const p = rng.int(1, 5)
    const E = -m + n + p
    need(E !== 0 && Math.abs(E) <= 6, 'index unsuitable')
    const text = `${b}^(−${m}) × ${b}^${n} ÷ ${b}^(−${p})`
    const ans = ppow(b, E)
    ensure(Math.abs(Math.pow(b, -m) * Math.pow(b, n) / Math.pow(b, -p) - ans.n / ans.d) < 1e-9, 'index law mismatch')
    const wrong = fracWrongs(ans, [ppow(b, -m + n - p), ppow(b, m + n + p), ppow(b, E + 1), ppow(b, E - 1), ppow(b, -E)])
    const qs = strQ(rng, { topic: TOPIC, stem: `Find the value of ${text}.`, correct: fracText(ans), wrong, why: `Add the indices when multiplying and subtract when dividing: −${m} + ${n} − (−${p}) = ${E}.\n${b}^${minus(E)} = ${fracText(ans)}.` })
    return withShortcut(qs, fracText(ans), `Multiply → add indices; divide → subtract (and minus a minus is plus).`, `Index = −${m} + ${n} − (−${p}) = ${minus(E)}.`, `${b}^${minus(E)} = ${fracText(ans)}.`)
  }
  const [p, q] = rng.pick([[2, 3], [3, 2], [3, 4], [2, 5], [4, 5]])
  const a = rng.int(1, 3)
  const b2 = rng.int(1, 3)
  const text = `(${p}/${q})^(−${a}) × (${q}/${p})^(−${b2})`
  const e = -a + b2
  need(e !== 0, 'cancels')
  const ans = e > 0 ? F(p ** e, q ** e) : F(q ** -e, p ** -e)
  ensure(Math.abs(Math.pow(p / q, -a) * Math.pow(q / p, -b2) - ans.n / ans.d) < 1e-9, 'fraction powers mismatch')
  const wrong = fracWrongs(ans, [F(q ** (a + b2), p ** (a + b2)), F(p ** (a + b2), q ** (a + b2)), fdiv(F(1), ans)])
  const qs = strQ(rng, { topic: TOPIC, stem: `Find the value of ${text}.`, correct: fracText(ans), wrong, why: `(${q}/${p})^(−${b2}) = (${p}/${q})^${b2}, so the product is (${p}/${q})^(−${a} + ${b2}) = (${p}/${q})^${minus(e)} = ${fracText(ans)}.` })
  return withShortcut(qs, fracText(ans), `(${q}/${p})^(−${b2}) is the same as (${p}/${q})^${b2}: both terms have one base.`, `Add the indices: −${a} + ${b2} = ${minus(e)}.`, `(${p}/${q})^${minus(e)} = ${fracText(ans)}.`)
}

// ------------------------------------------------------------------------------------------------ solve for x
const FAMILIES: [number, number[]][] = [
  [2, [2, 4, 8, 16, 32]],
  [3, [3, 9, 27, 81]],
  [5, [5, 25, 125]],
  [7, [7, 49]],
  [6, [6, 36]],
]

function solveX(rng: Rng, d: MockDifficulty): Drafted {
  if (rng.chance(d === 'hard' ? 0.45 : 0.3)) {
    // a^(x+p) ± a^(x+q) = N
    const a = rng.int(2, 5)
    const X = rng.int(1, 6)
    const p = rng.int(0, 3)
    const q = rng.int(0, 3)
    need(p !== q, 'same offsets')
    const plus = rng.chance(0.5)
    const K = plus ? a ** p + a ** q : a ** p - a ** q
    need(K > 0, 'K not positive')
    const N = a ** X * K
    need(N <= 200000, 'too big')
    let t = N / K
    let found = 0
    while (t > 1) {
      t /= a
      found++
    }
    ensure(t === 1 && found === X, 'solve-x factor method mismatch')
    const hits = []
    for (let x = -3; x <= 30; x++) {
      const lhs = plus ? a ** (x + p) + a ** (x + q) : a ** (x + p) - a ** (x + q)
      if (Math.abs(lhs - N) < 1e-6) hits.push(x)
    }
    ensure(hits.length === 1 && hits[0] === X, 'solve-x brute mismatch')
    const ex = (o: number) => (o === 0 ? `${a}^x` : `${a}^(x+${o})`)
    const stem = `If ${ex(p)} ${plus ? '+' : '−'} ${ex(q)} = ${N}, find the value of x.`
    const sign = plus ? '+' : '−'
    const qs = nq(rng, TOPIC, stem, X, [X + 1, X - 1, X + 2, p + q, N / K, X * 2], `Take ${a}^x common: ${a}^x(${a}^${p} ${sign} ${a}^${q}) = ${N}.\n${a}^x × ${K} = ${N}, so ${a}^x = ${N / K} = ${a}^${X}, giving x = ${X}.`)
    return withShortcut(qs, X, `Take ${a}^x common: ${a}^x × (${a ** p} ${sign} ${a ** q}) = ${N}.`, `${a}^x × ${K} = ${N} ⇒ ${a}^x = ${N}/${K} = ${N / K}.`, `${N / K} = ${a}^${found}, so x = ${found}.`)
  }
  const [c, bases] = rng.pick(FAMILIES)
  const idx = rng.sample([...bases.keys()], 2)
  const [ei, ej] = [idx[0] + 1, idx[1] + 1]
  const [bi, bj] = [c ** ei, c ** ej]
  need(bases.includes(bi) && bases.includes(bj), 'bases not in family')
  const x = rng.pick([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
  const p = rng.int(1, 4)
  const r = rng.int(1, 4)
  const q = rng.int(-6, 6)
  need(ei * p !== ej * r, 'no unique solution')
  const num = ei * (p * x + q) - ej * r * x
  need(num % ej === 0, 's not whole')
  const s = num / ej
  need(Math.abs(s) <= 9, 's too big')
  const A1 = ei * p
  const A0 = ei * q
  const B1 = ej * r
  const B0 = ej * s
  const sol = (B0 - A0) / (A1 - B1)
  ensure(sol === x, 'solve-x algebra mismatch')
  const hits = []
  for (let xx = -80; xx <= 80; xx++) if (ei * (p * xx + q) === ej * (r * xx + s)) hits.push(xx)
  ensure(hits.length === 1 && hits[0] === x, 'solve-x brute mismatch')
  const stem = `If ${bi}^(${linStr(p, q)}) = ${bj}^(${linStr(r, s)}), find the value of x.`
  const qs = nq(rng, TOPIC, stem, x, [-x, x + 1, x - 1, B0 - A0, (A0 - B0) / (A1 + B1) || 7, x * 2], `${bi} = ${c}^${ei} and ${bj} = ${c}^${ej}, so ${ei}(${linStr(p, q)}) = ${ej}(${linStr(r, s)}).\n${linStr(A1, A0)} = ${linStr(B1, B0)} ⇒ ${A1 - B1}x = ${B0 - A0} ⇒ x = ${x}.`, { allowNeg: true })
  return withShortcut(
    qs,
    x,
    `Same base ${c}: ${bi} = ${c}^${ei}, ${bj} = ${c}^${ej}.`,
    `Equal bases ⇒ equal powers: ${ei}(${linStr(p, q)}) = ${ej}(${linStr(r, s)}), i.e. ${linStr(A1, A0)} = ${linStr(B1, B0)}.`,
    `Collect x: (${A1} − ${B1})x = ${B0} − (${A0}) ⇒ ${A1 - B1}x = ${B0 - A0}.`,
    `x = ${B0 - A0}/${A1 - B1} = ${minus(sol)}.`,
  )
}

// ------------------------------------------------------------------------------------------------ x and y from one index equation
function xyEq(rng: Rng): Drafted {
  const c = rng.pick([2, 3, 5])
  if (rng.chance(0.3)) {
    const i = rng.int(1, 3)
    let j = rng.int(1, 4)
    if (j === i) j = i + 1
    const [bi, bj] = [c ** i, c ** j]
    const g = gcd(i, j)
    const ans = ratioStr(j, i)
    const wrong = [ratioStr(i, j), ratioStr(bi, bj), ratioStr(j + 1, i), ratioStr(j, i + 1), ratioStr(i + j, j), ratioStr(j - 1 || 1, i + 1), ratioStr(i, j + 1)]
    const hits: string[] = []
    for (let x = 1; x <= 40; x++) for (let y = 1; y <= 40; y++) if (i * x === j * y && gcd(x, y) === 1) hits.push(`${x} : ${y}`)
    ensure(hits.length === 1 && hits[0] === ans, 'x:y brute mismatch')
    const qs = strQ(rng, { topic: TOPIC, stem: `If ${bi}^x = ${bj}^y, find the ratio x : y.`, correct: ans, wrong, why: `${bi} = ${c}^${i} and ${bj} = ${c}^${j}, so ${c}^(${i}x) = ${c}^(${j}y).\n${i}x = ${j}y, hence x : y = ${j / g} : ${i / g}.` })
    return withShortcut(qs, ans, `Write both bases as powers of ${c}: ${bi} = ${c}^${i}, ${bj} = ${c}^${j}.`, `${i}x = ${j}y, so x : y = ${j} : ${i} (cross over).`, `Reduced: ${ans}.`)
  }
  const k = rng.pick([2, 3, 4])
  const base2 = c ** k
  const X = rng.int(1, 12)
  const Y = rng.int(1, 8)
  const N = X + k * Y
  const mode = rng.int(0, 2)
  let cond = ''
  let ask: 'x' | 'y' = rng.chance(0.5) ? 'x' : 'y'
  let ans = 0
  let method: string[] = []
  if (mode === 0) {
    cond = `x = ${X}`
    ask = 'y'
    ans = (N - X) / k
    method = [`${c}^x × (${c}^${k})^y = ${c}^(x + ${k}y), so x + ${k}y = ${N}.`, `Put x = ${X}: ${k}y = ${N} − ${X} = ${N - X}.`, `y = ${N - X}/${k} = ${ans}.`]
  } else if (mode === 1) {
    cond = `x + y = ${X + Y}`
    const T = X + Y
    method = [`${c}^x × (${c}^${k})^y = ${c}^(x + ${k}y), so x + ${k}y = ${N}.`, `Subtract x + y = ${T}: ${k - 1}y = ${N - T}, so y = ${(N - T) / (k - 1)}.`, ask === 'y' ? `y = ${(N - T) / (k - 1)}.` : `x = ${T} − ${(N - T) / (k - 1)} = ${T - (N - T) / (k - 1)}.`]
    ans = ask === 'y' ? (N - T) / (k - 1) : T - (N - T) / (k - 1)
  } else {
    need(X > Y, 'x must exceed y')
    const D = X - Y
    cond = `x − y = ${D}`
    const yv = (N - D) / (k + 1)
    method = [`${c}^x × (${c}^${k})^y = ${c}^(x + ${k}y), so x + ${k}y = ${N}.`, `Subtract x − y = ${D}: ${k + 1}y = ${N - D}, so y = ${yv}.`, ask === 'y' ? `y = ${yv}.` : `x = ${D} + ${yv} = ${D + yv}.`]
    ans = ask === 'y' ? yv : D + yv
  }
  ensure(Number.isInteger(ans) && ans === (ask === 'x' ? X : Y), 'xy algebra mismatch')
  const hits: number[][] = []
  for (let x = 0; x <= 60; x++)
    for (let y = 0; y <= 60; y++) {
      const eq1 = x + k * y === N
      const eq2 = mode === 0 ? x === X : mode === 1 ? x + y === X + Y : x - y === X - Y
      if (eq1 && eq2) hits.push([x, y])
    }
  ensure(hits.length === 1 && hits[0][ask === 'x' ? 0 : 1] === ans, 'xy brute mismatch')
  const qs = nq(rng, TOPIC, `If ${c}^x × ${base2}^y = ${c}^${N} and ${cond}, find the value of ${ask}.`, ans, [ans + 1, ans - 1, N - X, X + Y, ans * 2, X], `${base2} = ${c}^${k}, so ${c}^x × ${c}^(${k}y) = ${c}^${N} gives x + ${k}y = ${N}.\nSolving with ${cond}: ${ask} = ${ans}.`)
  return withShortcut(qs, ans, ...method)
}

// ------------------------------------------------------------------------------------------------ roots of perfect powers
function factorise(n: number): [number, number][] {
  const out: [number, number][] = []
  let m = n
  for (let p = 2; p * p <= m; p++) {
    let e = 0
    while (m % p === 0) {
      m /= p
      e++
    }
    if (e) out.push([p, e])
  }
  if (m > 1) out.push([m, 1])
  return out
}

function roots(rng: Rng, d: MockDifficulty): Drafted {
  const form = rng.int(0, d === 'hard' ? 4 : 3)
  if (form === 0) {
    const n = rng.pick([2, 2, 3, 3, 4, 5])
    const r = n === 2 ? rng.int(12, 99) : n === 3 ? rng.int(5, 35) : n === 4 ? rng.int(3, 14) : rng.int(2, 9)
    const m = r ** n
    const fs = factorise(m)
    need(fs.every(([, e]) => e % n === 0), 'factor mismatch')
    const viaFactors = fs.reduce((a, [p, e]) => a * p ** (e / n), 1)
    ensure(viaFactors === r && Math.round(Math.pow(m, 1 / n)) === r, 'root mismatch')
    const qs = nq(rng, TOPIC, `Find the value of ${rt(n, m)}.`, r, [r + 1, r - 1, r + 10, r - 10 > 0 ? r - 10 : r + 3, m / n, r * 2], `${m} = ${fs.map(([p, e]) => `${p}^${e}`).join(' × ')}, so the root is ${fs.map(([p, e]) => `${p}^${e / n}`).join(' × ')} = ${r}.`)
    return withShortcut(qs, r, `Break ${fmt(m)} into prime factors: ${fs.map(([p, e]) => `${p}^${e}`).join(' × ')}.`, `Divide every power by ${n}: ${fs.map(([p, e]) => `${p}^${e / n}`).join(' × ')}.`, `Multiply: ${r}.`)
  }
  if (form === 1) {
    const n = rng.pick([2, 2, 3])
    const primes = rng.sample([2, 3, 5, 7], rng.int(2, 3))
    const exps = primes.map(() => n * rng.int(1, n === 2 ? 4 : 2))
    const value = primes.reduce((a, p, i) => a * p ** (exps[i] / n), 1)
    const radicand = primes.reduce((a, p, i) => a * big(p, exps[i]), 1n)
    need(radicand <= 10n ** 12n, 'radicand too big')
    ensure(BigInt(value) ** BigInt(n) === radicand, 'factored root mismatch')
    const shown = primes.map((p, i) => `${p}^${exps[i]}`).join(' × ')
    const qs = nq(rng, TOPIC, `Find the value of ${n === 2 ? '√' : '³√'}(${shown}).`, value, [value * primes[0], value + primes[0], value - 1, value * 2, value / primes[0]], `Divide every index by ${n}: ${primes.map((p, i) => `${p}^${exps[i] / n}`).join(' × ')} = ${value}.`)
    return withShortcut(qs, value, `${n === 2 ? 'Square' : 'Cube'} root: halve${n === 2 ? '' : ' (take a third of)'} each index.`, `${primes.map((p, i) => `${p}^${exps[i]} → ${p}^${exps[i] / n}`).join(', ')}.`, `${primes.map((p, i) => p ** (exps[i] / n)).join(' × ')} = ${value}.`)
  }
  if (form === 2) {
    const k = rng.int(2, 6)
    const N = k ** 6
    ensure(Math.round(Math.sqrt(Math.cbrt(N))) === k, 'nested root mismatch')
    const outerSquare = rng.chance(0.5)
    const text = outerSquare ? `√(³√${N})` : `³√(√${N})`
    const qs = nq(rng, TOPIC, `Find the value of ${text}.`, k, [k * k, k + 1, k - 1 || 7, k ** 3, k * 2], `A cube root and a square root together make a sixth root. ${N} = ${k}^6, so the answer is ${k}.`)
    return withShortcut(qs, k, `A square root of a cube root is a 6th root (2 × 3 = 6).`, `${fmt(N)} = ${k}^6.`, `6th root of ${k}^6 = ${k}.`)
  }
  if (form === 3) {
    const r = rng.int(2, 15)
    const c = rng.pick([2, 3, 5, 6, 7])
    const total = r * r * c
    const divs: number[] = []
    for (let i = 1; i <= total; i++) if (total % i === 0 && i !== 1 && i !== total) divs.push(i)
    need(divs.length > 0, 'no split')
    const a = rng.pick(divs)
    const b = total / a
    need(a !== c && b !== c && a !== b, 'awkward split')
    ensure(Math.abs(Math.sqrt(a) * Math.sqrt(b) / Math.sqrt(c) - r) < 1e-9, 'surd product mismatch')
    const qs = nq(rng, TOPIC, `Find the value of √${a} × √${b} ÷ √${c}.`, r, [r + 1, r - 1, a * b / c, r * c, r * 2], `√${a} × √${b} ÷ √${c} = √(${a} × ${b} ÷ ${c}) = √${r * r} = ${r}.`)
    return withShortcut(qs, r, `Join the roots under one: √a × √b ÷ √c = √(ab/c).`, `${a} × ${b} ÷ ${c} = ${r * r}.`, `√${r * r} = ${r}.`)
  }
  const terms: { n: number; r: number; s: 1 | -1 }[] = []
  const cnt = rng.int(3, 4)
  for (let i = 0; i < cnt; i++) {
    const n = rng.pick([2, 2, 3])
    terms.push({ n, r: n === 2 ? rng.pick([4, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 18, 20]) : rng.int(2, 9), s: i === 0 || rng.chance(0.55) ? 1 : -1 })
  }
  const total = terms.reduce((s, t) => s + t.s * t.r, 0)
  need(total > 0 && total < 60, 'sum unsuitable')
  const direct = terms.reduce((s, t) => s + t.s * Math.round(Math.pow(t.r ** t.n, 1 / t.n)), 0)
  ensure(direct === total, 'sum of roots mismatch')
  const text = terms.map((t, i) => `${i === 0 ? '' : t.s > 0 ? ' + ' : ' − '}${rt(t.n, t.r ** t.n)}`).join('')
  const qs = nq(rng, TOPIC, `Find the value of ${text}.`, total, [total + 1, total - 1, total + 2, total - 2 > 0 ? total - 2 : total + 5, terms.reduce((s, t) => s + t.r, 0) + 1], `${terms.map((t) => `${rt(t.n, t.r ** t.n)} = ${t.r}`).join(', ')}.\nSo the value is ${terms.map((t, i) => `${i === 0 ? '' : t.s > 0 ? ' + ' : ' − '}${t.r}`).join('')} = ${total}.`)
  return withShortcut(qs, total, `Each root is a perfect power: ${terms.map((t) => `${rt(t.n, t.r ** t.n)} = ${t.r}`).join(', ')}.`, `Add and subtract: ${terms.map((t, i) => `${i === 0 ? '' : t.s > 0 ? ' + ' : ' − '}${t.r}`).join('')} = ${total}.`)
}

// ------------------------------------------------------------------------------------------------ simplifying surds
function simplifySurd(rng: Rng, d: MockDifficulty): Drafted {
  const form = rng.int(0, d === 'hard' ? 3 : 2)
  if (form === 0) {
    const cube = rng.chance(0.3)
    if (cube) {
      const a = rng.int(2, 9)
      const b = rng.pick([2, 3, 4, 5, 6, 7, 9, 10])
      const N = a ** 3 * b
      const ans = `${a}·³√${b}`
      const wrong = [`${a + 1}·³√${b}`, `${a - 1}·³√${b}`, `${a}·³√${b + 1}`, `${a * b}·³√${b}`, `${a}·³√${N / a}`, `${b}·³√${a}`, `${a}√${b}`]
      const qs = strQ(rng, { topic: TOPIC, stem: `Express ³√${N} in the simplest form a·³√b.`, correct: ans, wrong, why: `${N} = ${a ** 3} × ${b} = ${a}³ × ${b}, so ³√${N} = ${a} × ³√${b}.` })
      return withShortcut(qs, ans, `Pull out the largest perfect cube factor of ${N}.`, `${N} = ${a ** 3} × ${b} = ${a}³ × ${b}.`, `³√${N} = ${a}·³√${b}.`)
    }
    const b = rng.pick([2, 3, 5, 6, 7, 10, 11, 13])
    const a = rng.int(2, d === 'hard' ? 14 : 9)
    const N = a * a * b
    const [c, r] = sqfree(N)
    ensure(c === a && r === b, 'sqfree mismatch')
    const ans = `${a}√${b}`
    const wrong = [`${a + 1}√${b}`, `${a - 1}√${b}`, `${a}√${b + 1}`, `${a * b}√${a}`, `${b}√${a}`, `${a}√${b * 2}`, `${a * 2}√${b}`]
    const qs = strQ(rng, { topic: TOPIC, stem: `Express √${N} in the simplest surd form a√b.`, correct: ans, wrong, why: `${N} = ${a * a} × ${b}, so √${N} = √${a * a} × √${b} = ${ans}.` })
    return withShortcut(qs, ans, `Pull out the largest perfect-square factor of ${N}.`, `${N} = ${a * a} × ${b}.`, `√${N} = √${a * a} × √${b} = ${ans}.`)
  }
  if (form === 1) {
    const b = rng.pick([2, 3, 5, 6, 7])
    const cnt = rng.int(3, 4)
    const parts: { m: number; a: number; s: 1 | -1 }[] = []
    for (let i = 0; i < cnt; i++) parts.push({ m: rng.pick([1, 1, 1, 2, 3]), a: rng.int(1, 7), s: i === 0 || rng.chance(0.5) ? 1 : -1 })
    const t = parts.reduce((s, p) => s + p.s * p.m * p.a, 0)
    need(t > 0 && t < 40, 'total unsuitable')
    const terms: Term[] = parts.map((p) => [p.s * p.m, p.a * p.a * b])
    const text = parts.map((p, i) => `${i === 0 ? '' : p.s > 0 ? ' + ' : ' − '}${p.m === 1 ? '' : p.m}√${p.a * p.a * b}`).join('')
    const ans = surdStr([[t, b]])
    ensure(Math.abs(surdVal(terms) - t * Math.sqrt(b)) < 1e-9 && normTerms(terms).length === 1, 'surd sum mismatch')
    const qs = strQ(rng, { topic: TOPIC, stem: `Simplify ${text}.`, correct: ans, wrong: surdWrongs([[t, b]], ans), why: `${parts.map((p) => `${p.m === 1 ? '' : p.m}√${p.a * p.a * b} = ${p.m * p.a}√${b}`).join(', ')}.\nTotal = (${parts.map((p, i) => `${i === 0 ? '' : p.s > 0 ? ' + ' : ' − '}${p.m * p.a}`).join('')})√${b} = ${ans}.` })
    return withShortcut(qs, ans, `Write every surd as (number)√${b}: ${parts.map((p) => `${p.m === 1 ? '' : p.m}√${p.a * p.a * b} = ${p.m * p.a}√${b}`).join('; ')}.`, `Add the coefficients: ${parts.map((p, i) => `${i === 0 ? '' : p.s > 0 ? ' + ' : ' − '}${p.m * p.a}`).join('')} = ${t}.`, `Answer: ${ans}.`)
  }
  const a = rng.pick([2, 3, 5, 6, 7, 10, 11, 13])
  const b = rng.pick([2, 3, 5, 6, 7, 10, 11, 13])
  need(a !== b, 'same radicands')
  const [c, r] = sqfree(a * b)
  need(r > 1, 'cross term rational')
  if (form === 2) {
    const plus = rng.chance(0.6)
    const terms: Term[] = [[a + b, 1], [plus ? 2 * c : -2 * c, r]]
    const ans = surdStr(terms)
    const direct = plus ? (Math.sqrt(a) + Math.sqrt(b)) ** 2 : (Math.sqrt(a) - Math.sqrt(b)) ** 2
    ensure(Math.abs(direct - surdVal(terms)) < 1e-9, 'square of a surd sum mismatch')
    const qs = strQ(rng, { topic: TOPIC, stem: `Simplify (√${a} ${plus ? '+' : '−'} √${b})².`, correct: ans, wrong: [...surdWrongs(terms, ans), surdStr([[a + b, 1], [plus ? -2 * c : 2 * c, r]]), surdStr([[a + b, 1]]), surdStr([[a * b, 1]])], why: `(√${a} ${plus ? '+' : '−'} √${b})² = ${a} + ${b} ${plus ? '+' : '−'} 2√${a * b} = ${ans}.` })
    return withShortcut(qs, ans, `(x ${plus ? '+' : '−'} y)² = x² + y² ${plus ? '+' : '−'} 2xy with x = √${a}, y = √${b}.`, `x² + y² = ${a} + ${b} = ${a + b}; 2xy = 2√${a * b}${c > 1 ? ` = ${2 * c}√${r}` : ''}.`, `Answer: ${ans}.`)
  }
  // form 3: a product of conjugates, which has no surds left
  const p = rng.int(2, 5)
  const sq = p * p * a - b
  need(sq > 0, 'difference not positive')
  const direct = (p * Math.sqrt(a)) ** 2 - Math.sqrt(b) ** 2
  ensure(Math.abs(direct - sq) < 1e-9, 'difference of squares mismatch')
  const qs = nq(rng, TOPIC, `Find the value of (${p}√${a} + √${b})(${p}√${a} − √${b}).`, sq, [sq + 2 * b, p * a - b, p * p * a + b, p * p * a * b, sq - 1], `(x + y)(x − y) = x² − y² = (${p}√${a})² − (√${b})² = ${p * p * a} − ${b} = ${sq}.`)
  return withShortcut(qs, sq, `(x + y)(x − y) = x² − y², so the surds vanish.`, `x² = (${p}√${a})² = ${p * p} × ${a} = ${p * p * a}; y² = ${b}.`, `${p * p * a} − ${b} = ${sq}.`)
}

// ------------------------------------------------------------------------------------------------ rationalising
function rationalise(rng: Rng, d: MockDifficulty): Drafted {
  const form = rng.int(0, d === 'hard' ? 4 : 3)
  const pool = [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 13, 14, 15]
  if (form === 0) {
    const a = rng.pick(pool)
    const b = rng.pick(pool)
    need(a > b && !(isSquare(a) && isSquare(b)), 'unsuitable radicands')
    const dd = a - b
    const m = rng.int(1, 4)
    const k = m * dd
    need(k <= 40, 'numerator too big')
    const plus = rng.chance(0.55)
    const terms: Term[] = [[m, a], [plus ? -m : m, b]]
    const direct = k / (Math.sqrt(a) + (plus ? 1 : -1) * Math.sqrt(b))
    ensure(Math.abs(direct - surdVal(terms)) < 1e-9, 'rationalise mismatch')
    const ans = surdStr(terms)
    const den = `${rtStr(a)} ${plus ? '+' : '−'} ${rtStr(b)}`
    const wrong = [...surdWrongs(terms, ans), surdStr([[k, a], [plus ? -k : k, b]]), surdStr([[1, a], [plus ? -1 : 1, b]])]
    const qs = strQ(rng, { topic: TOPIC, stem: `Rationalise the denominator and simplify: ${k}/(${den}).`, correct: ans, wrong, why: `Multiply top and bottom by the conjugate ${rtStr(a)} ${plus ? '−' : '+'} ${rtStr(b)}: denominator = ${a} − ${b} = ${dd}.\n${k}(${rtStr(a)} ${plus ? '−' : '+'} ${rtStr(b)})/${dd} = ${ans}.` })
    return withShortcut(qs, ans, `Multiply by the conjugate: (√a + √b)(√a − √b) = a − b.`, `Denominator becomes ${a} − ${b} = ${dd}.`, `${k}/${dd} = ${m}, so the answer is ${m === 1 ? '' : `${m} × `}(${rtStr(a)} ${plus ? '−' : '+'} ${rtStr(b)}) = ${ans}.`)
  }
  if (form === 1) {
    const dd = rng.pick([1, 2])
    const b = rng.pick(pool)
    const a = b + dd
    need(!isSquare(a) || !isSquare(b), 'both squares')
    const minusForm = rng.chance(0.4)
    // 1/(√a+√b) + 1/(√a−√b) = 2√a/(a−b);  1/(√a−√b) − 1/(√a+√b) = 2√b/(a−b)
    const terms: Term[] = minusForm ? [[2 / dd, b]] : [[2 / dd, a]]
    const sa = Math.sqrt(a)
    const sb = Math.sqrt(b)
    const direct = minusForm ? 1 / (sa - sb) - 1 / (sa + sb) : 1 / (sa + sb) + 1 / (sa - sb)
    ensure(Math.abs(direct - surdVal(terms)) < 1e-9, 'conjugate sum mismatch')
    const ans = surdStr(terms)
    const text = minusForm ? `1/(${rtStr(a)} − ${rtStr(b)}) − 1/(${rtStr(a)} + ${rtStr(b)})` : `1/(${rtStr(a)} + ${rtStr(b)}) + 1/(${rtStr(a)} − ${rtStr(b)})`
    const wrong = [...surdWrongs(terms, ans), surdStr([[2, a]]), surdStr([[1, a], [1, b]]), surdStr([[2, a], [2, b]]), surdStr([[2 / dd, minusForm ? a : b]])]
    const qs = strQ(rng, { topic: TOPIC, stem: `Simplify ${text}.`, correct: ans, wrong, why: `Common denominator = (${rtStr(a)})² − (${rtStr(b)})² = ${a} − ${b} = ${dd}.\nNumerator = ${minusForm ? `(${rtStr(a)} + ${rtStr(b)}) − (${rtStr(a)} − ${rtStr(b)}) = 2${rtStr(b)}` : `(${rtStr(a)} − ${rtStr(b)}) + (${rtStr(a)} + ${rtStr(b)}) = 2${rtStr(a)}`}.\nValue = ${ans}.` })
    return withShortcut(qs, ans, `Common denominator: (√a + √b)(√a − √b) = a − b = ${a} − ${b} = ${dd}.`, minusForm ? `Numerator: (√a + √b) − (√a − √b) = 2√b.` : `Numerator: (√a − √b) + (√a + √b) = 2√a.`, `Value = 2${rtStr(minusForm ? b : a)}/${dd} = ${ans}.`)
  }
  if (form === 2) {
    const p = rng.int(2, 9)
    const q = p * p - 1
    const kind = rng.int(0, 2)
    const x = `${p} + √${q}`
    const val = kind === 0 ? 2 * p : kind === 1 ? 4 * p * p - 2 : 8 * p ** 3 - 6 * p
    const xv = p + Math.sqrt(q)
    const dv = kind === 0 ? xv + 1 / xv : kind === 1 ? xv * xv + 1 / (xv * xv) : xv ** 3 + 1 / xv ** 3
    ensure(Math.abs(dv - val) < 1e-6, 'x + 1/x mismatch')
    need(val <= 5000, 'value too big')
    const what = kind === 0 ? 'x + 1/x' : kind === 1 ? 'x² + 1/x²' : 'x³ + 1/x³'
    const qs = nq(rng, TOPIC, `If x = ${x}, find the value of ${what}.`, val, [val + 2, val - 2, kind === 0 ? p : 2 * p * p, val / 2, val + q], `1/x = 1/(${p} + √${q}) = ${p} − √${q}, because ${p}² − ${q} = 1.\nx + 1/x = 2 × ${p} = ${2 * p}.${kind >= 1 ? `\nx² + 1/x² = (x + 1/x)² − 2 = ${2 * p}² − 2 = ${4 * p * p - 2}.` : ''}${kind === 2 ? `\nx³ + 1/x³ = (x + 1/x)³ − 3(x + 1/x) = ${(2 * p) ** 3} − ${6 * p} = ${val}.` : ''}`)
    const lines = [`Conjugate: (${p} + √${q})(${p} − √${q}) = ${p * p} − ${q} = 1, so 1/x = ${p} − √${q}.`, `x + 1/x = 2 × ${p} = ${2 * p}.`]
    if (kind >= 1) lines.push(`x² + 1/x² = (x + 1/x)² − 2 = ${2 * p}² − 2 = ${4 * p * p - 2}.`)
    if (kind === 2) lines.push(`x³ + 1/x³ = (x + 1/x)³ − 3(x + 1/x) = ${(2 * p) ** 3} − ${6 * p} = ${val}.`)
    return withShortcut(qs, val, ...lines)
  }
  const dd = rng.pick([1, 2])
  const b = rng.int(1, 14)
  const a = b + dd
  need(!isSquare(a * b), 'cross term rational')
  const terms: Term[] = dd === 1 ? [[a + b, 1], [2, a * b]] : [[(a + b) / 2, 1], [1, a * b]]
  const direct = (Math.sqrt(a) + Math.sqrt(b)) / (Math.sqrt(a) - Math.sqrt(b))
  ensure(Math.abs(direct - surdVal(terms)) < 1e-9, '(√a+√b)/(√a−√b) mismatch')
  const ans = surdStr(terms)
  const wrong = [...surdWrongs(terms, ans), surdStr([[a + b, 1], [1, a * b]]), surdStr([[a - b, 1], [2, a * b]])]
  const qs = strQ(rng, { topic: TOPIC, stem: `Simplify (${rtStr(a)} + ${rtStr(b)})/(${rtStr(a)} − ${rtStr(b)}).`, correct: ans, wrong, why: `Multiply top and bottom by (${rtStr(a)} + ${rtStr(b)}): the denominator is ${a} − ${b} = ${dd}.\nNumerator = (${rtStr(a)} + ${rtStr(b)})² = ${a + b} + 2√${a * b}.\nValue = (${a + b} + 2√${a * b})/${dd} = ${ans}.` })
  return withShortcut(qs, ans, `Multiply by the conjugate (√a + √b): denominator = a − b = ${dd}.`, `Numerator = (√a + √b)² = a + b + 2√(ab) = ${a + b} + 2√${a * b}.`, `Divide by ${dd}: ${ans}.`)
}

// ------------------------------------------------------------------------------------------------ comparing surds
function lcmOf(xs: number[]): number {
  return xs.reduce((a, b) => (a / gcd(a, b)) * b, 1)
}

function compareSurds(rng: Rng, d: MockDifficulty): Drafted {
  const hard = d === 'hard'
  const indices = hard ? [2, 3, 4, 6] : [2, 3]
  const orderForm = rng.chance(0.4)
  const k = orderForm ? 3 : 5
  const items: { n: number; a: number }[] = []
  for (let guard = 0; items.length < k && guard < 200; guard++) {
    const n = rng.pick(indices)
    const a = rng.int(2, hard ? 60 : 40)
    if (isSquare(a) && n === 2) continue
    const v = Math.pow(a, 1 / n)
    if (items.every((it) => Math.abs(Math.pow(it.a, 1 / it.n) - v) > 0.03) && !items.some((it) => it.n === n && it.a === a)) items.push({ n, a })
  }
  need(items.length === k, 'could not build distinct surds')
  const L = lcmOf(items.map((i) => i.n))
  const key = (i: { n: number; a: number }) => big(i.a, L / i.n)
  const byKey = [...items].sort((x, y) => (key(x) < key(y) ? -1 : key(x) > key(y) ? 1 : 0))
  const byValue = [...items].sort((x, y) => Math.pow(x.a, 1 / x.n) - Math.pow(y.a, 1 / y.n))
  ensure(byKey.every((it, i) => it === byValue[i]), 'surd comparison mismatch')
  const show = (i: { n: number; a: number }) => rt(i.n, i.a)
  const power = items.map((i) => `${show(i)} → ${i.a}^${L / i.n} = ${fmt(Number(key(i)))}`).join('; ')
  if (!orderForm) {
    const largest = rng.chance(0.55)
    const correct = largest ? byKey[k - 1] : byKey[0]
    const ans = show(correct)
    const qs = strQ(rng, { topic: TOPIC, stem: `Which of the following is the ${largest ? 'largest' : 'smallest'}?`, correct: ans, wrong: items.filter((i) => i !== correct).map(show), why: `Raise every number to the power ${L} (the LCM of the indices):\n${power}.\nThe ${largest ? 'largest' : 'smallest'} is ${ans}.` })
    return withShortcut(qs, ans, `Different indices: raise all to the LCM of the indices = ${L}.`, `${power.length > 240 ? power.slice(0, 237) + '…' : power}.`, `The ${largest ? 'largest' : 'smallest'} power is ${fmt(Number(key(correct)))}, so the answer is ${ans}.`)
  }
  const asc = rng.chance(0.5)
  const sorted = asc ? byKey : [...byKey].reverse()
  const ans = sorted.map(show).join(asc ? ' < ' : ' > ')
  const perms: string[] = []
  const idx = [0, 1, 2]
  for (const a of idx) for (const b of idx) for (const c of idx) if (a !== b && b !== c && a !== c) perms.push([items[a], items[b], items[c]].map(show).join(asc ? ' < ' : ' > '))
  const qs = strQ(rng, { topic: TOPIC, stem: `Arrange ${items.map(show).join(', ')} in ${asc ? 'ascending' : 'descending'} order.`, correct: ans, wrong: perms, why: `Raise each to the power ${L}:\n${power}.\nIn ${asc ? 'ascending' : 'descending'} order: ${ans}.` })
  return withShortcut(qs, ans, `Raise all to the LCM of the indices = ${L}.`, `${power}.`, `${asc ? 'Smallest to largest' : 'Largest to smallest'}: ${ans}.`)
}

// ------------------------------------------------------------------------------------------------ √(a ± 2√b) forms
function sqrtForm(rng: Rng, d: MockDifficulty): Drafted {
  const x = rng.int(2, d === 'hard' ? 40 : 18)
  const y = rng.int(1, x - 1)
  need(!isSquare(x * y), 'cross term rational')
  const plus = rng.chance(0.6)
  const M = x + y
  const [k, r] = sqfree(x * y)
  const style = rng.int(0, 2)
  const sg = plus ? '+' : '−'
  const inner = style === 0 ? `${M} ${sg} ${2 * k}√${r}` : style === 1 ? `${M} ${sg} 2√${x * y}` : `${M} ${sg} √${4 * x * y}`
  const terms: Term[] = [[1, x], [plus ? 1 : -1, y]]
  const ans = surdStr(terms)
  const direct = Math.sqrt(M + (plus ? 1 : -1) * 2 * Math.sqrt(x * y))
  ensure(Math.abs(direct - surdVal(terms)) < 1e-9, 'nested radical mismatch')
  const wrong = [...surdWrongs(terms, ans), surdStr([[1, x], [plus ? -1 : 1, y]]), surdStr([[1, M]]), surdStr([[1, x * y]])]
  const qs = strQ(rng, { topic: TOPIC, stem: `Simplify √(${inner}).`, correct: ans, wrong, why: `Write the surd part as 2√${x * y}. We need two numbers with sum ${M} and product ${x * y}: ${x} and ${y}.\n√(${M} ${sg} 2√${x * y}) = √${x} ${sg} √${y} = ${ans}.` })
  const lines = [`Use √(a ${sg} 2√b) = √x ${sg} √y where x + y = a and xy = b.`]
  if (style === 0) lines.push(`Write ${2 * k}√${r} as 2√${k * k * r} = 2√${x * y}.`)
  if (style === 2) lines.push(`√${4 * x * y} = 2√${x * y}.`)
  const root = `√${x} ${sg} √${y}`
  lines.push(`Sum ${M}, product ${x * y}: the numbers are ${x} and ${y}.`, root === ans ? `So √(${inner}) = ${ans}.` : `√(${inner}) = ${root} = ${ans}.`)
  return withShortcut(qs, ans, ...lines)
}

// ------------------------------------------------------------------------------------------------ endless roots
function endlessRoot(rng: Rng, d: MockDifficulty): Drafted {
  const hard = d === 'hard'
  const form = rng.int(0, 3)
  const m = rng.int(2, hard ? 20 : 12)
  const iter = (f: (x: number) => number): number => {
    let x = 2
    for (let i = 0; i < 400; i++) x = f(x)
    return x
  }
  if (form === 0 || form === 1) {
    const k = m * (m + 1)
    const plus = form === 0
    const ans = plus ? m + 1 : m
    const lim = iter((x) => Math.sqrt(plus ? k + x : k - x))
    ensure(Math.abs(lim - ans) < 1e-6, 'endless root mismatch')
    const sg = plus ? '+' : '−'
    const qs = nq(rng, TOPIC, `Find the value of √(${k} ${sg} √(${k} ${sg} √(${k} ${sg} …))).`, ans, [plus ? m : m + 1, k, ans + 2, ans - 2 > 0 ? ans - 2 : ans + 4, m * 2], `Let x be the value. Then x = √(${k} ${sg} x), so x² ${plus ? '−' : '+'} x = ${k}, i.e. x² ${plus ? '−' : '+'} x − ${k} = 0.\nSince ${k} = ${m} × ${m + 1}, ${plus ? `x = ${m + 1}` : `x = ${m}`}.`)
    return withShortcut(qs, ans, `Let the value be x: x = √(${k} ${sg} x) ⇒ x² ${plus ? '−' : '+'} x = ${k}.`, `Split ${k} as a product of consecutive numbers: ${k} = ${m} × ${m + 1}.`, plus ? `x² − x = ${m + 1}² − ${m + 1} ✓ (take the larger), so x = ${m + 1}.` : `x² + x = ${m}² + ${m} ✓ (take the positive root), so x = ${m}.`)
  }
  if (form === 2) {
    const k = rng.int(2, hard ? 99 : 40)
    const lim = iter((x) => Math.sqrt(k * x))
    ensure(Math.abs(lim - k) < 1e-6, 'endless product root mismatch')
    const qs = nq(rng, TOPIC, `Find the value of √(${k}√(${k}√(${k}√(…)))).`, k, [k * k, Math.sqrt(k), k + 1, k - 1, k * 2], `Let x be the value. Then x = √(${k}x), so x² = ${k}x and x = ${k}.`)
    return withShortcut(qs, k, `Let the value be x: x = √(${k} × x).`, `Square: x² = ${k}x, so x = ${k} (x cannot be 0).`)
  }
  const r = rng.int(2, hard ? 15 : 9)
  const k = r * r
  const lim = iter((x) => Math.cbrt(k * x))
  ensure(Math.abs(lim - r) < 1e-6, 'endless cube root mismatch')
  const qs = nq(rng, TOPIC, `Find the value of ³√(${k}·³√(${k}·³√(${k}·…))).`, r, [k, r + 1, r - 1, k / 2, r * 2], `Let x be the value. Then x³ = ${k}x, so x² = ${k} and x = ${r}.`)
  return withShortcut(qs, r, `Let the value be x: x = ³√(${k}x).`, `Cube: x³ = ${k}x ⇒ x² = ${k}.`, `x = √${k} = ${r}.`)
}

// ------------------------------------------------------------------------------------------------ fractional powers
function fracIndex(rng: Rng, d: MockDifficulty): Drafted {
  const hard = d === 'hard'
  interface PT {
    text: string
    val: Frac
    fl: number
    c: number
    p: number
    n: number
    neg: boolean
    shown: string
  }
  const mk = (): PT => {
    const c = rng.pick([2, 3, 4, 5, 6])
    const n = rng.pick([2, 3, 3, 4, 5])
    const p = rng.int(1, 3)
    need(p < n && gcd(p, n) === 1 && c ** n <= 1000, 'term unsuitable')
    const neg = rng.chance(0.4)
    const frac = hard && rng.chance(0.3)
    const u = rng.int(1, 5)
    const v = rng.int(1, 5)
    if (frac) {
      need(u !== v && gcd(u, v) === 1 && u ** n <= 400 && v ** n <= 400, 'fraction base unsuitable')
      const val = neg ? F(v ** p, u ** p) : F(u ** p, v ** p)
      return { text: `${v === 1 ? `${u ** n}` : `(${u ** n}/${v ** n})`}^(${neg ? '−' : ''}${p}/${n})`, val, fl: Math.pow(u ** n / v ** n, (neg ? -p : p) / n), c: u, p, n, neg, shown: `${v === 1 ? u : `(${u}/${v})`}^${neg ? '−' : ''}${p}` }
    }
    const val = neg ? F(1, c ** p) : F(c ** p)
    return { text: `${c ** n}^(${neg ? '−' : ''}${p}/${n})`, val, fl: Math.pow(c ** n, (neg ? -p : p) / n), c, p, n, neg, shown: `${c}^${neg ? '−' : ''}${p}` }
  }
  const t1 = mk()
  const t2 = mk()
  need(t1.text !== t2.text, 'same term')
  const op = rng.pick(['×', '÷', '×', '+', '−'])
  let ans: Frac
  let fl: number
  if (op === '×') {
    ans = fmul(t1.val, t2.val)
    fl = t1.fl * t2.fl
  } else if (op === '÷') {
    ans = fdiv(t1.val, t2.val)
    fl = t1.fl / t2.fl
  } else if (op === '+') {
    ans = fadd(t1.val, t2.val)
    fl = t1.fl + t2.fl
  } else {
    ans = fsub(t1.val, t2.val)
    fl = t1.fl - t2.fl
    need(ans.n > 0, 'negative result')
  }
  ensure(Math.abs(fl - ans.n / ans.d) < 1e-9 * Math.max(1, Math.abs(fl)), 'fractional index mismatch')
  need(ans.n <= 5000 && ans.d <= 5000, 'answer too large')
  const text = `${t1.text} ${op} ${t2.text}`
  const wrong = fracWrongs(ans, [fdiv(F(1), ans), fmul(t1.val, F(t2.val.d, t2.val.n)), fadd(t1.val, t2.val), fmul(t1.val, t2.val)])
  const qs = strQ(rng, { topic: TOPIC, stem: `Find the value of ${text}.`, correct: fracText(ans), wrong, why: `Each base is a perfect power: x^(p/n) means take the n-th root, then raise to the power p.\n${t1.text} = ${fracText(t1.val)} and ${t2.text} = ${fracText(t2.val)}.\n${fracText(t1.val)} ${op} ${fracText(t2.val)} = ${fracText(ans)}.` })
  return withShortcut(qs, fracText(ans), `a^(p/n): take the n-th root first, then the power p; a negative index flips it.`, `${t1.text} = ${t1.shown} = ${fracText(t1.val)}.`, `${t2.text} = ${t2.shown} = ${fracText(t2.val)}.`, `${fracText(t1.val)} ${op} ${fracText(t2.val)} = ${fracText(ans)}.`)
}

// ------------------------------------------------------------------------------------------------ common factor of powers
function factorPowers(rng: Rng, d: MockDifficulty): Drafted {
  const a = rng.pick([2, 3, 4, 5, 6, 7, 10])
  const cnt = d === 'hard' && rng.chance(0.5) ? 3 : 2
  const offs = rng.sample([-2, -1, 0, 1, 2, 3, 4], cnt)
  const signs = offs.map((_, i) => (i === 0 || rng.chance(0.45) ? 1 : -1))
  const den = rng.int(-2, 3)
  const pw = (o: number): Frac => (o >= 0 ? F(a ** o) : F(1, a ** -o))
  let num = F(0)
  offs.forEach((o, i) => {
    num = signs[i] > 0 ? fadd(num, pw(o)) : fsub(num, pw(o))
  })
  need(num.n > 0, 'numerator not positive')
  const ans = fdiv(num, pw(den))
  need(ans.n <= 20000 && ans.d <= 20000, 'answer too large')
  const evalAt = (n: number): number => offs.reduce((s, o, i) => s + signs[i] * a ** (n + o), 0) / a ** (n + den)
  ensure(Math.abs(evalAt(6) - ans.n / ans.d) < 1e-9 && Math.abs(evalAt(9) - ans.n / ans.d) < 1e-9, 'factored powers mismatch')
  const ex = (o: number) => (o === 0 ? `${a}^n` : o > 0 ? `${a}^(n+${o})` : `${a}^(n−${-o})`)
  const top = offs.map((o, i) => `${i === 0 ? '' : signs[i] > 0 ? ' + ' : ' − '}${ex(o)}`).join('')
  const text = `(${top}) ÷ ${ex(den)}`
  const inner = offs.map((o, i) => `${i === 0 ? '' : signs[i] > 0 ? ' + ' : ' − '}${fracText(pw(o))}`).join('')
  const wrong = fracWrongs(ans, [fdiv(num, pw(0)), fdiv(F(1), ans), fmul(ans, F(a)), fdiv(ans, F(a))])
  const qs = strQ(rng, { topic: TOPIC, stem: `Find the value of ${text}.`, correct: fracText(ans), wrong, why: `Take ${a}^n common from the top: ${a}^n × (${inner}) = ${a}^n × ${fracText(num)}.\nBelow: ${ex(den)} = ${a}^n × ${fracText(pw(den))}.\nThe ${a}^n cancels: ${fracText(num)} ÷ ${fracText(pw(den))} = ${fracText(ans)}.` })
  return withShortcut(qs, fracText(ans), `Take ${a}^n common in the numerator and denominator; it cancels.`, `Top: ${inner} = ${fracText(num)}.`, `Bottom: ${a}^${minus(den)} = ${fracText(pw(den))}.`, `${fracText(num)} ÷ ${fracText(pw(den))} = ${fracText(ans)}.`)
}

export const SURD_TEMPLATES: Tpl[] = [
  { name: 'su2-laws', gen: laws },
  { name: 'su2-negpow', gen: negPow },
  { name: 'su2-solvex', gen: solveX },
  { name: 'su2-xy', gen: (r) => xyEq(r) },
  { name: 'su2-root', gen: roots },
  { name: 'su2-simplify', gen: simplifySurd },
  { name: 'su2-rationalise', gen: rationalise },
  { name: 'su2-compare', gen: compareSurds },
  { name: 'su2-sqrtform', gen: sqrtForm },
  { name: 'su2-endless', gen: endlessRoot },
  { name: 'su2-fracindex', gen: fracIndex },
  { name: 'su2-factor', gen: factorPowers },
]
