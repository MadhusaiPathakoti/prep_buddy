// "Solve it in 20 seconds": a short mental-maths method, with this question's own numbers worked through it, for every question
// the arithmetic chapters can produce. The question generators (src/lib/mocks/quant/arith2.ts) write a standard worked solution;
// this module adds the quick way a top scorer would do it (LCM units for work, relative speed, alligation cross, "CI − SI is the
// interest on the first year's interest" …).
//
// A rule recognises the question by its wording and reads its numbers back out of the text, then computes. Each rule also returns
// the final value it reached, so scripts/verify-arithmetic.ts can check that the shortcut ends at the question's real answer, and
// that every question any chapter can produce is matched by some rule (a reworded template shows up as "no shortcut").

export interface Shortcut {
  /** The method, one short line per step, ending with the answer. */
  lines: string[]
  /** The final answer this shortcut reaches (a number, or a ratio like "3 : 2"), so it can be checked against the real one. */
  value: number | string
}

type Rule = { re: RegExp; make: (n: number[], stem: string) => Shortcut }

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b))
const lcm = (a: number, b: number) => (a / gcd(a, b)) * b
const lcmAll = (xs: number[]) => xs.reduce(lcm, 1)

/** 12000 → "12,000"; at most 2 decimals, no trailing zeros. */
const f = (x: number): string => {
  const r = Math.round(x * 100) / 100
  return r.toLocaleString('en-IN', { maximumFractionDigits: 2 })
}
const rs = (x: number) => `₹${f(x)}`
const ratio = (...xs: number[]) => {
  const g = xs.reduce(gcd, 0) || 1
  return xs.map((x) => f(x / g)).join(' : ')
}

/** Every number in a question's text, in order. "₹12,000" is one number, "12.5%" is 12.5. */
export function numbersIn(stem: string): number[] {
  return (stem.replace(/(?<=\d),(?=\d)/g, '').match(/\d+(?:\.\d+)?/g) ?? []).map(Number)
}

const sc = (value: number | string, ...lines: string[]): Shortcut => ({ lines, value })

/** Percentage chain: "10% each year: 20000 → 22000 → 24200". */
function chain(start: number, factors: number[]): number[] {
  const out = [start]
  for (const k of factors) out.push(out[out.length - 1] * k)
  return out
}

// ======================================================================================================== SIMPLE INTEREST

const SI_BASIC: Rule[] = [
  {
    re: /simple interest for \d+ years\. What is the total amount/,
    make: ([P, r, t]) => {
      const y = (P * r) / 100
      return sc(P + y * t, `1 year's SI = ${r}% of ${rs(P)} = ${rs(y)}.`, `${t} years' SI = ${rs(y)} × ${t} = ${rs(y * t)}.`, `Amount = ${rs(P)} + ${rs(y * t)} = ${rs(P + y * t)}.`)
    },
  },
  {
    re: /becomes .* in \d+ years at simple interest\. What is the rate/,
    make: ([P, A, t]) => {
      const si = A - P
      const y = si / t
      return sc((y / P) * 100, `SI = ${rs(A)} − ${rs(P)} = ${rs(si)} in ${t} years, so 1 year's SI = ${rs(y)}.`, `Rate = 1 year's SI ÷ sum × 100 = ${f(y)}/${f(P)} × 100 = ${f((y / P) * 100)}%.`)
    },
  },
  {
    re: /At what rate of simple interest per annum will .* earn/,
    make: ([P, S, t]) => {
      const y = S / t
      return sc((y / P) * 100, `1 year's SI = ${rs(S)} ÷ ${t} = ${rs(y)}.`, `Rate = ${f(y)}/${f(P)} × 100 = ${f((y / P) * 100)}%.`)
    },
  },
  {
    re: /In how many years will .* earn a simple interest/,
    make: ([P, S, r]) => {
      const y = (P * r) / 100
      return sc(S / y, `1 year's SI = ${r}% of ${rs(P)} = ${rs(y)}.`, `Years = ${rs(S)} ÷ ${rs(y)} = ${f(S / y)}.`)
    },
  },
]

const SI_TWO: Rule[] = [
  {
    re: /amounts to .* in \d+ years and to .* in \d+ years at simple interest\. What is the sum/,
    make: ([a1, t1, a2, t2]) => {
      const y = (a2 - a1) / (t2 - t1)
      return sc(a1 - t1 * y, `SI for ${t2 - t1} year${t2 - t1 > 1 ? 's' : ''} = ${f(a2)} − ${f(a1)} = ${f(a2 - a1)}, so 1 year's SI = ${f(y)}.`, `Sum = amount after ${t1} years − ${t1} years' SI = ${f(a1)} − ${t1} × ${f(y)} = ${rs(a1 - t1 * y)}.`)
    },
  },
  {
    re: /amounts to .* in \d+ years and to .* in \d+ years at simple interest\. What is the rate/,
    make: ([a1, t1, a2, t2]) => {
      const y = (a2 - a1) / (t2 - t1)
      const sum = a1 - t1 * y
      return sc((y / sum) * 100, `1 year's SI = (${f(a2)} − ${f(a1)})/${t2 - t1} = ${f(y)}.`, `Sum = ${f(a1)} − ${t1} × ${f(y)} = ${f(sum)}.`, `Rate = ${f(y)}/${f(sum)} × 100 = ${f((y / sum) * 100)}%.`)
    },
  },
]

const SI_DOUBLING: Rule[] = [
  {
    re: /At what rate of simple interest per annum will a sum of money become/,
    make: ([m, x]) => sc(((m - 1) * 100) / x, `To become ${m} times, the interest must be ${m - 1} × the sum, earned in ${x} years.`, `Rate = ${m - 1} × 100/${x} = ${f(((m - 1) * 100) / x)}%.`),
  },
  {
    re: /doubles itself in \d+ years at simple interest/,
    make: ([x, k]) => sc((k - 1) * x, `Doubling in ${x} years means the interest = 1 × sum every ${x} years.`, `${k} times needs interest = ${k - 1} × sum, so ${k - 1} × ${x} = ${(k - 1) * x} years.`),
  },
  {
    re: /In how many years will a sum of money become/,
    make: ([m, r]) => sc(((m - 1) * 100) / r, `To become ${m} times, interest = ${m - 1} × the sum = ${(m - 1) * 100}% of it.`, `Years = ${(m - 1) * 100}/${f(r)} = ${f(((m - 1) * 100) / r)}.`),
  },
]

const SI_SPLIT: Rule[] = [
  {
    re: /lent .* in two parts/,
    make: ([X, r1, r2, , I]) => {
      const avg = (I / X) * 100
      const a = r2 - avg
      const b = avg - r1
      const p1 = (X * a) / (r2 - r1)
      return sc(p1, `Average rate = ${f(I)}/${f(X)} × 100 = ${f(avg)}%.`, `Alligation: part at ${r1}% : part at ${r2}% = (${r2} − ${f(avg)}) : (${f(avg)} − ${r1}) = ${f(a)} : ${f(b)}.`, `Part at ${r1}% = ${f(X)} × ${f(a)}/${f(a + b)} = ${rs(p1)}.`)
    },
  },
]

// ===================================================================================================== COMPOUND INTEREST

/** r% as a fraction when it is a neat one: 10 → 1/10, 20 → 1/5, 25 → 1/4, 5 → 1/20. */
const rateFraction = (r: number) => (100 % r === 0 ? `1/${100 / r}` : null)

const CI_BASIC: Rule[] = [
  {
    re: /What is the compound interest on .* for \d+ years\?/,
    make: ([P, r, n]) => {
      const amts = chain(P, Array(n).fill(1 + r / 100))
      const fr = rateFraction(r)
      return sc(amts[n] - P, `Add ${r}%${fr ? ` (= ${fr} of the amount)` : ''} each year: ${amts.map((a) => f(a)).join(' → ')}.`, `CI = ${f(amts[n])} − ${f(P)} = ${rs(amts[n] - P)}.`)
    },
  },
  {
    re: /What amount will .* become in \d+ years at .* compounded annually/,
    make: ([P, n, r]) => {
      const amts = chain(P, Array(n).fill(1 + r / 100))
      const fr = rateFraction(r)
      return sc(amts[n], `Add ${r}%${fr ? ` (= ${fr} of the amount)` : ''} each year: ${amts.map((a) => f(a)).join(' → ')}.`, `Amount = ${rs(amts[n])}.`)
    },
  },
]

const CI_DIFF: Rule[] = [
  {
    re: /What is the difference between the compound interest and the simple interest on/,
    make: ([P, r, n]) => {
      const y1 = (P * r) / 100
      if (n === 2) {
        const d = (y1 * r) / 100
        return sc(d, `For 2 years, CI − SI = interest on the 1st year's interest.`, `1st year's interest = ${r}% of ${f(P)} = ${f(y1)}.`, `CI − SI = ${r}% of ${f(y1)} = ${rs(d)}.`)
      }
      const d = (y1 * r * (300 + r)) / 10000
      return sc(d, `For 3 years, CI − SI = (1st year's interest) × (r/100) × (3 + r/100).`, `1st year's interest = ${r}% of ${f(P)} = ${f(y1)}.`, `CI − SI = ${f(y1)} × ${f(r / 100)} × ${f(3 + r / 100)} = ${rs(d)}.`)
    },
  },
  {
    re: /for 2 years is .*What is the sum/,
    make: ([r, , d]) => {
      const P = (d * 10000) / (r * r)
      return sc(P, `For 2 years, CI − SI = sum × (${r}/100)² = sum × ${f(r * r)}/10,000.`, `Sum = ${f(d)} × 10,000/${f(r * r)} = ${rs(P)}.`)
    },
  },
  {
    re: /for 2 years is .*What is the rate of interest/,
    make: ([P, , d]) => {
      const sq = d / P
      const r = Math.sqrt(sq) * 100
      const g = gcd(d, P)
      const [nn, dd] = [d / g, P / g]
      const [a, b] = [Math.sqrt(nn), Math.sqrt(dd)]
      if (Number.isInteger(a) && Number.isInteger(b)) {
        return sc(r, `For 2 years, CI − SI = sum × (r/100)², so (r/100)² = ${f(d)}/${f(P)} = ${f(nn)}/${f(dd)}.`, `r/100 = ${f(a)}/${f(b)}, so r = ${f(a)}/${f(b)} × 100 = ${f(r)}%.`)
      }
      return sc(r, `For 2 years, CI − SI = sum × (r/100)², so (r/100)² = ${f(d)}/${f(P)} = ${f(sq)}.`, `r/100 = √${f(sq)} = ${f(Math.sqrt(sq))}, so r = ${f(r)}%.`)
    },
  },
]

const CI_HALF: Rule[] = [
  {
    re: /What is the compound interest on .*compounded half-yearly/,
    make: ([P, r, y]) => {
      const k = y * 2
      const amts = chain(P, Array(k).fill(1 + r / 200))
      return sc(amts[k] - P, `Half-yearly: rate = ${r}/2 = ${f(r / 2)}% per period and ${k} periods.`, `Add ${f(r / 2)}% each half-year: ${amts.map((a) => f(a)).join(' → ')}.`, `CI = ${f(amts[k])} − ${f(P)} = ${rs(amts[k] - P)}.`)
    },
  },
  {
    re: /What amount will .*compounded half-yearly/,
    make: ([P, y, r]) => {
      const k = y * 2
      const amts = chain(P, Array(k).fill(1 + r / 200))
      return sc(amts[k], `Half-yearly: rate = ${r}/2 = ${f(r / 2)}% per period and ${k} periods.`, `Add ${f(r / 2)}% each half-year: ${amts.map((a) => f(a)).join(' → ')}.`, `Amount = ${rs(amts[k])}.`)
    },
  },
]

const CI_INSTALMENTS: Rule[] = [
  {
    re: /two equal annual instalments/,
    make: ([L, r]) => {
      const g = gcd(100, 100 + r)
      const a = 100 / g
      const b = (100 + r) / g
      const pv = a / b + (a * a) / (b * b)
      const x = L / pv
      return sc(x, `Money loses value by ${a}/${b} each year at ${r}%: an instalment paid after 1 year is worth ${a}/${b} of itself today, and after 2 years (${a}/${b})².`, `So instalment × (${a}/${b} + ${a * a}/${b * b}) = ${f(L)}, i.e. instalment × ${f(a * b + a * a)}/${f(b * b)} = ${f(L)}.`, `Instalment = ${f(L)} × ${f(b * b)}/${f(a * b + a * a)} = ${rs(x)}.`)
    },
  },
]

const CI_RATE: Rule[] = [
  {
    re: /amounts to .* in 2 years and to .* in 3 years at compound interest/,
    make: ([a2, , a3]) => {
      const d = a3 - a2
      return sc((d / a2) * 100, `Interest of the 3rd year = ${f(a3)} − ${f(a2)} = ${f(d)}, earned on the 2-year amount ${f(a2)}.`, `Rate = ${f(d)}/${f(a2)} × 100 = ${f((d / a2) * 100)}%.`)
    },
  },
]

const CI_SI_RATE: Rule[] = [
  {
    re: /simple interest on a sum for 2 years is .* difference between the compound interest/,
    make: ([, si2, , d]) => {
      const y1 = si2 / 2
      return sc((d / y1) * 100, `1st year's interest = ${f(si2)}/2 = ${f(y1)}.`, `CI − SI is the interest on that 1st-year interest: ${f(d)}/${f(y1)} × 100 = ${f((d / y1) * 100)}%.`)
    },
  },
]

// ========================================================================================================== TIME AND WORK

const workUnits = (days: number[]) => {
  const W = lcmAll(days)
  return { W, rates: days.map((d) => W / d) }
}

const TW_TOGETHER: Rule[] = [
  {
    re: /complete a piece of work|can do a work in/,
    make: (days) => {
      const { W, rates } = workUnits(days)
      const s = rates.reduce((a, b) => a + b, 0)
      return sc(W / s, `Total work = LCM of ${days.join(', ')} = ${W} units.`, `Units per day: ${days.map((d, i) => `${W}/${d} = ${rates[i]}`).join(', ')}.`, `Together = ${rates.join(' + ')} = ${s} units/day, so ${W} ÷ ${s} = ${f(W / s)} days.`)
    },
  },
]

const TW_LEAVES: Rule[] = [
  {
    re: /leaves \d+ days before the work is completed/,
    make: ([a, b, k], stem) => {
      const [pa, pb] = /^(\S+) and (\S+) can complete/.exec(stem)?.slice(1, 3) ?? ['A', 'B']
      const { W, rates } = workUnits([a, b])
      const [ra, rb] = rates
      const rest = W - rb * k
      const T = rest / (ra + rb) + k
      return sc(T, `Total work = LCM of ${a} and ${b} = ${W} units: ${pa} = ${ra}/day, ${pb} = ${rb}/day.`, `In the last ${k} days only ${pb} works: ${rb} × ${k} = ${rb * k} units.`, `The other ${rest} units are done by both at ${ra + rb}/day = ${f(rest / (ra + rb))} days.`, `Total = ${f(rest / (ra + rb))} + ${k} = ${f(T)} days.`)
    },
  },
]

const TW_PIPES: Rule[] = [
  {
    re: /can empty the full tank/,
    make: ([a, b, c]) => {
      const { W, rates } = workUnits([a, b, c])
      const [ra, rb, rc] = rates
      const net = ra + rb - rc
      return sc(W / net, `Tank capacity = LCM of ${a}, ${b}, ${c} = ${W} units.`, `Filling: ${W}/${a} = ${ra} and ${W}/${b} = ${rb} per hour. Emptying: ${W}/${c} = ${rc} per hour.`, `Net = ${ra} + ${rb} − ${rc} = ${net} per hour, so ${W} ÷ ${net} = ${f(W / net)} hours.`)
    },
  },
  {
    re: /Because of a leak/,
    make: ([a, w]) => {
      const { W, rates } = workUnits([a, w])
      const [ra, rw] = rates
      const leak = ra - rw
      return sc(W / leak, `Capacity = LCM of ${a} and ${w} = ${W} units.`, `Pipe = ${W}/${a} = ${ra} per hour; with the leak = ${W}/${w} = ${rw} per hour.`, `Leak = ${ra} − ${rw} = ${leak} per hour, so ${W} ÷ ${leak} = ${f(W / leak)} hours.`)
    },
  },
]

const TW_EFFICIENCY: Rule[] = [
  {
    re: /more efficient than/,
    make: ([p, T], stem) => {
      const first = /^(\S+) is/.exec(stem)?.[1] ?? 'first'
      const target = /In how many days can (\S+) alone/.exec(stem)?.[1] ?? first
      const second = /efficient than (\S+)\./.exec(stem)?.[1] ?? 'second'
      const g = gcd(100 + p, 100)
      const u = (100 + p) / g
      const v = 100 / g
      const W = (u + v) * T
      const mine = target === first ? u : v
      return sc(W / mine, `Efficiency ${first} : ${second} = ${100 + p} : 100 = ${u} : ${v}.`, `Together ${u} + ${v} = ${u + v} units/day for ${T} days: total work = ${u + v} × ${T} = ${W} units.`, `${target} alone: ${W} ÷ ${mine} = ${f(W / mine)} days.`)
    },
  },
]

const TW_WAGES: Rule[] = [
  {
    re: /are paid .* in all/,
    make: ([d1, d2, d3, total], stem) => {
      const names = /^(\S+), (\S+) and (\S+) can complete/.exec(stem)?.slice(1, 4) ?? ['A', 'B', 'C']
      const who = /share of (\S+)\?/.exec(stem)?.[1] ?? names[0]
      const idx = Math.max(0, names.indexOf(who))
      const { W, rates } = workUnits([d1, d2, d3])
      const s = rates.reduce((a, b) => a + b, 0)
      return sc((total * rates[idx]) / s, `LCM of ${d1}, ${d2}, ${d3} = ${W} units: efficiencies ${rates.join(' : ')}.`, `Wages are shared in the ratio of work done = ${rates.join(' : ')} (total ${s} parts).`, `${who}'s share = ${rs(total)} × ${rates[idx]}/${s} = ${rs((total * rates[idx]) / s)}.`)
    },
  },
]

const TW_ALTERNATE: Rule[] = [
  {
    re: /alternate days/,
    make: ([a, b]) => {
      const { W, rates } = workUnits([a, b])
      const s = rates[0] + rates[1]
      return sc((2 * W) / s, `Total work = LCM of ${a} and ${b} = ${W} units: A = ${rates[0]}/day, B = ${rates[1]}/day.`, `One 2-day cycle (A then B) = ${rates[0]} + ${rates[1]} = ${s} units.`, `${W} ÷ ${s} = ${f(W / s)} cycles, so ${f(W / s)} × 2 = ${f((2 * W) / s)} days.`)
    },
  },
]

const TW_PARTIAL: Rule[] = [
  {
    re: /works for \d+ days and then leaves/,
    make: ([a, b, x], stem) => {
      const [n1, n2] = /^(\S+) alone can complete .* and (\S+) alone/.exec(stem)?.slice(1, 3) ?? ['A', 'B']
      const rest = ((a - x) / a) * b
      return sc(rest, `${n1} finishes ${x}/${a} of the work, so ${a - x}/${a} is left.`, `${n2} takes ${b} × ${a - x}/${a} = ${f(rest)} days.`)
    },
  },
]

const TW_MANDAYS: Rule[] = [
  {
    re: /men or .* women can complete/,
    make: ([m1, w1, D, m2, w2]) => {
      const women = (m2 * w1) / m1 + w2
      return sc((w1 * D) / women, `${m1} men = ${w1} women, so 1 man = ${f(w1 / m1)} women.`, `${m2} men + ${w2} women = ${f((m2 * w1) / m1)} + ${w2} = ${f(women)} women.`, `${w1} women take ${D} days, so ${f(women)} women take ${w1} × ${D}/${f(women)} = ${f((w1 * D) / women)} days.`)
    },
  },
  {
    re: /men can complete a work in .* working .* hours a day/,
    make: ([M, D, h, M2, h2]) => sc((M * D * h) / (M2 * h2), `Men × days × hours a day is constant.`, `${M} × ${D} × ${h} = ${M2} × x × ${h2}.`, `x = ${f(M * D * h)}/${f(M2 * h2)} = ${f((M * D * h) / (M2 * h2))} days.`),
  },
]

const TW_THREE: Rule[] = [
  {
    re: /A and B together can do a work in/,
    make: ([dab, dbc, dca], stem) => {
      const W = 2 * lcmAll([dab, dbc, dca])
      const [s1, s2, s3] = [W / dab, W / dbc, W / dca]
      const S = (s1 + s2 + s3) / 2
      const head = [`Take total work = 2 × LCM of ${dab}, ${dbc}, ${dca} = ${W} units.`, `A+B = ${s1}, B+C = ${s2}, C+A = ${s3} units/day.`, `A+B+C = (${s1} + ${s2} + ${s3})/2 = ${S} units/day.`]
      if (/In how many days can A alone/.test(stem)) {
        const A = S - s2
        return sc(W / A, ...head, `A = (A+B+C) − (B+C) = ${S} − ${s2} = ${A} units/day, so ${W} ÷ ${A} = ${f(W / A)} days.`)
      }
      return sc(W / S, ...head, `Days = ${W} ÷ ${S} = ${f(W / S)}.`)
    },
  },
]

// =============================================================================================== SPEED, TIME AND DISTANCE

const TSD_PLATFORM: Rule[] = [
  {
    re: /long train crosses a .* long platform in .* What is the speed of the train/,
    make: ([L, Pl, t]) => {
      const v = (L + Pl) / t
      return sc(v * 3.6, `Distance covered = train + platform = ${L} + ${Pl} = ${L + Pl} m in ${t} s.`, `Speed = ${L + Pl}/${t} = ${f(v)} m/s.`, `m/s → km/h: × 18/5 = ${f(v)} × 3.6 = ${f(v * 3.6)} km/h.`)
    },
  },
  {
    re: /crosses a pole in .* and a .* platform in/,
    make: ([t1, Pl, t2]) => {
      const v = Pl / (t2 - t1)
      return sc(v * t1, `The extra ${t2} − ${t1} = ${t2 - t1} s is for the platform's ${Pl} m.`, `Speed = ${Pl}/${t2 - t1} = ${f(v)} m/s.`, `Train length = speed × pole time = ${f(v)} × ${t1} = ${f(v * t1)} m.`)
    },
  },
  {
    re: /running at .* km\/h crosses a platform/,
    make: ([L, kmph, t]) => {
      const v = (kmph * 5) / 18
      return sc(v * t - L, `km/h → m/s: × 5/18 = ${kmph} × 5/18 = ${f(v)} m/s.`, `Distance in ${t} s = ${f(v)} × ${t} = ${f(v * t)} m = train + platform.`, `Platform = ${f(v * t)} − ${L} = ${f(v * t - L)} m.`)
    },
  },
]

const TSD_TRAINS: Rule[] = [
  {
    re: /Two trains of lengths/,
    make: ([L1, L2, v1, v2], stem) => {
      const opposite = /opposite directions/.test(stem)
      const rel = opposite ? v1 + v2 : Math.abs(v1 - v2)
      const u = (rel * 5) / 18
      return sc((L1 + L2) / u, `${opposite ? 'Opposite directions: add the speeds' : 'Same direction: subtract the speeds'} = ${opposite ? `${v1} + ${v2}` : `${Math.max(v1, v2)} − ${Math.min(v1, v2)}`} = ${rel} km/h = ${rel} × 5/18 = ${f(u)} m/s.`, `Distance to cover = ${L1} + ${L2} = ${L1 + L2} m, so time = ${L1 + L2}/${f(u)} = ${f((L1 + L2) / u)} s.`)
    },
  },
  {
    re: /Two trains running .* cross each other in/,
    make: ([v1, v2, t, L1], stem) => {
      const opposite = /opposite directions/.test(stem)
      const rel = opposite ? v1 + v2 : Math.abs(v1 - v2)
      const u = (rel * 5) / 18
      return sc(u * t - L1, `Relative speed = ${rel} km/h = ${rel} × 5/18 = ${f(u)} m/s.`, `Total length = ${f(u)} × ${t} = ${f(u * t)} m.`, `Second train = ${f(u * t)} − ${L1} = ${f(u * t - L1)} m.`)
    },
  },
]

const TSD_BOAT: Rule[] = [
  {
    re: /covers .* km downstream in .* and the same distance upstream/,
    make: ([D, t1, t2]) => {
      const dn = D / t1
      const up = D / t2
      return sc((dn + up) / 2, `Downstream = ${D}/${t1} = ${f(dn)} km/h; upstream = ${D}/${t2} = ${f(up)} km/h.`, `Still water = (down + up)/2 = (${f(dn)} + ${f(up)})/2 = ${f((dn + up) / 2)} km/h.`)
    },
  },
  {
    re: /The downstream speed of a boat is/,
    make: ([dn, up]) => sc((dn - up) / 2, `Stream = (down − up)/2 = (${dn} − ${up})/2 = ${f((dn - up) / 2)} km/h.`),
  },
  {
    re: /goes .* km upstream in .* hours\. If the speed of the stream/,
    make: ([D, t2, s]) => {
      const up = D / t2
      const dn = up + 2 * s
      return sc(D / dn, `Upstream = ${D}/${t2} = ${f(up)} km/h.`, `Downstream = upstream + 2 × stream = ${f(up)} + ${2 * s} = ${f(dn)} km/h.`, `Time = ${D}/${f(dn)} = ${f(D / dn)} hours.`)
    },
  },
  {
    re: /rows .* km upstream and returns/,
    make: ([b, s, D]) => {
      const up = b - s
      const dn = b + s
      return sc(D / up + D / dn, `Upstream = ${b} − ${s} = ${up} km/h; downstream = ${b} + ${s} = ${dn} km/h.`, `Time = ${D}/${up} + ${D}/${dn} = ${f(D / up)} + ${f(D / dn)} = ${f(D / up + D / dn)} hours.`)
    },
  },
]

const TSD_AVG: Rule[] = [
  {
    re: /returns the same/,
    make: ([, v1, , v2]) => {
      const avg = (2 * v1 * v2) / (v1 + v2)
      return sc(avg, `Same distance both ways: average speed = 2xy/(x + y).`, `= 2 × ${v1} × ${v2}/(${v1} + ${v2}) = ${f(2 * v1 * v2)}/${v1 + v2} = ${f(avg)} km/h.`)
    },
  },
  {
    re: /then another/,
    make: ([d1, v1, d2, v2]) => {
      const t1 = d1 / v1
      const t2 = d2 / v2
      return sc((d1 + d2) / (t1 + t2), `Time = ${d1}/${v1} + ${d2}/${v2} = ${f(t1)} + ${f(t2)} = ${f(t1 + t2)} h.`, `Average speed = total distance ÷ total time = ${d1 + d2}/${f(t1 + t2)} = ${f((d1 + d2) / (t1 + t2))} km/h.`)
    },
  },
]

const TSD_MEET: Rule[] = [
  {
    re: /After how many hours will they meet/,
    make: ([D, va, vb]) => sc(D / (va + vb), `Moving towards each other, speeds add: ${va} + ${vb} = ${va + vb} km/h.`, `Time = ${D} ÷ ${va + vb} = ${f(D / (va + vb))} hours.`),
  },
  {
    re: /At what distance from P will they meet/,
    make: ([D, va, vb]) => {
      const t = D / (va + vb)
      return sc(va * t, `Speeds add: ${va} + ${vb} = ${va + vb} km/h, so they meet after ${D}/${va + vb} = ${f(t)} h.`, `Distance from P = ${va} × ${f(t)} = ${f(va * t)} km.`)
    },
  },
]

const TSD_CHASE: Rule[] = [
  {
    re: /After how many hours of the .* start will it overtake/,
    make: ([v1, gap, v2]) => {
      const lead = v1 * gap
      return sc(lead / (v2 - v1), `Head start = ${v1} × ${gap} = ${lead} km.`, `Relative speed = ${v2} − ${v1} = ${v2 - v1} km/h.`, `Time = ${lead} ÷ ${v2 - v1} = ${f(lead / (v2 - v1))} hours.`)
    },
  },
  {
    re: /At what distance from the station will/,
    make: ([v1, gap, v2]) => {
      const lead = v1 * gap
      const t = lead / (v2 - v1)
      return sc(v2 * t, `Head start = ${v1} × ${gap} = ${lead} km; relative speed = ${v2} − ${v1} = ${v2 - v1} km/h.`, `Catch-up time = ${lead}/${v2 - v1} = ${f(t)} h.`, `Distance = ${v2} × ${f(t)} = ${f(v2 * t)} km.`)
    },
  },
]

const TSD_LATE: Rule[] = [
  {
    re: /reaches his destination .* minutes late/,
    make: ([v1, late, v2, early]) => {
      const tot = late + early
      const k = (v1 * v2) / (v2 - v1)
      return sc((k * tot) / 60, `Total time difference = ${late} + ${early} = ${tot} min = ${tot}/60 h.`, `Distance = (${v1} × ${v2}/(${v2} − ${v1})) × ${tot}/60 = ${f(k)} × ${tot}/60 = ${f((k * tot) / 60)} km.`)
    },
  },
]

const TSD_RATIO: Rule[] = [
  {
    re: /of his usual speed and reaches/,
    make: ([a, b, extra]) => sc((extra * a) / (b - a), `Speed ${a}/${b} of usual means time is ${b}/${a} of usual, so the extra time is (${b} − ${a})/${a} = ${b - a}/${a} of the usual time.`, `Usual time = ${extra} × ${a}/${b - a} = ${f((extra * a) / (b - a))} minutes.`),
  },
]

const TSD_RACE: Rule[] = [
  {
    re: /In a 1 km race/,
    make: (n) => {
      const lead = n[1]
      const gap = n[2]
      const vb = lead / gap
      const tb = 1000 / vb
      return sc(tb - gap, `The loser covers ${lead} m in ${gap} s, so his speed = ${lead}/${gap} = ${f(vb)} m/s.`, `His time for 1000 m = 1000/${f(vb)} = ${f(tb)} s.`, `Winner's time = ${f(tb)} − ${gap} = ${f(tb - gap)} s.`)
    },
  },
]

// ============================================================================================ MIXTURE AND ALLIGATION

const MX_ALLIGATION: Rule[] = [
  {
    re: /In what ratio must/,
    make: ([a, b, c]) => sc(ratio(b - c, c - a), `Alligation cross: cheaper : dearer = (dearer − mean) : (mean − cheaper).`, `= (${b} − ${c}) : (${c} − ${a}) = ${b - c} : ${c - a} = ${ratio(b - c, c - a)}.`),
  },
  {
    re: /How many kg of the cheaper variety/,
    make: ([a, b, qty, c]) => {
      const x = b - c
      const y = c - a
      return sc((qty * x) / (x + y), `Alligation: cheaper : dearer = (${b} − ${c}) : (${c} − ${a}) = ${x} : ${y}.`, `Cheaper = ${qty} × ${ratio(x, y).split(' : ')[0]}/${(x + y) / gcd(x, y)} = ${f((qty * x) / (x + y))} kg.`)
    },
  },
]

const MX_MILKWATER: Rule[] = [
  {
    re: /How many litres of water must be added/,
    make: ([total, a, b, p, q]) => {
      const milk = (total * a) / (a + b)
      const water = total - milk
      const newWater = (milk * q) / p
      return sc(newWater - water, `Milk = ${total} × ${a}/${a + b} = ${f(milk)} L, water = ${f(water)} L.`, `Milk stays ${f(milk)} L, so new water = ${f(milk)} × ${q}/${p} = ${f(newWater)} L.`, `Water to add = ${f(newWater)} − ${f(water)} = ${f(newWater - water)} L.`)
    },
  },
]

const MX_REPLACE: Rule[] = [
  {
    re: /A vessel contains .* litres of pure milk/,
    make: ([x, y], stem) => {
      const times = /once more/.test(stem) ? 2 : 3
      const g = gcd(x, x - y)
      const steps = chain(x, Array(times).fill((x - y) / x))
      const left = steps[times]
      const water = x - left
      const frac = `${(x - y) / g}/${x / g}`
      if (/What is the final ratio/.test(stem)) {
        return sc(ratio(left, water), `Each replacement keeps ${frac} of the milk. Milk: ${steps.map((s) => f(s)).join(' → ')} L.`, `Milk left = ${f(left)} L, water = ${x} − ${f(left)} = ${f(water)} L.`, `Ratio milk : water = ${ratio(left, water)}.`)
      }
      return sc(left, `Each replacement keeps ${frac} of the milk. Milk: ${steps.map((s) => f(s)).join(' → ')} L.`, `Milk finally = ${f(left)} litres.`)
    },
  },
]

const MX_CONC: Rule[] = [
  {
    re: /How many litres of a .* acid solution must be added/,
    make: ([q, x, p, r]) => {
      const y = (x * (r - p)) / (q - r)
      return sc(y, `Alligation: ${p}% solution : ${q}% solution = (${q} − ${r}) : (${r} − ${p}) = ${q - r} : ${r - p}.`, `${x} L of ${p}% needs ${x} × ${r - p}/${q - r} = ${f(y)} L of ${q}%.`)
    },
  },
  {
    re: /What is the percentage of acid in the mixture/,
    make: ([x, p, y, q]) => {
      const c = (x * p + y * q) / (x + y)
      return sc(c, `Weighted average = (${x} × ${p} + ${y} × ${q})/(${x} + ${y}).`, `= ${f(x * p + y * q)}/${x + y} = ${f(c)}%.`)
    },
  },
]

const MX_PROFIT: Rule[] = [
  {
    re: /At what price per kg should he sell/,
    make: ([a, b, m, n, pct]) => {
      const cost = (m * a + n * b) / (m + n)
      return sc((cost * (100 + pct)) / 100, `Cost of mixture = (${m} × ${a} + ${n} × ${b})/${m + n} = ${rs(cost)} per kg.`, `Selling price = ${f(cost)} × (100 + ${pct})/100 = ${rs((cost * (100 + pct)) / 100)} per kg.`)
    },
  },
  {
    re: /what is the profit percentage/,
    make: ([a, b, m, n, sp]) => {
      const cost = (m * a + n * b) / (m + n)
      return sc(((sp - cost) / cost) * 100, `Cost of mixture = (${m} × ${a} + ${n} × ${b})/${m + n} = ${rs(cost)} per kg.`, `Profit % = (${f(sp)} − ${f(cost)})/${f(cost)} × 100 = ${f(((sp - cost) / cost) * 100)}%.`)
    },
  },
]

const MX_VESSELS: Rule[] = [
  {
    re: /Vessel A contains/,
    make: ([v1, a1, b1, v2, a2, b2], stem) => {
      const m1 = (v1 * a1) / (a1 + b1)
      const w1 = v1 - m1
      const m2 = (v2 * a2) / (a2 + b2)
      const w2 = v2 - m2
      const head = [`Vessel A (${v1} L, ${a1} : ${b1}): milk ${f(m1)} L, water ${f(w1)} L.`, `Vessel B (${v2} L, ${a2} : ${b2}): milk ${f(m2)} L, water ${f(w2)} L.`]
      if (/ratio of milk to water in the new mixture/.test(stem)) return sc(ratio(m1 + m2, w1 + w2), ...head, `Total milk : water = ${f(m1 + m2)} : ${f(w1 + w2)} = ${ratio(m1 + m2, w1 + w2)}.`)
      return sc(w1 + w2, ...head, `Total water = ${f(w1)} + ${f(w2)} = ${f(w1 + w2)} litres.`)
    },
  },
]

const MX_REMOVE: Rule[] = [
  {
    re: /litres of the mixture is removed and then/,
    make: ([V, M, out], stem) => {
      const addW = Number(/(\d+) litres of water/.exec(stem.split('removed and then')[1] ?? '')?.[1] ?? 0)
      const addM = Number(/(\d+) litres of milk/.exec(stem.split('removed and then')[1] ?? '')?.[1] ?? 0)
      const milk0 = (V * M) / 100
      const after = (milk0 * (V - out)) / V
      const milk = after + addM
      const vol = V - out + addW + addM
      return sc((milk / vol) * 100, `Milk = ${M}% of ${V} = ${f(milk0)} L.`, `Removing ${out} L leaves ${V - out}/${V} of it: ${f(milk0)} × ${V - out}/${V} = ${f(after)} L of milk.`, `Add: milk = ${f(after)} + ${addM} = ${f(milk)} L; volume = ${V} − ${out}${addW ? ` + ${addW}` : ''}${addM ? ` + ${addM}` : ''} = ${vol} L.`, `Milk % = ${f(milk)}/${vol} × 100 = ${f((milk / vol) * 100)}%.`)
    },
  },
]

const MX_PRICE: Rule[] = [
  {
    re: /What is the cost of the mixture per kg/,
    make: ([a, b, m, n]) => {
      const mean = (m * a + n * b) / (m + n)
      return sc(mean, `Weighted average = (${m} × ${a} + ${n} × ${b})/(${m} + ${n}).`, `= ${f(m * a + n * b)}/${m + n} = ${rs(mean)} per kg.`)
    },
  },
]

const MX_ALLOYS: Rule[] = [
  {
    re: /Two alloys contain copper and zinc/,
    make: ([c1, z1, c2, z2, m, n]) => {
      const cu1 = (m * c1) / (c1 + z1)
      const cu2 = (n * c2) / (c2 + z2)
      const cu = cu1 + cu2
      const zn = m + n - cu
      return sc(ratio(cu, zn), `Copper in the 1st = ${m} × ${c1}/${c1 + z1} = ${f(cu1)} kg; in the 2nd = ${n} × ${c2}/${c2 + z2} = ${f(cu2)} kg.`, `Copper = ${f(cu)} kg, zinc = ${m + n} − ${f(cu)} = ${f(zn)} kg.`, `Ratio copper : zinc = ${ratio(cu, zn)}.`)
    },
  },
]

// ------------------------------------------------------------------------------------------------------------ registry

/** The rules of every generator template that the chapters use, by template name (see arith2.ts). */
const RULES: Record<string, Rule[]> = {
  'si-basic': SI_BASIC,
  'si-twoamounts': SI_TWO,
  'si-doubling': SI_DOUBLING,
  'si-split': SI_SPLIT,
  'ci-basic': CI_BASIC,
  'ci-si-diff': CI_DIFF,
  'ci-halfyearly': CI_HALF,
  'ci-instalments': CI_INSTALMENTS,
  'ci-rate-from-amounts': CI_RATE,
  'ci-si-rate': CI_SI_RATE,
  'tw-together': TW_TOGETHER,
  'tw-leaves': TW_LEAVES,
  'tw-pipes': TW_PIPES,
  'tw-efficiency': TW_EFFICIENCY,
  'tw-wages': TW_WAGES,
  'tw-alternate': TW_ALTERNATE,
  'tw-partial': TW_PARTIAL,
  'tw-mandays': TW_MANDAYS,
  'tw-threepairs': TW_THREE,
  'sd-trainplatform': TSD_PLATFORM,
  'sd-trains': TSD_TRAINS,
  'sd-boat': TSD_BOAT,
  'sd-avgspeed': TSD_AVG,
  'sd-meeting': TSD_MEET,
  'sd-chase': TSD_CHASE,
  'sd-lateearly': TSD_LATE,
  'sd-speedratio': TSD_RATIO,
  'sd-race': TSD_RACE,
  'mx-alligation': MX_ALLIGATION,
  'mx-milkwater': MX_MILKWATER,
  'mx-replacement': MX_REPLACE,
  'mx-concentration': MX_CONC,
  'mx-profitmix': MX_PROFIT,
  'mx-twovessels': MX_VESSELS,
  'mx-removeadd': MX_REMOVE,
  'mx-weightedprice': MX_PRICE,
  'mx-alloys': MX_ALLOYS,
}

/** The 20-second method for a question made by the named template, or null when no rule recognises its wording. */
export function shortcutFor(template: string, stem: string): Shortcut | null {
  const rule = RULES[template]?.find((r) => r.re.test(stem))
  return rule ? rule.make(numbersIn(stem), stem) : null
}


export { f as fmt, rs, ratio }
