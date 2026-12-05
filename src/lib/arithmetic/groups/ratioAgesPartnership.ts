// Partnership templates. Profit is shared in the ratio of (capital × time); every template builds that ratio its own way, then the
// shared `finish` asks one of four things (a partner's share, the total profit, the profit ratio, the difference of two shares).
import type { Rng } from '../../mocks/rng'
import type { MockDifficulty } from '../../mocks/types'
import type { Drafted } from '../boats'
import { ensure, gcd, inr, need, nq, pickNames, ratioStr, rstep, strQ } from '../../mocks/quant/util'
import { f as fmt, ratio as ratioOf } from '../shortcutKit'
import { sum, withShortcut, type Template } from './ratioAgesKit'

const TOPIC = 'ratio-partnership' as const

type Form = 'share' | 'total' | 'ratio' | 'diff'
interface Spec {
  nm: string[]
  /** capital × time of each partner, in the same units. */
  prods: number[]
  /** The business described, ending with a full stop. */
  head: string
  /** The first line of the shortcut: how the profit ratio comes out. */
  ratioLine: (parts: number[], g: number) => string
  forms?: Form[]
  /** Common wrong ratios for the ratio question. */
  alt?: number[][]
}

const list = (xs: string[]) => (xs.length === 1 ? xs[0] : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)
const when = (m: number) => (m === 12 ? 'for the whole year' : `for ${m} months`)

function finish(rng: Rng, s: Spec): Drafted {
  const n = s.nm.length
  const g = s.prods.reduce(gcd, 0)
  const parts = s.prods.map((x) => x / g)
  const tot = sum(parts)
  need(tot <= 40 && new Set(parts).size > 1, 'profit ratio unsuitable')
  const k = rng.int(2, 40) * 50
  const T = tot * k
  const i = rng.int(0, n - 1)
  const j = (i + 1 + (n === 3 ? rng.int(0, 1) : 0)) % n
  const form = rng.pick(s.forms ?? ['share', 'total', 'ratio', 'diff'])
  need(form !== 'diff' || parts[i] !== parts[j], 'equal shares')
  const first = s.ratioLine(parts, g)
  const rawShare = (T * s.prods[i]) / sum(s.prods)
  ensure(Math.abs(rawShare - parts[i] * k) < 1e-6, 'partnership share mismatch')
  if (form === 'ratio') {
    const correct = ratioStr(...s.prods)
    const rev = [...parts].reverse()
    const rot = [...parts.slice(1), parts[0]]
    const wrong = [ratioStr(...rev), ratioStr(...rot), ratioStr(parts[0] + 1, ...parts.slice(1)), ratioStr(...parts.slice(0, -1), parts[n - 1] + 1), ratioStr(parts[0] + 2, ...parts.slice(1)), ...(s.alt ?? []).map((a) => ratioStr(...a))]
    const q = strQ(rng, { topic: TOPIC, stem: `${s.head} In what ratio will the profit be divided among ${list(s.nm)}?`, correct, wrong, why: `${first}\nProfit ratio = ${correct}.`, none: 0 })
    return withShortcut(q, correct, first, `So the profit is divided ${ratioOf(...parts)}.`)
  }
  const mistakes = [T / n, parts[j] * k, parts[i] * k + k, Math.max(1, parts[i] * k - k), (T * parts[i]) / (tot + 1)]
  if (form === 'share') {
    const ans = parts[i] * k
    const q = nq(rng, TOPIC, `${s.head} If the total profit is ${inr(T)}, what is ${s.nm[i]}'s share?`, ans, mistakes, `${first}\nTotal parts = ${tot}; 1 part = ${T}/${tot} = ${k}.\n${s.nm[i]}'s share = ${parts[i]} × ${k} = ${inr(ans)}.`, { pre: '₹' })
    return withShortcut(q, (T / tot) * parts[i], first, `Total parts = ${parts.join(' + ')} = ${tot}, so 1 part = ${inr(fmt(T))} ÷ ${tot} = ${inr(fmt(T / tot))}.`, `${s.nm[i]}'s share = ${parts[i]} part${parts[i] > 1 ? 's' : ''} = ${parts[i]} × ${fmt(T / tot)} = ${inr(fmt((T / tot) * parts[i]))}.`)
  }
  if (form === 'total') {
    const S = parts[i] * k
    const q = nq(rng, TOPIC, `${s.head} If ${s.nm[i]}'s share in the profit is ${inr(S)}, what is the total profit?`, T, [S * n, (S * tot) / (parts[i] + 1), T + k, T - k, S * parts[i]], `${first}\n${s.nm[i]}'s ${parts[i]} parts = ${S}, so 1 part = ${k}.\nTotal profit = ${tot} × ${k} = ${inr(T)}.`, { pre: '₹' })
    return withShortcut(q, (S / parts[i]) * tot, first, parts[i] === 1 ? `${s.nm[i]}'s 1 part = ${inr(fmt(S))}.` : `${s.nm[i]}'s ${parts[i]} parts = ${inr(fmt(S))}, so 1 part = ${inr(fmt(S))} ÷ ${parts[i]} = ${inr(fmt(S / parts[i]))}.`, `Total profit = ${parts.join(' + ')} = ${tot} parts = ${tot} × ${fmt(S / parts[i])} = ${inr(fmt((S / parts[i]) * tot))}.`)
  }
  const d = Math.abs(parts[i] - parts[j])
  const q = nq(rng, TOPIC, `${s.head} If the total profit is ${inr(T)}, what is the difference between the shares of ${s.nm[i]} and ${s.nm[j]}?`, d * k, [parts[i] * k, parts[j] * k, (parts[i] + parts[j]) * k, d * k + k, T / n], `${first}\n1 part = ${T}/${tot} = ${k}.\nDifference = |${parts[i]} − ${parts[j]}| × ${k} = ${inr(d * k)}.`, { pre: '₹' })
  return withShortcut(q, d * (T / tot), first, `Total parts = ${tot}, so 1 part = ${inr(fmt(T))} ÷ ${tot} = ${inr(fmt(T / tot))}.`, `Difference = |${parts[i]} − ${parts[j]}| = ${d} part${d > 1 ? 's' : ''} = ${d} × ${fmt(T / tot)} = ${inr(fmt(d * (T / tot)))}.`)
}

const capital = (rng: Rng) => rstep(rng, 2000, 20000, 500)

/** Same time for everybody: the profit ratio is the investment ratio. */
function simple(rng: Rng, d: MockDifficulty): Drafted {
  const n = d === 'hard' ? 3 : rng.int(2, 3)
  const nm = pickNames(rng, n)
  const inv = Array.from({ length: n }, () => capital(rng))
  need(new Set(inv).size > 1, 'same capitals')
  return finish(rng, {
    nm,
    prods: inv,
    head: `${list(nm)} invested ${list(inv.map((x) => inr(x)))} respectively in a business for one year.`,
    ratioLine: (parts, g) => `Same time for all, so profit ratio = investment ratio = ${inv.map((x) => fmt(x)).join(' : ')} = ${parts.join(' : ')} (÷ ${fmt(g)}).`,
    alt: [inv.map((x) => x / 500)],
  })
}

/** Two partners whose money stays for different times. */
function timed(rng: Rng): Drafted {
  const nm = pickNames(rng, 2)
  const inv = [capital(rng), capital(rng)]
  const mo = [rng.int(3, 12), rng.int(3, 12)]
  need(mo[0] !== mo[1], 'same time')
  return finish(rng, {
    nm,
    prods: [inv[0] * mo[0], inv[1] * mo[1]],
    head: `${nm[0]} invested ${inr(inv[0])} ${when(mo[0])} and ${nm[1]} invested ${inr(inv[1])} ${when(mo[1])} in a business.`,
    ratioLine: (parts) => `Profit ∝ capital × time: ${fmt(inv[0])}×${mo[0]} : ${fmt(inv[1])}×${mo[1]} = ${fmt(inv[0] * mo[0])} : ${fmt(inv[1] * mo[1])} = ${parts.join(' : ')}.`,
    alt: [[inv[0], inv[1]], [mo[0], mo[1]]],
  })
}

/** A partner joins some months after the start. */
function joins(rng: Rng): Drafted {
  const nm = pickNames(rng, 2)
  const x = capital(rng)
  const y = capital(rng)
  const k = rng.int(2, 8)
  const stay = 12 - k
  if (rng.chance(0.3)) {
    const g = gcd(x * 12, y * stay)
    const p = (x * 12) / g
    const q = (y * stay) / g
    need(p !== q && p <= 40 && q <= 40, 'ratio unsuitable')
    ensure((x * 12) / (y * stay) === p / q, 'joining ratio mismatch')
    const joinMonth = 12 - (x * 12 * q) / (y * p)
    ensure(joinMonth === k, 'joining month mismatch')
    const qn = nq(rng, TOPIC, `${nm[0]} started a business with ${inr(x)}. Some months later ${nm[1]} joined him with ${inr(y)}. At the end of the year the profit was divided between them in the ratio ${p} : ${q}. After how many months did ${nm[1]} join?`, k, [stay, 12 - k + 1, k + 2, Math.max(1, k - 2), p], `${nm[0]}'s money stayed 12 months; let ${nm[1]}'s stay t months.\n${x} × 12 : ${y} × t = ${p} : ${q} ⇒ t = ${x} × 12 × ${q}/(${y} × ${p}) = ${stay}.\n${nm[1]} joined after 12 − ${stay} = ${k} months.`, { post: ' months' })
    return withShortcut(qn, 12 - (x * 12 * q) / (y * p), `${nm[0]} : ${nm[1]} = ${fmt(x)}×12 : ${fmt(y)}×t = ${p} : ${q}, where t = months ${nm[1]} stayed.`, `t = ${fmt(x)} × 12 × ${q} ÷ (${fmt(y)} × ${p}) = ${fmt((x * 12 * q) / (y * p))} months.`, `${nm[1]} joined after 12 − ${fmt((x * 12 * q) / (y * p))} = ${fmt(12 - (x * 12 * q) / (y * p))} months.`)
  }
  return finish(rng, {
    nm,
    prods: [x * 12, y * stay],
    head: `${nm[0]} started a business with ${inr(x)}. After ${k} months, ${nm[1]} joined him with ${inr(y)}.`,
    ratioLine: (parts) => `${nm[0]}'s money works 12 months, ${nm[1]}'s only 12 − ${k} = ${stay}: ${fmt(x)}×12 : ${fmt(y)}×${stay} = ${fmt(x * 12)} : ${fmt(y * stay)} = ${parts.join(' : ')}.`,
    alt: [[x, y]],
  })
}

/** A partner leaves, or takes part of his capital out, after some months. */
function leaves(rng: Rng): Drafted {
  const nm = pickNames(rng, 2)
  const x = capital(rng)
  const y = capital(rng)
  const m = rng.int(2, 10)
  if (rng.chance(0.5)) {
    return finish(rng, {
      nm,
      prods: [x * m, y * 12],
      head: `${nm[0]} and ${nm[1]} started a business with ${inr(x)} and ${inr(y)}. After ${m} months ${nm[0]} left, taking his capital with him, and ${nm[1]} ran the business to the end of the year.`,
      ratioLine: (parts) => `${nm[0]}'s money works ${m} months, ${nm[1]}'s all 12: ${fmt(x)}×${m} : ${fmt(y)}×12 = ${fmt(x * m)} : ${fmt(y * 12)} = ${parts.join(' : ')}.`,
      alt: [[x, y], [x * 12, y * m]],
    })
  }
  const w = rstep(rng, 500, x - 500, 500)
  return finish(rng, {
    nm,
    prods: [x * m + (x - w) * (12 - m), y * 12],
    head: `${nm[0]} and ${nm[1]} started a business with ${inr(x)} and ${inr(y)}. After ${m} months ${nm[0]} withdrew ${inr(w)} from his capital.`,
    ratioLine: (parts) => `${nm[0]}: ${fmt(x)}×${m} + ${fmt(x - w)}×${12 - m} = ${fmt(x * m + (x - w) * (12 - m))}; ${nm[1]}: ${fmt(y)}×12 = ${fmt(y * 12)}. Ratio = ${parts.join(' : ')}.`,
    alt: [[x, y], [x * m, y * 12]],
  })
}

/** A partner adds money after some months. */
function increases(rng: Rng): Drafted {
  const nm = pickNames(rng, 2)
  const inv = [capital(rng), capital(rng)]
  const m = rng.int(3, 9)
  const w = rstep(rng, 1000, 10000, 500)
  const who = rng.int(0, 1)
  const prods = [inv[0] * 12, inv[1] * 12]
  prods[who] = inv[who] * m + (inv[who] + w) * (12 - m)
  return finish(rng, {
    nm,
    prods,
    head: `${nm[0]} and ${nm[1]} started a business with ${inr(inv[0])} and ${inr(inv[1])}. After ${m} months ${nm[who]} added ${inr(w)} more to his capital.`,
    ratioLine: (parts) => `${nm[who]}: ${fmt(inv[who])}×${m} + ${fmt(inv[who] + w)}×${12 - m} = ${fmt(prods[who])}; ${nm[1 - who]}: ${fmt(inv[1 - who])}×12 = ${fmt(prods[1 - who])}. Ratio = ${parts.join(' : ')}.`,
    alt: [[inv[0], inv[1]]],
  })
}

/** Working partner earns a percentage of the profit for managing; the rest goes by investment. */
function sleeping(rng: Rng): Drafted {
  const [A, B] = pickNames(rng, 2)
  const x = capital(rng)
  const y = capital(rng)
  need(x !== y, 'same capitals')
  const g = gcd(x, y)
  const px = x / g
  const py = y / g
  const c = rng.pick([10, 15, 20, 25, 30])
  need(px + py <= 20, 'ratio too big')
  const T = rstep(rng, 2000, 80000, 500)
  const fee = (T * c) / 100
  const rest = T - fee
  need(Number.isInteger(fee) && rest % (px + py) === 0, 'balance not divisible')
  const k = rest / (px + py)
  const aTotal = fee + px * k
  const bShare = py * k
  ensure(Math.abs(aTotal - (fee + (rest * x) / (x + y))) < 1e-6 && aTotal + bShare === T, 'sleeping partner mismatch')
  const head = `${A}, a working partner, and ${B}, a sleeping partner, invested ${inr(x)} and ${inr(y)} respectively in a business. ${A} receives ${c}% of the profit for managing it and the rest is divided in the ratio of their investments.`
  const l1 = `Fee = ${c}% of ${inr(fmt(T))} = ${inr(fmt(fee))}; balance = ${inr(fmt(T))} − ${inr(fmt(fee))} = ${inr(fmt(rest))}, shared ${fmt(x)} : ${fmt(y)} = ${px} : ${py}.`
  const form = rng.int(0, 2)
  if (form === 0) {
    const q = nq(rng, TOPIC, `${head} If the total profit is ${inr(T)}, how much does ${A} receive in all?`, aTotal, [fee + (rest * py) / (px + py), T * px / (px + py), fee, aTotal - k, bShare], `Management fee = ${c}% of ${T} = ${fee}.\nBalance = ${rest}, divided ${px} : ${py}, so 1 part = ${k}.\n${A} gets ${fee} + ${px} × ${k} = ${inr(aTotal)}.`, { pre: '₹' })
    return withShortcut(q, fee + px * (rest / (px + py)), l1, `1 part = ${inr(fmt(rest))} ÷ ${px + py} = ${inr(fmt(k))}.`, `${A} gets the fee plus ${px} part${px > 1 ? 's' : ''} = ${inr(fmt(fee))} + ${px} × ${fmt(k)} = ${inr(fmt(fee + px * (rest / (px + py))))}.`)
  }
  if (form === 1) {
    const q = nq(rng, TOPIC, `${head} If the total profit is ${inr(T)}, how much does ${B} receive?`, bShare, [aTotal, px * k, (T * py) / (px + py), bShare + fee, k], `Management fee = ${c}% of ${T} = ${fee}; balance = ${rest}.\n1 part = ${rest}/${px + py} = ${k}.\n${B} gets ${py} × ${k} = ${inr(bShare)} (no fee).`, { pre: '₹' })
    return withShortcut(q, py * (rest / (px + py)), l1, `${B} is only a sleeping partner, so he gets just his ${py} parts of the balance: 1 part = ${inr(fmt(rest))} ÷ ${px + py} = ${inr(fmt(k))}.`, `${B}'s share = ${py} × ${fmt(k)} = ${inr(fmt(py * (rest / (px + py))))}.`)
  }
  const q = nq(rng, TOPIC, `${head} If ${B}'s share of the profit is ${inr(bShare)}, what is the total profit?`, T, [bShare * (px + py) / py, (bShare * (px + py)) / py + fee, T - fee, bShare * 2, T + k], `${B} gets ${py} of the ${px + py} parts of the balance, so the balance = ${bShare} × ${px + py}/${py} = ${rest}.\nThe balance is ${100 - c}% of the profit, so the profit = ${rest} × 100/${100 - c} = ${inr(T)}.`, { pre: '₹' })
  const bal = (bShare * (px + py)) / py
  return withShortcut(q, (bal * 100) / (100 - c), `${B} (sleeping) gets ${py}/${px + py} of the balance, ratio ${fmt(x)} : ${fmt(y)} = ${px} : ${py}. Balance = ${inr(fmt(bShare))} × ${px + py}/${py} = ${inr(fmt(bal))}.`, `The balance is 100 − ${c} = ${100 - c}% of the profit (${A}'s fee is ${c}%).`, `Profit = ${inr(fmt(bal))} × 100/${100 - c} = ${inr(fmt((bal * 100) / (100 - c)))}.`)
}

/** Profit ratio known, one of capital and time missing. */
function findInvest(rng: Rng): Drafted {
  const [A, B] = pickNames(rng, 2)
  const x = capital(rng)
  const y = capital(rng)
  const m = rng.int(3, 11)
  const g = gcd(x * 12, y * m)
  const p = (x * 12) / g
  const q = (y * m) / g
  need(p !== q && p <= 40 && q <= 40, 'ratio unsuitable')
  if (rng.chance(0.5)) {
    const yy = (x * 12 * q) / (m * p)
    ensure(yy === y, 'missing capital mismatch')
    const qn = nq(rng, TOPIC, `${A} invested ${inr(x)} for the whole year and ${B} invested some money for ${m} months. At the end of the year the profit was divided between them in the ratio ${p} : ${q}. How much did ${B} invest?`, y, [(x * q) / p, (x * 12 * p) / (m * q), y + 500, x, Math.max(500, y - 500)], `${x} × 12 : y × ${m} = ${p} : ${q}.\ny = ${x} × 12 × ${q}/(${m} × ${p}) = ${inr(y)}.`, { pre: '₹' })
    return withShortcut(qn, (x * 12 * q) / (m * p), `Profit ratio = capital × time: ${fmt(x)}×12 : y×${m} = ${p} : ${q}.`, `y = ${fmt(x)} × 12 × ${q} ÷ (${m} × ${p}) = ${fmt(x * 12 * q)} ÷ ${fmt(m * p)}.`, `${B}'s capital = ${inr(fmt((x * 12 * q) / (m * p)))}.`)
  }
  const t = (x * 12 * q) / (y * p)
  ensure(t === m, 'missing time mismatch')
  const qn = nq(rng, TOPIC, `${A} invested ${inr(x)} for the whole year and ${B} invested ${inr(y)} for some months. At the end of the year the profit was divided between them in the ratio ${p} : ${q}. For how many months was ${B}'s money invested?`, m, [12 - m, m + 1, Math.max(1, m - 1), (12 * p) / q, 12], `${x} × 12 : ${y} × t = ${p} : ${q}.\nt = ${x} × 12 × ${q}/(${y} × ${p}) = ${m}.`, { post: ' months' })
  return withShortcut(qn, (x * 12 * q) / (y * p), `Profit ratio = capital × time: ${fmt(x)}×12 : ${fmt(y)}×t = ${p} : ${q}.`, `t = ${fmt(x)} × 12 × ${q} ÷ (${fmt(y)} × ${p}) = ${fmt(x * 12 * q)} ÷ ${fmt(y * p)}.`, `${B}'s money was invested for ${fmt((x * 12 * q) / (y * p))} months.`)
}

/** Capitals in one ratio, times in another. */
function ratios(rng: Rng, d: MockDifficulty): Drafted {
  const n = d === 'hard' ? 3 : rng.int(2, 3)
  const nm = pickNames(rng, n)
  const cap = Array.from({ length: n }, () => rng.int(1, 9))
  const tim = Array.from({ length: n }, () => rng.int(1, 9))
  need(new Set(cap).size > 1 && new Set(tim).size > 1 && cap.reduce(gcd, 0) === 1 && tim.reduce(gcd, 0) === 1, 'ratios unsuitable')
  const prods = cap.map((c, i) => c * tim[i])
  return finish(rng, {
    nm,
    prods,
    forms: ['share', 'total', 'ratio', 'diff'],
    head: `${list(nm)} invested money in the ratio ${cap.join(' : ')} and kept it in the business for periods in the ratio ${tim.join(' : ')}.`,
    ratioLine: (parts) => `Profit ∝ capital × time: ${cap.map((c, i) => `${c}×${tim[i]}`).join(' : ')} = ${prods.join(' : ')}${prods.every((v, i) => v === parts[i]) ? '' : ` = ${parts.join(' : ')}`}.`,
    alt: [cap, tim],
  })
}

/** Three partners, two of whom join late. */
function threeJoin(rng: Rng): Drafted {
  const nm = pickNames(rng, 3)
  const inv = [capital(rng), capital(rng), capital(rng)]
  const m1 = rng.int(2, 6)
  const m2 = rng.int(m1 + 1, 9)
  const mo = [12, 12 - m1, 12 - m2]
  return finish(rng, {
    nm,
    prods: inv.map((v, i) => v * mo[i]),
    head: `${nm[0]} started a business with ${inr(inv[0])}. After ${m1} months ${nm[1]} joined with ${inr(inv[1])}, and after ${m2} months from the start ${nm[2]} joined with ${inr(inv[2])}.`,
    ratioLine: (parts) => `Months in business: 12, ${12 - m1}, ${12 - m2}. Profit ∝ ${inv.map((v, i) => `${fmt(v)}×${mo[i]}`).join(' : ')} = ${inv.map((v, i) => fmt(v * mo[i])).join(' : ')} = ${parts.join(' : ')}.`,
    alt: [inv, inv.map((v, i) => v * (i === 0 ? 12 : i === 1 ? m1 : m2))],
  })
}

export const PARTNERSHIP_NEW: Template[] = [
  { name: 'ra2-pt-simple', gen: simple },
  { name: 'ra2-pt-time', gen: (r) => timed(r) },
  { name: 'ra2-pt-join', gen: (r) => joins(r) },
  { name: 'ra2-pt-leave', gen: (r) => leaves(r) },
  { name: 'ra2-pt-increase', gen: (r) => increases(r) },
  { name: 'ra2-pt-sleeping', gen: (r) => sleeping(r) },
  { name: 'ra2-pt-findinvest', gen: (r) => findInvest(r) },
  { name: 'ra2-pt-ratios', gen: ratios },
  { name: 'ra2-pt-threejoin', gen: (r) => threeJoin(r) },
]
