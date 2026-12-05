// Extra Averages templates (each carries its own 20-second shortcut and checks its answer a second way).
import type { Rng } from '../../mocks/rng'
import type { MockDifficulty } from '../../mocks/types'
import type { Drafted } from '../boats'
import { ensure, need, nq } from '../../mocks/quant/util'
import { f as fmt } from '../shortcutKit'
import { composition, sum, withShortcut, type Template } from './ratioAgesKit'

const TOPIC = 'ages-averages' as const
const sgn = (v: number) => (v < 0 ? '−' : '+')

/** A value was read wrongly: the average is corrected by (right − wrong) ÷ n. */
function wrongReading(rng: Rng, d: MockDifficulty): Drafted {
  const n = rng.pick([5, 8, 10, 12, 15, 20, 25, 40])
  const x = rng.int(20, 80)
  const ctx = rng.pick([
    { head: (c: string) => `The average of ${n} numbers is ${x}. It was later found that one number was wrongly read as ${c}.`, ask: 'What is the correct average?', u: '' },
    { head: (c: string) => `The average marks of ${n} students were calculated as ${x}. Later it was found that the marks of one student were wrongly taken as ${c}.`, ask: 'What is the correct average marks?', u: '' },
    { head: (c: string) => `The average weight of ${n} boys was calculated as ${x} kg. Later it was found that the weight of one boy was wrongly recorded as ${c} kg.`, ask: 'What is the correct average weight (in kg)?', u: '' },
  ])
  const two = d === 'hard' && rng.chance(0.5)
  const form = two ? 1 : rng.chance(0.25) ? 2 : 0
  const p = rng.int(10, 90)
  const q = rng.int(10, 90)
  need(p !== q, 'no error')
  if (form === 2) {
    const e = rng.pick([-4, -3, -2, -1, 1, 2, 3, 4])
    const y = x + e
    const right = p + n * e
    need(right >= 5 && right <= 150, 'value out of range')
    ensure((n * x - p + right) / n === y, 'corrected value mismatch')
    const qn = nq(rng, TOPIC, `The average of ${n} numbers is ${x}. It was found that one number was wrongly copied as ${p}. After it was corrected, the average became ${y}. What is the correct value of that number?`, right, [p, p + e, p - n * e > 0 ? p - n * e : p + 2 * e, right + n, n * y - p], `Corrected average − old average = ${y} − ${x} = ${e}.\nTotal changes by ${n} × ${e} = ${n * e}.\nCorrect number = ${p} ${sgn(n * e)} ${Math.abs(n * e)} = ${right}.`)
    return withShortcut(qn, p + n * (y - x), `The average moved from ${x} to ${y}: a change of ${e < 0 ? '−' : '+'}${Math.abs(e)} per number.`, `Total change = ${n} × ${e < 0 ? '−' : '+'}${Math.abs(e)} = ${e < 0 ? '−' : '+'}${Math.abs(n * e)}, so the correct number = ${p} ${sgn(n * e)} ${Math.abs(n * e)} = ${fmt(p + n * e)}.`)
  }
  if (form === 1) {
    const p2 = rng.int(10, 90)
    const q2 = rng.int(10, 90)
    const change = q - p + (q2 - p2)
    need(change !== 0 && q !== q2, 'errors cancel')
    const ans = x + change / n
    const qn = nq(rng, TOPIC, `The average of ${n} numbers is ${x}. Two of the numbers, ${q} and ${q2}, were wrongly read as ${p} and ${p2}. What is the correct average?`, ans, [x, x + (q - p) / n, x + (q2 - p2) / n, x - change / n, x + change], `Total error = (${q} − ${p}) + (${q2} − ${p2}) = ${change}.\nCorrect total = ${n * x} ${sgn(change)} ${Math.abs(change)} = ${n * x + change}.\nCorrect average = ${n * x + change}/${n} = ${fmt(ans)}.`)
    return withShortcut(qn, x + change / n, `Error in the total = (${q} − ${p}) + (${q2} − ${p2}) = ${sgn(q - p)}${Math.abs(q - p)} ${sgn(q2 - p2)} ${Math.abs(q2 - p2)} = ${change < 0 ? '−' : '+'}${Math.abs(change)}.`, `The average changes by ${change < 0 ? '−' : '+'}${Math.abs(change)} ÷ ${n} = ${change < 0 ? '−' : '+'}${fmt(Math.abs(change) / n)}.`, `Correct average = ${x} ${sgn(change)} ${fmt(Math.abs(change) / n)} = ${fmt(x + change / n)}.`)
  }
  const ans = x + (q - p) / n
  const qn = nq(rng, TOPIC, `${ctx.head(`${p} instead of ${q}`)} ${ctx.ask}`, ans, [x, x - (q - p) / n, x + (q - p), x + (p - q) / 2, x + (q - p) / (n - 1)], `Error in the total = ${q} − ${p} = ${q - p}.\nCorrect total = ${n * x} ${sgn(q - p)} ${Math.abs(q - p)} = ${n * x + q - p}.\nCorrect average = ${n * x + q - p}/${n} = ${fmt(ans)}.`)
  return withShortcut(qn, x + (q - p) / n, `The total was ${q > p ? 'too small' : 'too big'} by ${Math.abs(q - p)} (the right value ${q} against ${p} used).`, `The average changes by ${q > p ? '+' : '−'}${Math.abs(q - p)} ÷ ${n} = ${q > p ? '+' : '−'}${fmt(Math.abs(q - p) / n)}.`, `Correct average = ${x} ${sgn(q - p)} ${fmt(Math.abs(q - p) / n)} = ${fmt(x + (q - p) / n)}.`)
}

/** Averages of arithmetic progressions: (first + last) ÷ 2. */
function series(rng: Rng, d: MockDifficulty): Drafted {
  const kind = rng.int(0, d === 'hard' ? 6 : 5)
  let spec: { first: number; last: number; step: number; stem: string; how: string }
  if (kind === 0) {
    const n = rng.int(8, 60)
    spec = { first: 1, last: n, step: 1, stem: `What is the average of the first ${n} natural numbers?`, how: `The numbers 1, 2, …, ${n} are in AP.` }
  } else if (kind === 1) {
    const n = rng.int(6, 40)
    spec = { first: 2, last: 2 * n, step: 2, stem: `What is the average of the first ${n} even natural numbers?`, how: `The first ${n} even numbers run from 2 to ${2 * n} (the ${n}th is 2×${n}).` }
  } else if (kind === 2) {
    const n = rng.int(6, 40)
    spec = { first: 1, last: 2 * n - 1, step: 2, stem: `What is the average of the first ${n} odd natural numbers?`, how: `The first ${n} odd numbers run from 1 to ${2 * n - 1} (the ${n}th is 2×${n} − 1).` }
  } else if (kind === 3) {
    const k = rng.int(3, 15)
    const n = rng.int(5, 30)
    spec = { first: k, last: k * n, step: k, stem: `What is the average of the first ${n} multiples of ${k}?`, how: `The first ${n} multiples of ${k} run from ${k} to ${k}×${n} = ${k * n}.` }
  } else if (kind === 4) {
    const a = rng.int(5, 40) * 2
    const b = a + rng.int(5, 30) * 2
    spec = { first: a, last: b, step: 2, stem: `What is the average of all the even numbers from ${a} to ${b}?`, how: `The even numbers from ${a} to ${b} are in AP.` }
  } else if (kind === 5) {
    const k = rng.int(3, 12)
    const a = k * rng.int(1, 10)
    const b = a + k * rng.int(4, 20)
    spec = { first: a, last: b, step: k, stem: `What is the average of all the multiples of ${k} from ${a} to ${b}?`, how: `The multiples of ${k} from ${a} to ${b} are in AP.` }
  } else {
    const a = rng.int(3, 30) * 2 + 1
    const b = a + rng.int(5, 25) * 2
    spec = { first: a, last: b, step: 2, stem: `What is the average of all the odd numbers between ${a - 1} and ${b + 1}?`, how: `The odd numbers just inside ${a - 1} and ${b + 1} run from ${a} to ${b}.` }
  }
  const { first, last, step, stem, how } = spec
  const count = (last - first) / step + 1
  ensure(Number.isInteger(count), 'series not whole')
  const listSum = (count * (first + last)) / 2
  const ans = (first + last) / 2
  ensure(Math.abs(listSum / count - ans) < 1e-9, 'series average mismatch')
  const qn = nq(rng, TOPIC, stem, ans, [first, last, count, (last - first) / 2, ans + step, ans - step], `${how}\nAverage of an AP = (first term + last term)/2 = (${first} + ${last})/2 = ${fmt(ans)}.`)
  return withShortcut(qn, (first + last) / 2, how, `In an AP the average is the middle term = (first + last) ÷ 2 = (${fmt(first)} + ${fmt(last)}) ÷ 2 = ${fmt((first + last) / 2)}.`)
}

/** Average needed in the remaining matches / tests to reach a target. */
function target(rng: Rng): Drafted {
  const n = rng.int(4, 15)
  const m = rng.int(2, 6)
  const x = rng.int(20, 70)
  const e = rng.int(1, 7) * rng.pick([-1, 1])
  const y = x + e
  const r = y + (n * (y - x)) / m
  need(Number.isInteger(r) && r > 4 && r < 200, 'needed average not whole')
  ensure(n * x + m * r === y * (n + m), 'target mismatch')
  const form = rng.int(0, 2)
  const stem =
    form === 0
      ? `A batsman has an average of ${x} runs in ${n} innings. What average must he score in the next ${m} innings so that his overall average becomes ${y}?`
      : form === 1
        ? `A student's average mark in ${n} tests is ${x}. What average mark must he get in the next ${m} tests to have an overall average of ${y}?`
        : `The average daily sale of a shop in the first ${n} days of a month is ₹${x} hundred. What must be the average daily sale (in ₹ hundred) over the next ${m} days so that the average for all ${n + m} days is ₹${y} hundred?`
  const qn = nq(rng, TOPIC, stem, r, [y, x, (y * (n + m) - n * x) / (m + 1), r + m, r - e], `Total needed = ${n + m} × ${y} = ${y * (n + m)}; total so far = ${n} × ${x} = ${n * x}.\nNeeded in the next ${m} = ${y * (n + m) - n * x}.\nAverage needed = ${y * (n + m) - n * x}/${m} = ${r}.`)
  const dev = n * (y - x)
  return withShortcut(qn, y + dev / m, `Deviation method: the first ${n} are ${Math.abs(e)} ${e < 0 ? 'above' : 'below'} the target ${y} each, ${n} × ${Math.abs(e)} = ${Math.abs(dev)} ${e < 0 ? 'surplus' : 'short'} in all.`, `The next ${m} must ${e < 0 ? 'give back' : 'make up'} ${Math.abs(dev)}: ${fmt(Math.abs(dev) / m)} ${e < 0 ? 'below' : 'above'} the target each.`, `Needed average = ${y} ${sgn(dev)} ${fmt(Math.abs(dev) / m)} = ${fmt(y + dev / m)}.`)
}

/** A member leaves: the new average, the leaver's value, or the group size. */
function leaves(rng: Rng): Drafted {
  const n = rng.int(5, 14)
  const x = rng.int(25, 60)
  const e = rng.int(1, 4) * rng.pick([-1, 1])
  const y = x - e
  const w = y + n * (x - y)
  need(w >= 8 && w <= 95 && y > 5, 'leaver value out of range')
  ensure(n * x - w === (n - 1) * y, 'leaver mismatch')
  const ctx = rng.pick([
    { who: 'members of a family', a: 'a', one: 'member', metric: 'age', unit: 'years' },
    { who: 'players of a team', a: 'a', one: 'player', metric: 'weight', unit: 'kg' },
    { who: 'employees', a: 'an', one: 'employee', metric: 'age', unit: 'years' },
  ])
  const form = rng.int(0, 2)
  const up = e < 0
  if (form === 0) {
    const qn = nq(rng, TOPIC, `The average ${ctx.metric} of ${n} ${ctx.who} is ${x} ${ctx.unit}. When ${ctx.a} ${ctx.one} whose ${ctx.metric} is ${w} ${ctx.unit} leaves, what is the average ${ctx.metric} of the remaining ${n - 1}?`, y, [x, x + (x - w), (n * x - w) / n, y + 1, y - 1], `Total = ${n} × ${x} = ${n * x}.\nRemaining total = ${n * x} − ${w} = ${n * x - w}.\nNew average = ${n * x - w}/${n - 1} = ${y}.`, { post: ` ${ctx.unit}` })
    return withShortcut(qn, x - (w - x) / (n - 1), `The one who leaves is ${Math.abs(w - x)} ${w > x ? 'above' : 'below'} the old average ${x}.`, `That is shared over the other ${n - 1}: the average ${w > x ? 'falls' : 'rises'} by ${Math.abs(w - x)} ÷ ${n - 1} = ${fmt(Math.abs(w - x) / (n - 1))}.`, `New average = ${x} ${w > x ? '−' : '+'} ${fmt(Math.abs(w - x) / (n - 1))} = ${fmt(x - (w - x) / (n - 1))}.`)
  }
  if (form === 1) {
    const qn = nq(rng, TOPIC, `The average ${ctx.metric} of ${n} ${ctx.who} is ${x} ${ctx.unit}. After one ${ctx.one} leaves, the average of the remaining ${n - 1} becomes ${y} ${ctx.unit}. What is the ${ctx.metric} of the ${ctx.one} who left?`, w, [x, y, w + n, n * e, w - (n - 1) * e, y + n], `Original total = ${n} × ${x} = ${n * x}.\nRemaining total = ${n - 1} × ${y} = ${(n - 1) * y}.\nWho left = ${n * x} − ${(n - 1) * y} = ${w}.`, { post: ` ${ctx.unit}` })
    return withShortcut(qn, y + n * (x - y), `The average ${up ? 'rose' : 'fell'} from ${x} to ${y}: ${Math.abs(e)} for each of the ${n} members counted at the start.`, `The one who left = new average ${up ? '−' : '+'} ${n} × ${Math.abs(e)} = ${y} ${up ? '−' : '+'} ${n * Math.abs(e)} = ${fmt(y + n * (x - y))} ${ctx.unit}.`)
  }
  const qn = nq(rng, TOPIC, `The average ${ctx.metric} of a group of ${ctx.who} is ${x} ${ctx.unit}. When ${ctx.a} ${ctx.one} whose ${ctx.metric} is ${w} ${ctx.unit} leaves, the average of the rest becomes ${y} ${ctx.unit}. How many ${ctx.who} were there originally?`, n, [n - 1, n + 1, w - y, Math.abs(w - x), n + 2], `Original total = ${x}n; remaining total = ${y}(n − 1).\n${x}n − ${w} = ${y}n − ${y} ⇒ ${Math.abs(x - y)}n = ${Math.abs(w - y)} ⇒ n = ${n}.`)
  return withShortcut(qn, (w - y) / (x - y), `The one who leaves sits ${Math.abs(w - y)} ${w > y ? 'above' : 'below'} the new average ${y}.`, `The rest average exactly ${y}, so the whole group's gap from ${y} (${Math.abs(x - y)} each, for n members) is the leaver's: ${Math.abs(x - y)} × n = ${Math.abs(w - y)}.`, `n = ${Math.abs(w - y)} ÷ ${Math.abs(x - y)} = ${fmt((w - y) / (x - y))}.`)
}

/** Average of 2k−1 numbers, of the first k and of the last k: the middle number counted twice. */
function split(rng: Rng): Drafted {
  const k = rng.int(4, 7)
  const n = 2 * k - 1
  const a = rng.int(20, 60)
  const b = rng.int(20, 60)
  const m = rng.int(15, 70)
  const total = k * a + k * b - m
  need(total % n === 0, 'overall average not whole')
  const x = total / n
  // second way: build real numbers and read the three averages back
  const left = composition(rng, k * a - m, k - 1)
  const right = composition(rng, k * b - m, k - 1)
  const nums = [...left, m, ...right]
  ensure(sum(nums) === n * x && sum(nums.slice(0, k)) === k * a && sum(nums.slice(k - 1)) === k * b, 'split numbers do not give the averages')
  const ord = ['', '', '', '', '4th', '5th', '6th', '7th'][k]
  const qn = nq(rng, TOPIC, `The average of ${n} numbers is ${x}. The average of the first ${k} numbers is ${a} and the average of the last ${k} numbers is ${b}. What is the ${ord} number?`, m, [a, b, (a + b) / 2, x, m + k, k * a + k * b - n * x + 1].filter((v) => v !== m), `Sum of all ${n} = ${n} × ${x} = ${n * x}; first ${k} = ${k} × ${a} = ${k * a}; last ${k} = ${k} × ${b} = ${k * b}.\nThe ${ord} number is in both groups: ${k * a} + ${k * b} − ${n * x} = ${m}.`)
  return withShortcut(qn, k * a + k * b - n * x, `Sums: first ${k} = ${k}×${a} = ${k * a}; last ${k} = ${k}×${b} = ${k * b}; all ${n} = ${n}×${x} = ${n * x}.`, `The ${ord} number is counted in both groups (${k} + ${k} = ${2 * k} places for ${n} numbers), so it is the extra: ${k * a} + ${k * b} − ${n * x} = ${fmt(k * a + k * b - n * x)}.`)
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

/** Averages of overlapping runs of days: the two end days differ by 3 × the difference of averages. */
function days(rng: Rng): Drafted {
  const s = rng.int(0, 3)
  const [d1, d4] = [DAYS[s], DAYS[s + 3]]
  const [mid1, mid2] = [DAYS[s + 1], DAYS[s + 2]]
  const ctx = rng.pick([
    { what: 'temperature (in °C)', short: 'temperature' },
    { what: 'sales (in ₹ thousand)', short: 'sales' },
    { what: 'rainfall (in mm)', short: 'rainfall' },
  ])
  const x = rng.int(18, 60)
  const e = rng.int(1, 5) * rng.pick([-1, 1])
  const y = x + e
  const first = rng.int(15, 60)
  const last = first + 3 * e
  need(last > 5, 'value too small')
  ensure(first + 3 * x - 3 * y === first - 3 * e && 3 * x - first === 3 * y - last, 'days mismatch')
  const find4 = rng.chance(0.5)
  const stem = `The average ${ctx.what} on ${d1}, ${mid1} and ${mid2} was ${x}. The average on ${mid1}, ${mid2} and ${d4} was ${y}. If the ${ctx.short} on ${find4 ? d1 : d4} was ${find4 ? first : last}, what was it on ${find4 ? d4 : d1}?`
  const gap = `${d4} − ${d1} = 3 × (${y} − ${x}) = ${3 * e < 0 ? '−' : ''}${Math.abs(3 * e)}`
  const lines = [`The two sums share ${mid1} and ${mid2}: (${mid1} + ${mid2} + ${d4}) − (${d1} + ${mid1} + ${mid2}) = 3×${y} − 3×${x}, so ${gap}.`]
  if (find4) {
    const qn = nq(rng, TOPIC, stem, last, [first, x, y, last + e, first - 3 * e > 0 ? first - 3 * e : last + 4], `${d1} + ${mid1} + ${mid2} = ${3 * x}; ${mid1} + ${mid2} + ${d4} = ${3 * y}.\n${d4} − ${d1} = ${3 * y} − ${3 * x} = ${3 * e}.\n${d4} = ${first} ${sgn(3 * e)} ${Math.abs(3 * e)} = ${last}.`)
    return withShortcut(qn, first + 3 * (y - x), ...lines, `${d4} = ${d1} ${sgn(3 * e)} ${Math.abs(3 * e)} = ${first} ${sgn(3 * e)} ${Math.abs(3 * e)} = ${fmt(first + 3 * (y - x))}.`)
  }
  const qn = nq(rng, TOPIC, stem, first, [last, x, y, first + e, last + 3 * e], `${d1} + ${mid1} + ${mid2} = ${3 * x}; ${mid1} + ${mid2} + ${d4} = ${3 * y}.\n${d4} − ${d1} = ${3 * y} − ${3 * x} = ${3 * e}.\n${d1} = ${last} ${sgn(-3 * e)} ${Math.abs(3 * e)} = ${first}.`)
  return withShortcut(qn, last - 3 * (y - x), ...lines, `${d1} = ${d4} ${sgn(-3 * e)} ${Math.abs(3 * e)} = ${last} ${sgn(-3 * e)} ${Math.abs(3 * e)} = ${fmt(last - 3 * (y - x))}.`)
}

export const AVERAGES_NEW: Template[] = [
  { name: 'ra2-av-wrong', gen: wrongReading },
  { name: 'ra2-av-series', gen: series },
  { name: 'ra2-av-target', gen: (r) => target(r) },
  { name: 'ra2-av-leave', gen: (r) => leaves(r) },
  { name: 'ra2-av-split', gen: (r) => split(r) },
  { name: 'ra2-av-days', gen: (r) => days(r) },
]
