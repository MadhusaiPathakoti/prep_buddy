// Percentage and Profit & Loss: the two chapters, the 20-second method for every wording the mock generators in
// src/lib/mocks/quant/arith1.ts can produce (PERCENTAGE_TPLS, PROFIT_TPLS), and a few extra templates of our own (pct2-, pl2-) for
// the standard bank-exam subtopics those generators leave out (plain "x% of N", "what percent", discount rate, markup from profit …).
import type { ChapterGroup } from '../chapters'
import type { Rng } from '../../mocks/rng'
import type { QuestionDraft } from '../../mocks/types'
import { ensure, need, nq, rstep } from '../../mocks/quant/util'
import { f, gcd, rs, sc, type Rule, type Shortcut } from '../shortcutKit'

// ------------------------------------------------------------------------------------------------------------------ helpers
const r6 = (x: number) => Math.round(x * 1e6) / 1e6
const asF = (n: number, d = 1): [number, number] => {
  const N = Math.round(n * 100)
  const D = Math.round(d * 100)
  const g = gcd(N, D) || 1
  return [N / g, D / g]
}
/** 125/100 → "5/4", 80/100 → "4/5", 3 → "3". */
const fstr = (n: number, d = 1): string => {
  const [a, b] = asF(n, d)
  return b === 1 ? `${a}` : `${a}/${b}`
}
/** " (= 1/8)" for the percentages with a friendly fraction, else "". */
const eqf = (p: number): string => {
  const [u, v] = asF(p, 100)
  return v <= 20 && u < v ? ` (= ${u}/${v})` : ''
}
/** f() with a true minus sign. */
const sg = (x: number) => f(x).replace('-', '−')
const mag = (x: number) => Math.abs(r6(x))

/** Apply a list of signed percentage changes one after the other, as "+20% = ×6/5: 500 → 600". */
function steps(start: number, changes: number[]): { lines: string[]; end: number } {
  let cur = start
  const lines: string[] = []
  for (const c of changes) {
    const next = r6((cur * (100 + c)) / 100)
    lines.push(`${c > 0 ? '+' : '−'}${f(Math.abs(c))}% = ×${fstr(100 + c, 100)}: ${f(cur)} → ${f(next)}.`)
    cur = next
  }
  return { lines, end: cur }
}

const FALL_WORDS = /loss/
const word = (stem: string) => (FALL_WORDS.test(stem) ? 'loss' : 'profit')

// =============================================================================================================== PERCENTAGE

const PCT_CHAIN: Rule[] = [
  {
    re: /^A number is first increased by .*% and then decreased by .*%\. If the original number is/,
    make: ([x, y, N]) => {
      const s = steps(N, [x, -y])
      return sc(s.end, ...s.lines, `Result = ${f(s.end)}.`)
    },
  },
  {
    re: /^The price of an article is first increased by .*% and then decreased by .*%\. What is the net percentage/,
    make: ([x, y]) => {
      const cross = (x * y) / 100
      const net = x - y - cross
      return sc(mag(net), `Net = x − y − xy/100 for a rise of x then a fall of y: ${f(x)} − ${f(y)} − (${f(x)} × ${f(y)})/100.`, `${f(x)} × ${f(y)}/100 = ${f(cross)}, so net = ${sg(x - y)} − ${f(cross)} = ${sg(net)}%.`, `Answer: a ${net >= 0 ? 'rise' : 'fall'} of ${f(mag(net))}%.`)
    },
  },
  {
    re: /^A number is increased by .*% and the result is then decreased by .*%\. If the final number is/,
    make: ([x, y, fin]) => {
      const before = r6((fin * 100) / (100 - y))
      const orig = r6((before * 100) / (100 + x))
      return sc(orig, `Work backwards. The last step was −${f(y)}% = ×${fstr(100 - y, 100)}, so undo it: ${f(fin)} ÷ ${fstr(100 - y, 100)} = ${f(before)}.`, `The first step was +${f(x)}% = ×${fstr(100 + x, 100)}, so undo it: ${f(before)} ÷ ${fstr(100 + x, 100)} = ${f(orig)}.`, `Original number = ${f(orig)}.`)
    },
  },
]

const PCT_ELECTION: Rule[] = [
  {
    re: /^In an election between two candidates, the winner got .*% of the total votes and won by .* votes\. What was the total/,
    make: ([p, W]) => {
      const m = 2 * p - 100
      const T = r6((W * 100) / m)
      return sc(T, `Winner ${f(p)}%, loser ${f(100 - p)}%: the margin is ${f(p)} − ${f(100 - p)} = ${f(m)}% of the votes.`, `${f(m)}% of the total = ${f(W)}, so 1% = ${f(W / m)}.`, `Total = 100 × ${f(W / m)} = ${f(T)} votes.`)
    },
  },
  {
    re: /^In an election between \S+ and \S+, \S+ secured .*% of the total votes and won by .* votes\. How many votes did/,
    make: ([p, W]) => {
      const m = 2 * p - 100
      const lose = r6((W * (100 - p)) / m)
      return sc(lose, `Winner ${f(p)}%, loser ${f(100 - p)}%: margin = ${f(p)} − ${f(100 - p)} = ${f(m)}% of the votes = ${f(W)}.`, `So 1% = ${f(W)}/${f(m)} = ${f(W / m)} votes.`, `Loser's ${f(100 - p)}% = ${f(100 - p)} × ${f(W / m)} = ${f(lose)} votes.`)
    },
  },
  {
    re: /^In an election between two candidates, .*% of the votes polled were invalid\. The winning candidate got .*% of the valid votes and won by .* votes\. What was the total number of votes polled/,
    make: ([inv, p, W]) => {
      const m = 2 * p - 100
      const V = r6((W * 100) / m)
      const T = r6((V * 100) / (100 - inv))
      return sc(T, `Margin = ${f(p)} − ${f(100 - p)} = ${f(m)}% of the VALID votes = ${f(W)}, so valid votes = ${f(W)} × 100/${f(m)} = ${f(V)}.`, `Valid votes are ${f(100 - inv)}% of the votes polled, so 1% = ${f(V / (100 - inv))}.`, `Votes polled = 100 × ${f(V / (100 - inv))} = ${f(T)}.`)
    },
  },
  {
    re: /^In an election between two candidates, .*% of the votes polled were invalid\. The winner got .*% of the valid votes and won by .* votes\. How many votes did the loser get/,
    make: ([, p, W]) => {
      const m = 2 * p - 100
      const lose = r6((W * (100 - p)) / m)
      return sc(lose, `Invalid votes do not matter here: the margin ${f(p)} − ${f(100 - p)} = ${f(m)}% of the valid votes = ${f(W)}.`, `1% of valid votes = ${f(W)}/${f(m)} = ${f(W / m)}.`, `Loser's ${f(100 - p)}% = ${f(100 - p)} × ${f(W / m)} = ${f(lose)} votes.`)
    },
  },
]

const PCT_POPULATION: Rule[] = [
  {
    re: /increases by .*% every year\. If its present population is/,
    make: ([r, P0]) => {
      const s = steps(P0, [r, r])
      return sc(s.end, `Two years of +${f(r)}%: multiply by ${fstr(100 + r, 100)} twice.`, ...s.lines, `Population = ${f(s.end)}.`)
    },
  },
  {
    re: /increases by .*% every year\. Its population two years ago was/,
    make: ([r, P0]) => {
      const s = steps(P0, [r, r])
      return sc(s.end, `Two years of growth from the old figure: multiply by ${fstr(100 + r, 100)} twice.`, ...s.lines, `Present population = ${f(s.end)}.`)
    },
  },
  {
    re: /increased by .*% in the first year and again by .*% in the second year\. In the third year it decreased by/,
    make: ([P0, r, r2, dec]) => {
      const s = steps(P0, [r, r2, -dec])
      return sc(s.end, ...s.lines, `Population at the end of year 3 = ${f(s.end)}.`)
    },
  },
]

const PCT_MARKS: Rule[] = [
  {
    re: /What are the maximum marks of the examination\?$/,
    make: ([x, fl, y, g]) => {
      const M = r6(((fl + g) * 100) / (y - x))
      return sc(M, `Same exam, two scores: the gap ${f(y)}% − ${f(x)}% = ${f(y - x)}% of the maximum is ${f(fl)} + ${f(g)} = ${f(fl + g)} marks.`, `1% = ${f(fl + g)}/${f(y - x)} = ${f((fl + g) / (y - x))} marks.`, `Maximum = 100 × ${f((fl + g) / (y - x))} = ${f(M)}.`)
    },
  },
  {
    re: /What are the pass marks\?$/,
    make: ([x, fl, y, g]) => {
      const one = (fl + g) / (y - x)
      const M = r6(one * 100)
      const pass = r6((M * x) / 100 + fl)
      return sc(pass, `The gap ${f(y)}% − ${f(x)}% = ${f(y - x)}% of the maximum = ${f(fl)} + ${f(g)} = ${f(fl + g)}, so 1% = ${f(one)} marks.`, `First student: ${f(x)}% = ${f(x * one)} marks, and still ${f(fl)} short of the pass mark.`, `Pass marks = ${f(x * one)} + ${f(fl)} = ${f(pass)}.`)
    },
  },
  {
    re: /What is the pass percentage\?$/,
    make: ([x, fl, y, g]) => {
      const one = (fl + g) / (y - x)
      const M = r6(one * 100)
      const pass = r6(one * x + fl)
      const p = r6((pass * 100) / M)
      return sc(p, `The gap ${f(y)}% − ${f(x)}% = ${f(y - x)}% of the maximum = ${f(fl + g)} marks, so 1% = ${f(one)} marks and the maximum is ${f(M)}.`, `Pass marks = ${f(x * one)} + ${f(fl)} = ${f(pass)}.`, `Pass % = ${f(pass)}/${f(M)} × 100 = ${f(p)}%.`)
    },
  },
]

const PCT_SALARY: Rule[] = [
  {
    re: /on rent and .*% of the remaining on food\. If he is left with/,
    make: ([a, b, X]) => {
      const left = r6(((100 - a) * (100 - b)) / 100)
      const S = r6((X * 100) / left)
      return sc(S, `Rent leaves ${f(100 - a)}% (${fstr(100 - a, 100)}); food takes ${f(b)}% of that, leaving ${f(100 - b)}% of it.`, `Left = ${f(100 - a)}% × ${f(100 - b)}% = ${f(left)}% of the salary = ${f(X)}.`, `1% = ${f(X / left)}, so salary = 100 × ${f(X / left)} = ${rs(S)}.`)
    },
  },
  {
    re: /on rent, .*% of the remaining on food and .*% of the remaining on travel\. If he is left with/,
    make: ([a, b, c, X]) => {
      const left = r6(((100 - a) * (100 - b) * (100 - c)) / 10000)
      const S = r6((X * 100) / left)
      return sc(S, `Each time he keeps a fraction: ${fstr(100 - a, 100)}, then ${fstr(100 - b, 100)}, then ${fstr(100 - c, 100)} of what is left.`, `Left = ${f(100 - a)}% × ${f(100 - b)}% × ${f(100 - c)}% = ${f(left)}% of the salary = ${f(X)}.`, `Salary = ${f(X)} ÷ ${f(left)} × 100 = ${rs(S)}.`)
    },
  },
  {
    re: /how much does he spend on food\?$/,
    make: ([a, b, , W]) => {
      const afterRent = r6((W * (100 - a)) / 100)
      const food = r6((afterRent * b) / 100)
      return sc(food, `After rent he has ${f(100 - a)}% (${fstr(100 - a, 100)}) of ${f(W)} = ${f(afterRent)}.`, `Food is ${f(b)}%${eqf(b)} of that remaining ${f(afterRent)}, not of the salary: ${f(afterRent)} × ${f(b)}/100 = ${rs(food)}.`)
    },
  },
]

/** price ↑ x% → consumption must drop by u/(u+v); price ↓ y% → consumption can rise by u/(v−u), where x% or y% = u/v. */
const PCT_CONSUMPTION: Rule[] = [
  {
    re: /^If the price of .* increases by .*%, by what percent must a family reduce/,
    make: ([x]) => {
      const [u, v] = asF(x, 100)
      const ans = r6((100 * u) / (u + v))
      return sc(ans, `${f(x)}% = ${u}/${v}: the price goes from ${v} to ${u + v} (a rise of ${u} on ${v}).`, `Expenditure fixed, so consumption goes from ${u + v} down to ${v} parts: a cut of ${u} out of ${u + v}.`, `Reduction = ${u}/${u + v} × 100 = ${f(ans)}%.`)
    },
  },
  {
    re: /^The price of .* falls by .*%\. By what percent should a person increase/,
    make: ([y]) => {
      const [u, v] = asF(y, 100)
      const ans = r6((100 * u) / (v - u))
      return sc(ans, `${f(y)}% = ${u}/${v}: the price falls from ${v} to ${v - u}.`, `Expenditure fixed, so consumption must go from ${v - u} up to ${v} parts: a rise of ${u} on ${v - u}.`, `Increase = ${u}/${v - u} × 100 = ${f(ans)}%.`)
    },
  },
]

const PCT_MORELESS: Rule[] = [
  {
    re: /% more than .*\. By what percent is .* less than/,
    make: ([a]) => {
      const [u, v] = asF(a, 100)
      const ans = r6((100 * u) / (u + v))
      return sc(ans, `${f(a)}% more = ${u}/${v} more: if the second is ${v} parts, the first is ${u + v} parts.`, `The second is less by ${u} out of the first's ${u + v}: a fall is always on the BIGGER one.`, `Less % = ${u}/${u + v} × 100 = ${f(ans)}%.`)
    },
  },
  {
    re: /% less than .*\. By what percent is .* more than/,
    make: ([b]) => {
      const [u, v] = asF(b, 100)
      const ans = r6((100 * u) / (v - u))
      return sc(ans, `${f(b)}% less = ${u}/${v} less: if the second is ${v} parts, the first is ${v - u} parts.`, `The second is more by ${u} on the first's ${v - u}: a rise is always on the SMALLER one.`, `More % = ${u}/${v - u} × 100 = ${f(ans)}%.`)
    },
  },
]

const PCT_UNKNOWN: Rule[] = [
  {
    re: /of a number is .* more than .*% of the same number\. What is the number\?$/,
    make: ([x, y, z]) => {
      const N = r6((y * 100) / (x - z))
      return sc(N, `Take the percentages together: ${f(x)}% − ${f(z)}% = ${f(x - z)}% of the number is ${f(y)}.`, `1% = ${f(y)}/${f(x - z)} = ${f(y / (x - z))}.`, `Number = 100 × ${f(y / (x - z))} = ${f(N)}.`)
    },
  },
  {
    re: /of a number is .* more than .*% of the same number\. What is .*% of the number\?$/,
    make: ([x, y, z, w]) => {
      const one = y / (x - z)
      const ans = r6(one * w)
      return sc(ans, `${f(x)}% − ${f(z)}% = ${f(x - z)}% of the number is ${f(y)}, so 1% = ${f(y)}/${f(x - z)} = ${f(one)}.`, `The number is 100 × ${f(one)} = ${f(one * 100)}.`, `${f(w)}% of it = ${f(w)} × ${f(one)} = ${f(ans)}.`)
    },
  },
]

const PCT_AREA: Rule[] = [
  {
    re: /^If the side of a square is increased by .*%, by what percent does its area increase/,
    make: ([x]) => {
      const ans = r6(2 * x + (x * x) / 100)
      return sc(ans, `Area = side × side, so the rise is applied twice: x + x + x·x/100 = ${f(x)} + ${f(x)} + (${f(x)} × ${f(x)})/100.`, `(${f(x)} × ${f(x)})/100 = ${f(r6((x * x) / 100))}.`, `Area increase = ${f(2 * x)} + ${f(r6((x * x) / 100))} = ${f(ans)}%.`)
    },
  },
  {
    re: /^The length of a rectangle is increased by .*% and its breadth is decreased by .*%\. What is the percentage/,
    make: ([x, y]) => {
      const cross = (x * y) / 100
      const net = x - y - cross
      return sc(mag(net), `Area = length × breadth: net = x − y − xy/100 = ${f(x)} − ${f(y)} − (${f(x)} × ${f(y)})/100.`, `${f(x)} × ${f(y)}/100 = ${f(cross)}, so net = ${sg(x - y)} − ${f(cross)} = ${sg(net)}%.`, `Answer: a ${net >= 0 ? 'rise' : 'fall'} of ${f(mag(net))}% in the area.`)
    },
  },
  {
    re: /^The length and breadth of a rectangle are .* m and .* m respectively\. If the length is increased by/,
    make: ([L, B, x, y]) => {
      const nl = r6((L * (100 + x)) / 100)
      const nb = r6((B * (100 - y)) / 100)
      const area = r6(nl * nb)
      return sc(area, `New length = ${f(L)} × ${fstr(100 + x, 100)} = ${f(nl)} m.`, `New breadth = ${f(B)} × ${fstr(100 - y, 100)} = ${f(nb)} m.`, `New area = ${f(nl)} × ${f(nb)} = ${f(area)} m².`)
    },
  },
]

const PCT_MIXED: Rule[] = [
  {
    re: /^In a school, .*% of the students are girls\. If .*% of the boys and .*% of the girls passed an examination, and the total number of students is/,
    make: ([g, bp, gp, N]) => {
      const bo = (100 - g) * bp
      const gi = g * gp
      const pct = (bo + gi) / 100
      const passed = r6((N * pct) / 100)
      return sc(passed, `Take 100 students: ${f(g)} girls and ${f(100 - g)} boys.`, `Passed: ${f(100 - g)} × ${f(bp)}% = ${f(bo / 100)} boys and ${f(g)} × ${f(gp)}% = ${f(gi / 100)} girls, so ${f(pct)} in every 100.`, `Passed = ${f(pct)}% of ${f(N)} = ${f(passed)}.`)
    },
  },
  {
    re: /^In a school, .*% of the students are girls\. If .*% of the boys and .*% of the girls passed an examination, what percent/,
    make: ([g, bp, gp]) => {
      const bo = (100 - g) * bp
      const gi = g * gp
      const pct = r6((bo + gi) / 100)
      return sc(pct, `Take 100 students: ${f(g)} girls and ${f(100 - g)} boys.`, `Boys passed: ${f(100 - g)} × ${f(bp)}% = ${f(bo / 100)}. Girls passed: ${f(g)} × ${f(gp)}% = ${f(gi / 100)}.`, `Out of 100, ${f(bo / 100)} + ${f(gi / 100)} = ${f(pct)} passed, so ${f(pct)}%.`)
    },
  },
]

// ============================================================================================================ PROFIT AND LOSS

const PL_SIMPLE: Rule[] = [
  {
    re: /^A shopkeeper bought .* and sold it at a .*% (profit|loss)\. At what price did he sell it\?$/,
    make: ([C, p], stem) => {
      const loss = word(stem) === 'loss'
      const amt = r6((C * p) / 100)
      const sp = r6(loss ? C - amt : C + amt)
      return sc(sp, `${f(p)}%${eqf(p)} of ${rs(C)} = ${rs(amt)}.`, `${loss ? 'Loss' : 'Profit'}: SP = ${rs(C)} ${loss ? '−' : '+'} ${rs(amt)} = ${rs(sp)}.`)
    },
  },
  {
    re: /^.* is sold for .* at a .*% (profit|loss)\. What is its cost price\?$/,
    make: ([S, p], stem) => {
      const loss = word(stem) === 'loss'
      const pr = loss ? 100 - p : 100 + p
      const C = r6((S * 100) / pr)
      return sc(C, `A ${f(p)}% ${loss ? 'loss' : 'profit'} means SP = ${f(pr)}% of CP = ${fstr(pr, 100)} of CP.`, `CP = SP ÷ ${fstr(pr, 100)} = ${f(S)} × ${fstr(100, pr)} = ${rs(C)}.`)
    },
  },
  {
    re: /^A trader buys .* and sells it for .*\. What is his (profit|loss) percentage\?$/,
    make: ([C, S]) => {
      const d = Math.abs(S - C)
      const pct = r6((d * 100) / C)
      return sc(pct, `${S > C ? 'Profit' : 'Loss'} = ${f(Math.max(S, C))} − ${f(Math.min(S, C))} = ${f(d)}.`, `${S > C ? 'Profit' : 'Loss'} is always on the cost: ${f(d)}/${f(C)} = ${fstr(d, C)}.`, `${fstr(d, C)} × 100 = ${f(pct)}%.`)
    },
  },
]

const PL_MARKED: Rule[] = [
  {
    re: /^A shopkeeper marks an article .*% above its cost price and allows a discount of .*%\. What is his (profit|loss) percentage\?$/,
    make: ([m, d]) => {
      const cross = (m * d) / 100
      const net = m - d - cross
      return sc(mag(net), `Mark-up ${f(m)}% then discount ${f(d)}%: net = m − d − md/100 = ${f(m)} − ${f(d)} − (${f(m)} × ${f(d)})/100.`, `${f(m)} × ${f(d)}/100 = ${f(cross)}, so net = ${sg(m - d)} − ${f(cross)} = ${sg(net)}%.`, `${net >= 0 ? 'Profit' : 'Loss'} = ${f(mag(net))}%.`)
    },
  },
  {
    re: /^The marked price of an article is .* It is sold at a discount of .*%\. What is the selling price\?$/,
    make: ([M, d]) => {
      const cut = r6((M * d) / 100)
      const sp = r6(M - cut)
      return sc(sp, `${f(d)}%${eqf(d)} of ${rs(M)} = ${rs(cut)}.`, `SP = ${rs(M)} − ${rs(cut)} = ${rs(sp)}.`)
    },
  },
  {
    re: /^A trader marks his goods at .* and gives a discount of .*%\. If the cost price is .*, what is the (profit|loss) \(in ₹\)\?$/,
    make: ([M, d, C]) => {
      const sp = r6(M - (M * d) / 100)
      const pr = r6(Math.abs(sp - C))
      return sc(pr, `Discount = ${f(d)}%${eqf(d)} of ${rs(M)} = ${rs(r6((M * d) / 100))}, so SP = ${rs(sp)}.`, `${sp > C ? 'Profit' : 'Loss'} = SP vs cost: |${f(sp)} − ${f(C)}| = ${rs(pr)}.`)
    },
  },
]

const PL_MARKEDFIND: Rule[] = [
  {
    re: /^A shopkeeper wants to earn a profit of .*% after allowing a discount of .*% on the marked price\./,
    make: ([p, d, C]) => {
      const sp = r6((C * (100 + p)) / 100)
      const mp = r6((sp * 100) / (100 - d))
      return sc(mp, `Selling price for ${f(p)}% profit = ${f(C)} × ${fstr(100 + p, 100)} = ${f(sp)}.`, `That SP is ${f(100 - d)}% (${fstr(100 - d, 100)}) of the marked price, so MP = ${f(sp)} × ${fstr(100, 100 - d)} = ${rs(mp)}.`)
    },
  },
]

const PL_SUCCDISC: Rule[] = [
  {
    re: /^Two shops offer successive discounts: a single discount equivalent to successive discounts of/,
    make: (ds) => {
      const s = steps(100, ds.map((x) => -x))
      const single = r6(100 - s.end)
      const tip = ds.length === 2 ? [`Check: a + b − ab/100 = ${f(ds[0])} + ${f(ds[1])} − ${f((ds[0] * ds[1]) / 100)} = ${f(single)}.`] : []
      return sc(single, `Start with 100 and take off each discount in turn:`, ...s.lines, `Single discount = 100 − ${f(s.end)} = ${f(single)}%.`, ...tip)
    },
  },
  {
    re: /^The marked price of a television is .* A customer gets successive discounts of/,
    make: ([M, ...ds]) => {
      const s = steps(M, ds.map((x) => -x))
      return sc(s.end, ...s.lines, `Price paid = ${rs(s.end)}.`)
    },
  },
]

const PL_SAMESP: Rule[] = [
  {
    re: /^A shopkeeper sells two articles at .* each\. On one he gains .*% and on the other he loses .*%\. What is his overall loss percentage/,
    make: ([, x]) => {
      const L = r6((x * x) / 100)
      return sc(L, `Same SP, one gain x% and one loss x%: there is ALWAYS a loss of x²/100 %.`, `Loss % = ${f(x)} × ${f(x)}/100 = ${f(L)}%.`)
    },
  },
  {
    re: /^A dealer sells two articles for .* each\. He makes a profit of .*% on one and a loss of .*% on the other\. What is his overall loss \(in ₹\)/,
    make: ([S, x]) => {
      const c1 = (S * 100) / (100 + x)
      const c2 = (S * 100) / (100 - x)
      const lossPct = (x * x) / 100
      const loss = r6(((c1 + c2) * lossPct) / 100)
      return sc(loss, `CP of the one sold at a ${f(x)}% gain = ${f(S)} × ${fstr(100, 100 + x)} = ${f(c1)}; CP of the other = ${f(S)} × ${fstr(100, 100 - x)} = ${f(c2)}.`, `Total CP = ${f(r6(c1 + c2))}; the overall loss is x²/100 = ${f(lossPct)}% of it.`, `Loss = ${f(lossPct)}% of ${f(r6(c1 + c2))} = ${rs(loss)}.`)
    },
  },
]

const PL_ARTICLES: Rule[] = [
  {
    re: /^If the cost price of \d+ .* is equal to the selling price of \d+ .*, what is the profit percentage\?$/,
    make: ([m, n]) => {
      const pct = r6(((m - n) * 100) / n)
      return sc(pct, `CP of ${f(m)} = SP of ${f(n)}. Say that amount is ${f(m)}: then CP of 1 = 1 and SP of ${f(n)} = ${f(m)}.`, `The ${f(n)} articles cost ${f(n)} and fetch ${f(m)}: gain ${f(m - n)} on ${f(n)}.`, `Profit % = ${f(m - n)}/${f(n)} × 100 = ${f(pct)}%.`)
    },
  },
  {
    re: /^If the selling price of \d+ .* is equal to the cost price of \d+ .*, what is the loss percentage\?$/,
    make: ([m, n]) => {
      const pct = r6(((m - n) * 100) / m)
      return sc(pct, `SP of ${f(m)} = CP of ${f(n)}. Say that amount is ${f(n)}: then CP of 1 = 1, CP of ${f(m)} = ${f(m)}.`, `The ${f(m)} articles cost ${f(m)} but fetch only ${f(n)}: loss ${f(m - n)} on ${f(m)}.`, `Loss % = ${f(m - n)}/${f(m)} × 100 = ${f(pct)}%.`)
    },
  },
]

const PL_CHAIN: Rule[] = [
  {
    re: /^.* sells an article to .* at a profit of .*% and .* sells it to .* at a profit of .*%\. If .* pays/,
    make: ([p1, p2, c]) => {
      const mid = r6((c * 100) / (100 + p2))
      const C = r6((mid * 100) / (100 + p1))
      return sc(C, `Work backwards: the last buyer's price is CP × ${fstr(100 + p1, 100)} × ${fstr(100 + p2, 100)}.`, `Undo +${f(p2)}%: ${f(c)} ÷ ${fstr(100 + p2, 100)} = ${f(mid)}.`, `Undo +${f(p1)}%: ${f(mid)} ÷ ${fstr(100 + p1, 100)} = ${rs(C)}.`)
    },
  },
  {
    re: /^.* sold an article to .* at \d+% profit and .* sold it to .* at .*% profit\. If .* bought it for/,
    make: ([p1, p2, C]) => {
      const s = steps(C, [p1, p2])
      return sc(s.end, ...s.lines, `The last buyer paid ${rs(s.end)}.`)
    },
  },
]

const PL_DIFFGAIN: Rule[] = [
  {
    re: /is sold at a loss of .*%\. Had it been sold for .* more, there would have been a gain of/,
    make: ([x, D, y]) => {
      const C = r6((D * 100) / (x + y))
      return sc(C, `From a ${f(x)}% loss to a ${f(y)}% gain the SP moves by ${f(x)} + ${f(y)} = ${f(x + y)}% of the cost.`, `${f(x + y)}% of CP = ${f(D)}, so 1% = ${f(D / (x + y))}.`, `CP = 100 × ${f(D / (x + y))} = ${rs(C)}.`)
    },
  },
]

const PL_TWOARTICLES: Rule[] = [
  {
    re: /^A shopkeeper buys two articles for .* and .*\. He sells the first at .*% profit and the second at .*% loss/,
    make: ([c1, c2, p, q]) => {
      const gain = r6((c1 * p) / 100)
      const lose = r6((c2 * q) / 100)
      const net = r6(gain - lose)
      return sc(`${net > 0 ? 'Profit' : 'Loss'} of ₹${Math.abs(net)}`, `Do not find the selling prices: just the gain and the loss on each.`, `Gain on first = ${f(p)}% of ${f(c1)} = ${rs(gain)}. Loss on second = ${f(q)}% of ${f(c2)} = ${rs(lose)}.`, `Net = ${f(gain)} − ${f(lose)} = ${sg(net)}: ${net > 0 ? 'profit' : 'loss'} of ${rs(Math.abs(net))}.`)
    },
  },
]

const PL_FALSEWEIGHT: Rule[] = [
  {
    re: /but uses a weight of .* g in place of 1 kg\. What is his profit percentage\?$/,
    make: ([w]) => {
      const gain = 1000 - w
      const pct = r6((gain * 100) / w)
      return sc(pct, `He gives ${f(w)} g but charges for 1000 g, so he keeps ${f(gain)} g free.`, `Profit % = (error) / (true weight given) × 100 = ${f(gain)}/${f(w)} × 100.`, `${f(gain)}/${f(w)} = ${fstr(gain, w)}, so profit = ${f(pct)}%.`)
    },
  },
  {
    re: /uses a weight of .* g in place of 1 kg for selling .* and also marks up the price by/,
    make: ([w, , extra]) => {
      const factor = (1000 / w) * ((100 + extra) / 100)
      const pct = r6((factor - 1) * 100)
      return sc(pct, `The short weight alone: he charges for 1000 g but gives ${f(w)} g, a factor of 1000/${f(w)} = ${fstr(1000, w)}.`, `The mark-up of ${f(extra)}% is a further factor of ${fstr(100 + extra, 100)}.`, `Total factor = ${fstr(1000, w)} × ${fstr(100 + extra, 100)} = ${f(r6(factor))}, so profit = (${f(r6(factor))} − 1) × 100 = ${f(pct)}%.`)
    },
  },
]

const PL_RATIO: Rule[] = [
  {
    re: /^The ratio of the cost price to the selling price of an article is .* : .*\. What is the (profit|loss) percentage\?$/,
    make: ([a, b]) => {
      const d = Math.abs(b - a)
      const pct = r6((d * 100) / a)
      return sc(pct, `Take CP = ${f(a)} parts and SP = ${f(b)} parts: the ${b > a ? 'profit' : 'loss'} is ${f(d)} parts.`, `Always divide by the cost: ${f(d)}/${f(a)} × 100 = ${f(pct)}%.`)
    },
  },
  {
    re: /^The cost price and the selling price of an article are in the ratio .* : .*\. If the (profit|loss) on the article is/,
    make: ([a, b, D]) => {
      const d = Math.abs(b - a)
      const C = r6((D * a) / d)
      return sc(C, `${f(a)} : ${f(b)} differ by ${f(d)} parts, and that difference is the ${b > a ? 'profit' : 'loss'} = ${f(D)}.`, `1 part = ${f(D)}/${f(d)} = ${f(D / d)}.`, `CP = ${f(a)} parts = ${f(a)} × ${f(D / d)} = ${rs(C)}.`)
    },
  },
]

// ================================================================================================================ OWN TEMPLATES

type Drafted = QuestionDraft & { shortcut: Shortcut }
const withShortcut = (q: QuestionDraft, s: Shortcut): Drafted => ({ ...q, shortcut: s })
const ITEMS = ['bag', 'watch', 'jacket', 'fan', 'camera', 'table', 'cycle', 'shirt']
const EASY_PCTS = [5, 12.5, 15, 20, 25, 35, 37.5, 45, 60, 62.5, 75, 80, 87.5]

/** Plain percentage work: x% of N, what percent, percentage rise or fall, number from a part. */
function pct2Basic(rng: Rng): Drafted {
  const form = rng.int(0, 3)
  const x = rng.pick(EASY_PCTS)
  const [u, v] = asF(x, 100)
  if (form === 0) {
    const N = rstep(rng, 80, 2400, 40)
    const ans = (N * x) / 100
    const q = nq(rng, 'percentage', rng.chance(0.5) ? `What is ${f(x)}% of ${N}?` : `Find ${f(x)}% of ${N}.`, ans, [(N * x) / 10, N - ans, (N * x) / 1000 + N / 10, ans + N / 20], `${f(x)}% of ${N} = ${N} × ${f(x)}/100 = ${f(ans)}.`)
    const part = N / v
    const val = r6(part * u)
    ensure(Math.abs(val - ans) < 1e-6, 'pct2-basic of: fraction method mismatch')
    return withShortcut(q, sc(val, `${f(x)}% = ${u}/${v}.`, `${f(N)} ÷ ${v} = ${f(part)}.`, `${u} × ${f(part)} = ${f(val)}.`))
  }
  if (form === 1) {
    const B = rstep(rng, 80, 2000, 40)
    const A = (B * x) / 100
    need(Number.isInteger(A), 'part not whole')
    const q = nq(rng, 'percentage', rng.chance(0.5) ? `${A} is what percent of ${B}?` : `What percent of ${B} is ${A}?`, x, [(A * 100) / (B + A), 100 - x, (B * 100) / A / 10, x + 5], `Percent = ${A}/${B} × 100 = ${f(x)}%.`, { post: '%' })
    const [a, b] = asF(A, B)
    const val = r6((a / b) * 100)
    ensure(Math.abs(val - x) < 1e-6, 'pct2-basic what-percent: mismatch')
    return withShortcut(q, sc(val, `Ratio = ${f(A)}/${f(B)} = ${a}/${b}.`, `${a}/${b} × 100 = ${f(val)}%.`))
  }
  if (form === 2) {
    const a = rstep(rng, 80, 2000, 40)
    const rose = rng.chance(0.5)
    const b = (a * (rose ? 100 + x : 100 - x)) / 100
    need(Number.isInteger(b) && b > 0, 'not whole')
    const item = rng.pick(ITEMS)
    const q = nq(rng, 'percentage', `The price of a ${item} ${rose ? 'rose' : 'fell'} from ₹${a} to ₹${b}. What is the percentage ${rose ? 'increase' : 'decrease'}?`, x, [(Math.abs(b - a) * 100) / b, 100 - x, x / 2, x + 5], `Change = ${Math.abs(b - a)}; percentage = ${Math.abs(b - a)}/${a} × 100 = ${f(x)}%.`, { post: '%' })
    const d = Math.abs(b - a)
    const [dn, dd] = asF(d, a)
    const val = r6((dn / dd) * 100)
    ensure(Math.abs(val - x) < 1e-6, 'pct2-basic change: mismatch')
    return withShortcut(q, sc(val, `Change = |${f(b)} − ${f(a)}| = ${f(d)}.`, `Always divide by the ORIGINAL price: ${f(d)}/${f(a)} = ${dn}/${dd}.`, `${dn}/${dd} × 100 = ${f(val)}% ${rose ? 'increase' : 'decrease'}.`))
  }
  const N = rstep(rng, 80, 2000, 40)
  const part = (N * x) / 100
  const q = nq(rng, 'percentage', `If ${f(x)}% of a number is ${part}, what is the number?`, N, [(part * x) / 100, part * 10, part + x, (part * (100 - x)) / 100], `Number = ${part} × 100/${f(x)} = ${f(N)}.`)
  const one = part * (v / u)
  const val = r6(one)
  ensure(Math.abs(val - N) < 1e-6, 'pct2-basic number: mismatch')
  return withShortcut(q, sc(val, `${f(x)}% = ${u}/${v}, so ${u}/${v} of the number = ${f(part)}.`, `Number = ${f(part)} × ${v}/${u} = ${f(val)}.`))
}

/** Rate of discount from marked price and selling price; marked price from selling price and discount. */
function pl2Discount(rng: Rng): Drafted {
  const d = rng.pick([10, 12.5, 15, 20, 25, 30, 35, 40])
  const M = rstep(rng, 200, 5000, 40)
  const S = (M * (100 - d)) / 100
  need(Number.isInteger(S), 'SP not whole')
  const item = rng.pick(ITEMS)
  if (rng.chance(0.5)) {
    const q = nq(rng, 'profit-loss', `A ${item} marked at ₹${M} is sold for ₹${S}. What is the rate of discount?`, d, [(S * 100) / M, d + 5, (100 * (M - S)) / S, d / 2], `Discount = ${M} − ${S} = ${M - S}; rate = ${M - S}/${M} × 100 = ${f(d)}%.`, { post: '%' })
    const cut = M - S
    const [a, b] = asF(cut, M)
    const val = r6((a / b) * 100)
    ensure(Math.abs(val - d) < 1e-6, 'pl2-discount rate: mismatch')
    return withShortcut(q, sc(val, `Discount = ${f(M)} − ${f(S)} = ${f(cut)}.`, `Discount is always on the MARKED price: ${f(cut)}/${f(M)} = ${a}/${b}.`, `${a}/${b} × 100 = ${f(val)}%.`))
  }
  const [u, v] = asF(100 - d, 100)
  const q = nq(rng, 'profit-loss', `After a discount of ${f(d)}%, a ${item} is sold for ₹${S}. What is its marked price?`, M, [(S * (100 + d)) / 100, S + d, (S * 100) / (100 + d), M - 100], `SP = ${f(100 - d)}% of MP, so MP = ${S} × 100/${f(100 - d)} = ${f(M)}.`, { pre: '₹' })
  const val = r6((S * v) / u)
  ensure(Math.abs(val - M) < 1e-6, 'pl2-discount marked: mismatch')
  return withShortcut(q, sc(val, `After ${f(d)}% off, the customer pays ${f(100 - d)}% = ${u}/${v} of the marked price.`, `MP = SP ÷ ${u}/${v} = ${f(S)} × ${v}/${u} = ${rs(val)}.`))
}

/** Mark-up and discount against a target profit. */
function pl2Markup(rng: Rng): Drafted {
  for (let tries = 0; tries < 200; tries++) {
    if (rng.chance(0.5)) {
      const d = rng.pick([10, 20, 25, 30, 40, 50])
      const p = rng.pick([5, 8, 10, 12, 15, 20, 25, 30, 40, 50])
      const v = ((100 + p) / (100 - d) - 1) * 100
      if (v <= 0 || Math.abs(v * 100 - Math.round(v * 100)) > 1e-6) continue
      const q = nq(rng, 'profit-loss', `A shopkeeper allows a discount of ${d}% on the marked price and still earns a profit of ${p}%. By what percent is the marked price above the cost price?`, v, [p + d, v / 2, d + p / 2, v + 5], `Let CP = 100; SP = ${100 + p}; MP = ${100 + p} × 100/${100 - d} = ${f(100 + v)}.\nMarked price is ${f(v)}% above cost.`, { post: '%' })
      const mp = r6(((100 + p) * 100) / (100 - d))
      return withShortcut(q, sc(r6(mp - 100), `Take CP = 100. For ${p}% profit, SP = ${100 + p}.`, `That SP is ${100 - d}% of MP, so MP = ${100 + p} × ${fstr(100, 100 - d)} = ${f(mp)}.`, `MP is ${f(mp)} against CP 100: ${f(mp - 100)}% above cost.`))
    }
    const m = rng.pick([20, 25, 30, 40, 50, 60, 75])
    const p = rng.pick([5, 8, 10, 12, 15, 20, 25, 30])
    if (p >= m) continue
    const v = (1 - (100 + p) / (100 + m)) * 100
    if (v <= 0 || Math.abs(v * 100 - Math.round(v * 100)) > 1e-6) continue
    const q = nq(rng, 'profit-loss', `A trader marks his goods ${m}% above the cost price. What discount percent can he allow so as to still earn a profit of ${p}%?`, v, [m - p, p, v + 5, v / 2], `Let CP = 100; MP = ${100 + m}; SP = ${100 + p}.\nDiscount = ${m - p}/${100 + m} × 100 = ${f(v)}%.`, { post: '%' })
    const val = r6(((m - p) / (100 + m)) * 100)
    return withShortcut(q, sc(val, `Take CP = 100: MP = ${100 + m} and SP = ${100 + p}.`, `Discount = MP − SP = ${m - p}, and a discount is on the MARKED price: ${m - p}/${100 + m} = ${fstr(m - p, 100 + m)}.`, `${fstr(m - p, 100 + m)} × 100 = ${f(val)}%.`))
  }
  throw new Error('pl2-markup: no parameters')
}

/** One article sold at a loss and at a gain: the gap between the two selling prices is (p + q)% of the cost. */
function pl2TwoSP(rng: Rng): Drafted {
  const p = rng.pick([5, 10, 15, 20, 25])
  const qq = rng.pick([5, 10, 15, 20, 25, 30])
  const r = rng.pick([10, 20, 25, 30, 40])
  const C = rstep(rng, 400, 6000, 100)
  const S1 = (C * (100 - p)) / 100
  const S2 = (C * (100 + qq)) / 100
  const SP = (C * (100 + r)) / 100
  need(Number.isInteger(S1) && Number.isInteger(S2) && Number.isInteger(SP), 'not whole')
  const head = `If an article is sold for ₹${S1} there is a loss of ${p}%; if it is sold for ₹${S2} there is a gain of ${qq}%.`
  const diff = S2 - S1
  const one = diff / (p + qq)
  const cp = r6(one * 100)
  ensure(Math.abs(cp - C) < 1e-6, 'pl2-twosp: cost mismatch')
  const lines = [`The SPs differ by ${f(p)}% + ${f(qq)}% = ${p + qq}% of the cost: ${f(S2)} − ${f(S1)} = ${f(diff)}.`, `1% = ${f(diff)}/${p + qq} = ${f(one)}, so CP = 100 × ${f(one)} = ${rs(cp)}.`]
  if (rng.chance(0.5)) return withShortcut(nq(rng, 'profit-loss', `${head} What is the cost price of the article?`, C, [S2 - S1, (diff * 100) / qq, (diff * 100) / Math.abs(qq - p || 5), S1 + S2], `Difference in SP = (${p} + ${qq})% of CP = ${diff}.\nCP = ${diff} × 100/${p + qq} = ${f(C)}.`, { pre: '₹' }), sc(cp, ...lines))
  const sp = r6((cp * (100 + r)) / 100)
  return withShortcut(nq(rng, 'profit-loss', `${head} At what price should it be sold to earn a profit of ${r}%?`, SP, [C, S2, (C * (100 + r + p)) / 100, (S1 * (100 + r)) / 100], `CP = ${diff} × 100/${p + qq} = ${f(C)}.\nSP = ${f(C)} × ${100 + r}/100 = ${f(SP)}.`, { pre: '₹' }), sc(sp, ...lines, `For ${r}% profit, SP = ${f(cp)} × ${fstr(100 + r, 100)} = ${rs(sp)}.`))
}

// ================================================================================================================ THE GROUP

export const GROUP: ChapterGroup = {
  chapters: [
    {
      id: 'percentage',
      title: 'Percentage',
      blurb: 'Successive change, percent more and less, price and consumption, population, marks, elections, salary chains and areas.',
      icon: '％',
      topic: 'percentage',
      levels: {
        easy: ['pct2-basic', 'pct-chain', 'pct-morelessthan', 'pct-consumption', 'pct-unknown', 'pct-area'],
        medium: ['pct2-basic', 'pct-chain', 'pct-election', 'pct-population', 'pct-marks', 'pct-salary', 'pct-consumption', 'pct-morelessthan', 'pct-unknown', 'pct-area'],
        hard: ['pct-chain', 'pct-election', 'pct-population', 'pct-marks', 'pct-salary', 'pct-consumption', 'pct-morelessthan', 'pct-unknown', 'pct-area', 'pct-mixed'],
      },
    },
    {
      id: 'profit-loss',
      title: 'Profit & Loss',
      blurb: 'Profit and loss percent, marked price and discount, successive discounts, same-price gains and losses, false weights.',
      icon: '🏷',
      topic: 'profit-loss',
      levels: {
        easy: ['pl-simple', 'pl-marked', 'pl-succdiscount', 'pl-articles', 'pl-ratio', 'pl2-discount'],
        medium: ['pl-simple', 'pl-marked', 'pl-markedfind', 'pl-succdiscount', 'pl-samesp', 'pl-articles', 'pl-chain', 'pl-diffgain', 'pl-falseweight', 'pl-ratio', 'pl2-discount', 'pl2-markup', 'pl2-twosp'],
        hard: ['pl-marked', 'pl-markedfind', 'pl-succdiscount', 'pl-samesp', 'pl-articles', 'pl-chain', 'pl-diffgain', 'pl-twoarticles', 'pl-falseweight', 'pl-ratio', 'pl2-markup', 'pl2-twosp'],
      },
    },
  ],
  templates: [
    { name: 'pct2-basic', gen: pct2Basic },
    { name: 'pl2-discount', gen: pl2Discount },
    { name: 'pl2-markup', gen: pl2Markup },
    { name: 'pl2-twosp', gen: pl2TwoSP },
  ],
  rules: {
    'pct-chain': PCT_CHAIN,
    'pct-election': PCT_ELECTION,
    'pct-population': PCT_POPULATION,
    'pct-marks': PCT_MARKS,
    'pct-salary': PCT_SALARY,
    'pct-consumption': PCT_CONSUMPTION,
    'pct-morelessthan': PCT_MORELESS,
    'pct-unknown': PCT_UNKNOWN,
    'pct-area': PCT_AREA,
    'pct-mixed': PCT_MIXED,
    'pl-simple': PL_SIMPLE,
    'pl-marked': PL_MARKED,
    'pl-markedfind': PL_MARKEDFIND,
    'pl-succdiscount': PL_SUCCDISC,
    'pl-samesp': PL_SAMESP,
    'pl-articles': PL_ARTICLES,
    'pl-chain': PL_CHAIN,
    'pl-diffgain': PL_DIFFGAIN,
    'pl-twoarticles': PL_TWOARTICLES,
    'pl-falseweight': PL_FALSEWEIGHT,
    'pl-ratio': PL_RATIO,
  },
}
