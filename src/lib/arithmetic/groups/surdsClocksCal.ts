// Calendar templates: the odd-day method, leap years, the day on another date, weekdays in a month, repeating calendars.
// The shortcut follows the odd-day method; every answer is also checked against JavaScript's own Date.
import type { Rng } from '../../mocks/rng'
import type { MockDifficulty } from '../../mocks/types'
import { ensure, need, nq, strQ } from '../../mocks/quant/util'
import type { Drafted } from '../boats'
import { TOPIC, MONTHS, WEEKDAYS, withShortcut, type Tpl } from './surdsClocksUtil'

const isLeap = (y: number): boolean => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0
/** The same question put to the real calendar: does 29 February exist that year? */
const leapByDate = (y: number): boolean => new Date(Date.UTC(y, 1, 29)).getUTCMonth() === 1
const dowOf = (y: number, m: number, d: number): number => {
  const dt = new Date(0) // setUTCFullYear keeps years below 100 as they are
  dt.setUTCFullYear(y, m - 1, d)
  return dt.getUTCDay()
}
const monthLen = (y: number, m: number): number => [31, isLeap(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1]
const dayOfYear = (y: number, m: number, d: number): number => {
  let s = d
  for (let i = 1; i < m; i++) s += monthLen(y, i)
  return s
}
const daysBetween = (a: [number, number, number], b: [number, number, number]): number => Math.round((Date.UTC(b[0], b[1] - 1, b[2]) - Date.UTC(a[0], a[1] - 1, a[2])) / 86400000)
const dateText = (d: number, m: number, y: number): string => `${d} ${MONTHS[m - 1]} ${y}`
const CENT_ODD = [0, 5, 3, 1]
const mod7 = (n: number): number => ((n % 7) + 7) % 7

function randomDate(rng: Rng, y: number): [number, number, number] {
  const m = rng.int(1, 12)
  return [y, m, rng.int(1, monthLen(y, m))]
}

// ------------------------------------------------------------------------------------------------ the day on a given date
function dayOfDate(rng: Rng, d: MockDifficulty): Drafted {
  const y = rng.int(d === 'hard' ? 1601 : 1901, d === 'hard' ? 2399 : 2099)
  const [, m, dd] = randomDate(rng, y)
  const prev = y - 1
  const c = Math.floor(prev / 100)
  const yy = prev % 100
  const centOdd = CENT_ODD[c % 4]
  const leaps = Math.floor(yy / 4)
  const yearsOdd = (yy + leaps) % 7
  const doy = dayOfYear(y, m, dd)
  const before = doy - dd
  const total = (centOdd + yearsOdd + (doy % 7)) % 7
  ensure(total === dowOf(y, m, dd), 'odd-day method disagrees with the calendar')
  const ans = WEEKDAYS[total]
  const wrong = WEEKDAYS.filter((w) => w !== ans)
  const q = strQ(rng, { topic: TOPIC, stem: `On which day of the week ${y <= 2026 ? 'did' : 'will'} ${dateText(dd, m, y)} fall?`, correct: ans, wrong, why: `Years completed: ${prev} = ${c * 100} + ${yy}.\n${c * 100} years have ${centOdd} odd day(s); ${yy} years have ${yy} + ${leaps} leap years = ${yy + leaps} ≡ ${yearsOdd} odd day(s).\nDays in ${y} up to ${dateText(dd, m, y)}: ${before} + ${dd} = ${doy} ≡ ${doy % 7}.\nTotal odd days = ${centOdd} + ${yearsOdd} + ${doy % 7} ≡ ${total} → ${ans}.` })
  return withShortcut(
    q,
    ans,
    `Years completed before ${y}: ${prev} = ${c * 100} + ${yy}.`,
    `${c * 100} years → ${centOdd} odd day(s) (100 → 5, 200 → 3, 300 → 1, 400 → 0, then repeat).`,
    `${yy} years: ${yy} + ${leaps} leap years = ${yy + leaps} ≡ ${yearsOdd} odd day(s).`,
    `Days of ${y} up to ${dateText(dd, m, y)}: ${before} + ${dd} = ${doy} ≡ ${doy % 7}.`,
    `Total = ${centOdd} + ${yearsOdd} + ${doy % 7} ≡ ${total} (0 = Sunday, 1 = Monday, …, 6 = Saturday) → ${ans}.`,
  )
}

// ------------------------------------------------------------------------------------------------ odd days in a stretch of years
const leapsUpTo = (n: number): number => Math.floor(n / 4) - Math.floor(n / 100) + Math.floor(n / 400)

function oddDaysCount(rng: Rng, d: MockDifficulty): Drafted {
  const form = rng.int(0, d === 'hard' ? 2 : 2)
  let stem = ''
  let odd = 0
  let lines: string[] = []
  if (form === 0) {
    const c = rng.int(1, d === 'hard' ? 16 : 8)
    const N = 100 * c
    let days = 0
    for (let y = 1; y <= N; y++) days += isLeap(y) ? 366 : 365
    odd = days % 7
    ensure(odd === CENT_ODD[c % 4], 'century odd days mismatch')
    stem = `How many odd days are there in ${N} years?`
    lines = [`Odd days: 100 years → 5, 200 → 3, 300 → 1, 400 → 0, and the pattern repeats every 400 years.`, `${N} years = ${c} centuries, ${c} mod 4 = ${c % 4}.`, `Odd days = ${CENT_ODD[c % 4]}.`]
  } else if (form === 1) {
    const y1 = rng.int(1801, 2000)
    const n = rng.int(3, d === 'hard' ? 90 : 60)
    const y2 = y1 + n - 1
    let days = 0
    for (let y = y1; y <= y2; y++) days += isLeap(y) ? 366 : 365
    odd = days % 7
    const leaps = leapsUpTo(y2) - leapsUpTo(y1 - 1)
    ensure((n + leaps) % 7 === odd, 'odd days of a period mismatch')
    stem = `How many odd days are there from 1 January ${y1} to 31 December ${y2}?`
    lines = [`${y1} to ${y2} is ${n} years.`, `Leap years in it: ${leapsUpTo(y2)} − ${leapsUpTo(y1 - 1)} = ${leaps} (multiples of 4, minus century years that are not multiples of 400).`, `Odd days = (${n} + ${leaps}) mod 7 = ${n + leaps} mod 7 = ${odd}.`]
  } else {
    const a = rng.int(1, 12)
    const b = rng.int(1, 9)
    odd = (a + 2 * b) % 7
    const days = a * 365 + b * 366
    ensure(days % 7 === odd, 'ordinary and leap odd days mismatch')
    stem = `How many odd days are there in ${a} ordinary year${a > 1 ? 's' : ''} and ${b} leap year${b > 1 ? 's' : ''}?`
    lines = [`An ordinary year has 1 odd day, a leap year has 2 odd days.`, `Odd days = ${a} × 1 + ${b} × 2 = ${a + 2 * b}.`, `${a + 2 * b} mod 7 = ${odd}.`]
  }
  const ans = String(odd)
  const q = strQ(rng, { topic: TOPIC, stem, correct: ans, wrong: ['0', '1', '2', '3', '4', '5', '6'], why: `${lines.join('\n')}` })
  return withShortcut(q, ans, ...lines)
}

// ------------------------------------------------------------------------------------------------ leap years
type YearKind = 'leap' | 'leapCentury' | 'plain' | 'oddYear' | 'centuryNo'
const yearIs = (kind: YearKind, y: number): boolean =>
  kind === 'leap' ? y % 4 === 0 && y % 100 !== 0 : kind === 'leapCentury' ? y % 400 === 0 : kind === 'plain' ? y % 4 === 2 : kind === 'oddYear' ? y % 2 === 1 : y % 100 === 0 && y % 400 !== 0
function pickYear(rng: Rng, kind: YearKind, lo: number, hi: number): number {
  const all: number[] = []
  for (let y = lo; y <= hi; y++) if (yearIs(kind, y)) all.push(y)
  need(all.length > 0, 'no such year in range')
  return rng.pick(all)
}

function leapYears(rng: Rng, d: MockDifficulty): Drafted {
  const hard = d === 'hard'
  const form = rng.int(0, 4)
  const lo = hard ? 1600 : 1850
  const hi = hard ? 2400 : 2100
  if (form <= 1) {
    const askLeap = form === 0
    const notLeapKinds: YearKind[] = hard ? ['centuryNo', 'centuryNo', 'plain', 'oddYear'] : ['plain', 'oddYear', 'centuryNo', 'plain']
    const leapKinds: YearKind[] = hard ? ['leap', 'leapCentury', 'leap'] : ['leap', 'leap', 'leap']
    // the odd one out is the answer: one leap year among four others, or one non-leap among four leap years
    const years = new Set<number>()
    const one = askLeap ? pickYear(rng, hard ? rng.pick<YearKind>(['leapCentury', 'leap']) : 'leap', lo, hi) : pickYear(rng, rng.pick<YearKind>(['centuryNo', 'plain', 'oddYear']), lo, hi)
    years.add(one)
    let guard = 0
    while (years.size < 5 && guard++ < 200) years.add(pickYear(rng, rng.pick(askLeap ? notLeapKinds : leapKinds), lo, hi))
    need(years.size === 5, 'not enough distinct years')
    for (const y of years) ensure(isLeap(y) === leapByDate(y), 'leap rule disagrees with the calendar')
    const flagged = [...years].filter((y) => isLeap(y) === askLeap)
    ensure(flagged.length === 1 && flagged[0] === one, 'more than one odd one out')
    const ans = String(one)
    const why = (y: number): string => `${y}: ${y % 400 === 0 ? 'divisible by 400 → leap' : y % 100 === 0 ? 'a century year not divisible by 400 → not leap' : y % 4 === 0 ? 'divisible by 4 (not a century) → leap' : 'not divisible by 4 → not leap'}`
    const q = strQ(rng, { topic: TOPIC, stem: `Which of the following is ${askLeap ? 'a leap year' : 'NOT a leap year'}?`, correct: ans, wrong: [...years].filter((y) => y !== one).map(String), why: `A year is a leap year if it is divisible by 4, but a century year must be divisible by 400.\n${[...years].map(why).join('\n')}` })
    return withShortcut(q, ans, `Leap year: divisible by 4; a century year (ends in 00) must be divisible by 400.`, `${[...years].map((y) => `${y} ${isLeap(y) ? '✓' : '✗'}`).join(', ')}.`, `The ${askLeap ? 'leap year' : 'non-leap year'} is ${ans}.`)
  }
  if (form === 2) {
    const y1 = rng.int(hard ? 1650 : 1900, hard ? 2000 : 1990)
    const y2 = y1 + rng.int(20, hard ? 240 : 120)
    let loop = 0
    for (let y = y1; y <= y2; y++) if (leapByDate(y)) loop++
    const formula = leapsUpTo(y2) - leapsUpTo(y1 - 1)
    ensure(loop === formula, 'leap count mismatch')
    const centuries = []
    for (let y = Math.ceil(y1 / 100) * 100; y <= y2; y += 100) centuries.push(y)
    const q = nq(rng, TOPIC, `How many leap years are there from ${y1} to ${y2}, both years included?`, formula, [formula + 1, formula - 1, formula + 2, Math.floor((y2 - y1 + 1) / 4), Math.floor((y2 - y1) / 4) + 1 + centuries.length], `Multiples of 4 up to ${y2}: ${Math.floor(y2 / 4)}; up to ${y1 - 1}: ${Math.floor((y1 - 1) / 4)}.\nCentury years (multiples of 100) are leap only if divisible by 400.\nCount = (${Math.floor(y2 / 4)} − ${Math.floor((y1 - 1) / 4)}) − (${Math.floor(y2 / 100)} − ${Math.floor((y1 - 1) / 100)}) + (${Math.floor(y2 / 400)} − ${Math.floor((y1 - 1) / 400)}) = ${formula}.`, { none: null })
    return withShortcut(q, formula, `Multiples of 4: ⌊${y2}/4⌋ − ⌊${y1 - 1}/4⌋ = ${Math.floor(y2 / 4)} − ${Math.floor((y1 - 1) / 4)} = ${Math.floor(y2 / 4) - Math.floor((y1 - 1) / 4)}.`, `Take away century years: ${Math.floor(y2 / 100) - Math.floor((y1 - 1) / 100)}, and give back those divisible by 400: ${Math.floor(y2 / 400) - Math.floor((y1 - 1) / 400)}.`, `Leap years = ${formula}.`)
  }
  if (form === 3) {
    const y = hard ? pickYear(rng, rng.pick<YearKind>(['centuryNo', 'leap']), 1600, 2390) - rng.int(0, 3) : rng.int(1900, 2090)
    let loop = y + 1
    while (!leapByDate(loop)) loop++
    let rule = y + 1
    while (!isLeap(rule)) rule++
    ensure(loop === rule, 'next leap year mismatch')
    const ans = String(rule)
    const cands = [y + 1, y + 2, y + 3, y + 4, y + 5, y + 6, y + 8, rule - 4, rule + 4].map(String)
    const q = strQ(rng, { topic: TOPIC, stem: `Which is the next leap year after ${y}?`, correct: ans, wrong: cands, why: `Look for the next multiple of 4 after ${y}, and if it is a century year check that it is divisible by 400.\nThe next leap year is ${ans}.` })
    return withShortcut(q, ans, `Next multiple of 4 after ${y} is ${Math.floor(y / 4) * 4 + 4}.`, `${Math.floor(y / 4) * 4 + 4 === rule ? `It is not a century year, so it is a leap year.` : `That is a century year not divisible by 400, so skip to ${rule}.`}`, `Answer: ${ans}.`)
  }
  const y1 = rng.int(1901, 1990)
  const n = rng.int(5, 40)
  const y2 = y1 + n - 1
  let days = 0
  for (let y = y1; y <= y2; y++) days += leapByDate(y) ? 366 : 365
  const leaps = leapsUpTo(y2) - leapsUpTo(y1 - 1)
  ensure(days === 365 * n + leaps, 'days in years mismatch')
  const q = nq(rng, TOPIC, `How many days are there from 1 January ${y1} to 31 December ${y2}?`, days, [365 * n, 365 * n + leaps + 1, 365 * n + leaps - 1, 365 * n + n / 4, days + 7], `${n} years × 365 = ${365 * n}, plus one extra day for each of the ${leaps} leap years = ${days}.`, { none: null })
  return withShortcut(q, days, `${y1} to ${y2} is ${n} years: ${n} × 365 = ${365 * n}.`, `Leap years = ${leapsUpTo(y2)} − ${leapsUpTo(y1 - 1)} = ${leaps}; add one day for each.`, `${365 * n} + ${leaps} = ${days}.`)
}

// ------------------------------------------------------------------------------------------------ the day on another date
function dayOnDate(rng: Rng, d: MockDifficulty): Drafted {
  const hard = d === 'hard'
  const form = rng.int(0, hard ? 2 : 1)
  if (form === 0) {
    let y1 = rng.int(1950, 2030)
    let [, m, dd] = randomDate(rng, y1)
    for (let i = 0; i < 20 && m === 2 && dd === 29; i++) [, m, dd] = randomDate(rng, y1)
    need(!(m === 2 && dd === 29), 'avoid 29 February')
    const k = rng.int(1, hard ? 40 : 12)
    const y2 = y1 + k
    const w1 = dowOf(y1, m, dd)
    let leapDays = 0
    for (let y = y1; y <= y2; y++) {
      if (!isLeap(y)) continue
      const afterStart = y > y1 || m < 2 || (m === 2 && dd < 29)
      const beforeEnd = y < y2 || m > 2
      if (afterStart && beforeEnd) leapDays++
    }
    const shift = (k + leapDays) % 7
    const w2 = dowOf(y2, m, dd)
    ensure(w2 === (w1 + shift) % 7 && daysBetween([y1, m, dd], [y2, m, dd]) === 365 * k + leapDays, 'same-date weekday mismatch')
    need(y1 !== y2, 'same year')
    const ans = WEEKDAYS[w2]
    const q = strQ(rng, { topic: TOPIC, stem: `If ${dateText(dd, m, y1)} fell on a ${WEEKDAYS[w1]}, on which day of the week does ${dateText(dd, m, y2)} fall?`, correct: ans, wrong: WEEKDAYS.filter((w) => w !== ans), why: `From ${dateText(dd, m, y1)} to ${dateText(dd, m, y2)} there are ${k} years and ${leapDays} leap day(s) (29 February).\nOdd days = ${k} + ${leapDays} = ${k + leapDays} ≡ ${shift}.\n${WEEKDAYS[w1]} + ${shift} = ${ans}.` })
    return withShortcut(q, ans, `${k} year${k > 1 ? 's' : ''} from ${y1} to ${y2}; ${leapDays} leap day${leapDays === 1 ? '' : 's'} (29 February) fall in between.`, `Each year moves the weekday 1 forward, each 29 February one more: ${k} + ${leapDays} = ${k + leapDays}.`, `${k + leapDays} mod 7 = ${shift}.`, `${WEEKDAYS[w1]} + ${shift} = ${ans}.`)
  }
  if (form === 1) {
    const y = rng.int(1960, 2040)
    const a = randomDate(rng, y)
    const b = randomDate(rng, y)
    const diff = dayOfYear(...b) - dayOfYear(...a)
    need(Math.abs(diff) >= 6, 'dates too close')
    const w1 = dowOf(...a)
    const w2 = dowOf(...b)
    ensure(w2 === mod7(w1 + diff) && daysBetween(a, b) === diff, 'same-year weekday mismatch')
    const ans = WEEKDAYS[w2]
    const stem = `If ${dateText(a[2], a[1], a[0])} fell on a ${WEEKDAYS[w1]}, on which day of the week ${diff > 0 ? 'does' : 'did'} ${dateText(b[2], b[1], b[0])} fall?`
    const q2 = strQ(rng, { topic: TOPIC, stem, correct: ans, wrong: WEEKDAYS.filter((w) => w !== ans), why: `The two dates are ${Math.abs(diff)} days ${diff > 0 ? 'apart (later)' : 'apart (earlier)'}. ${Math.abs(diff)} = ${Math.floor(Math.abs(diff) / 7)} × 7 + ${Math.abs(diff) % 7}.\n${WEEKDAYS[w1]} ${diff > 0 ? '+' : '−'} ${Math.abs(diff) % 7} = ${ans}.` })
    return withShortcut(q2, ans, `Days between the dates: ${dayOfYear(...b)} − ${dayOfYear(...a)} = ${diff} (day numbers in ${y}).`, `${Math.abs(diff)} mod 7 = ${Math.abs(diff) % 7}; the second date is ${diff > 0 ? 'later' : 'earlier'}.`, `${WEEKDAYS[w1]} ${diff > 0 ? '+' : '−'} ${Math.abs(diff) % 7} = ${ans}.`)
  }
  // different year and different date
  const y1 = rng.int(1970, 2010)
  const y2 = y1 + rng.int(1, 20)
  const a = randomDate(rng, y1)
  const b = randomDate(rng, y2)
  const diff = daysBetween(a, b)
  let sum = 0
  sum = (isLeap(y1) ? 366 : 365) - dayOfYear(...a)
  for (let y = y1 + 1; y < y2; y++) sum += isLeap(y) ? 366 : 365
  sum += dayOfYear(...b)
  ensure(sum === diff, 'days between dates mismatch')
  const w1 = dowOf(...a)
  const w2 = dowOf(...b)
  ensure(w2 === mod7(w1 + diff), 'weekday after many days mismatch')
  const ans = WEEKDAYS[w2]
  const rest = (isLeap(y1) ? 366 : 365) - dayOfYear(...a)
  const mid = y2 - y1 - 1
  let midLeaps = 0
  for (let y = y1 + 1; y < y2; y++) if (isLeap(y)) midLeaps++
  const q = strQ(rng, { topic: TOPIC, stem: `If ${dateText(a[2], a[1], a[0])} was a ${WEEKDAYS[w1]}, on which day of the week does ${dateText(b[2], b[1], b[0])} fall?`, correct: ans, wrong: WEEKDAYS.filter((w) => w !== ans), why: `Days left in ${y1}: ${rest}. Full years in between: ${mid} (${midLeaps} leap), giving ${mid} + ${midLeaps} odd days. Days in ${y2} up to the date: ${dayOfYear(...b)}.\nTotal odd days = ${rest % 7} + ${(mid + midLeaps) % 7} + ${dayOfYear(...b) % 7} ≡ ${mod7(diff)}.\n${WEEKDAYS[w1]} + ${mod7(diff)} = ${ans}.` })
  return withShortcut(q, ans, `Days left in ${y1} after the date: ${rest} ≡ ${rest % 7} odd day(s).`, `${mid} full year${mid === 1 ? '' : 's'} in between with ${midLeaps} leap: ${mid} + ${midLeaps} = ${mid + midLeaps} ≡ ${(mid + midLeaps) % 7}.`, `Days in ${y2} up to the date: ${dayOfYear(...b)} ≡ ${dayOfYear(...b) % 7}.`, `Total = ${rest % 7} + ${(mid + midLeaps) % 7} + ${dayOfYear(...b) % 7} ≡ ${mod7(diff)}.`, `${WEEKDAYS[w1]} + ${mod7(diff)} = ${ans}.`)
}

// ------------------------------------------------------------------------------------------------ how many Sundays / which date
function weekdaysInMonth(rng: Rng, d: MockDifficulty): Drafted {
  const form = rng.int(0, d === 'hard' ? 4 : 3)
  const W = rng.int(0, 6)
  const X = rng.int(0, 6)
  if (form === 0) {
    const L = rng.pick([28, 29, 30, 31])
    let sim = 0
    for (let day = 1; day <= L; day++) if ((W + day - 1) % 7 === X) sim++
    const five = mod7(X - W) < L - 28
    ensure(sim === (five ? 5 : 4), 'weekday count mismatch')
    const ans = String(sim)
    const q = strQ(rng, { topic: TOPIC, stem: `A month of ${L} days begins on a ${WEEKDAYS[W]}. How many ${WEEKDAYS[X]}s are there in that month?`, correct: ans, wrong: ['2', '3', '4', '5', '6'], why: `${L} days = 4 weeks + ${L - 28} day(s). The extra day(s) are ${L === 28 ? 'none' : Array.from({ length: L - 28 }, (_, i) => WEEKDAYS[(W + i) % 7]).join(', ')}.\n${WEEKDAYS[X]} ${five ? 'is among them, so it occurs 5 times' : 'is not among them, so it occurs 4 times'}.` })
    return withShortcut(q, ans, `${L} days = 4 weeks + ${L - 28} extra day${L - 28 === 1 ? '' : 's'}; every weekday occurs 4 times.`, L === 28 ? `No extra days, so no day occurs 5 times.` : `The extra days are the first ${L - 28} weekday(s) of the month: ${Array.from({ length: L - 28 }, (_, i) => WEEKDAYS[(W + i) % 7]).join(', ')}.`, `${WEEKDAYS[X]} ${five ? 'is one of them: 5 times' : 'is not one of them: 4 times'}.`)
  }
  if (form === 1) {
    const L = rng.pick([29, 30, 31])
    const counts = [0, 0, 0, 0, 0, 0, 0]
    for (let day = 1; day <= L; day++) counts[(W + day - 1) % 7]++
    const fives = [0, 1, 2, 3, 4, 5, 6].filter((x) => counts[x] === 5)
    const list = (start: number): string => {
      const names = Array.from({ length: L - 28 }, (_, i) => WEEKDAYS[(start + i) % 7])
      return names.length === 1 ? names[0] : names.length === 2 ? `${names[0]} and ${names[1]}` : `${names[0]}, ${names[1]} and ${names[2]}`
    }
    const ans = list(W)
    ensure(fives.length === L - 28 && fives.every((x) => mod7(x - W) < L - 28), 'five-times days mismatch')
    const wrong = [1, 2, 3, 4, 5, 6].map((k) => list((W + k) % 7))
    const q = strQ(rng, { topic: TOPIC, stem: `In a month of ${L} days that begins on a ${WEEKDAYS[W]}, which day${L - 28 > 1 ? 's' : ''} occur${L - 28 > 1 ? '' : 's'} five times?`, correct: ans, wrong, why: `${L} days = 4 weeks + ${L - 28} day${L - 28 > 1 ? 's' : ''}. The extra day${L - 28 > 1 ? 's are' : ' is'} the first ${L - 28} weekday${L - 28 > 1 ? 's' : ''} of the month, so ${ans} occur${L - 28 > 1 ? '' : 's'} 5 times.` })
    return withShortcut(q, ans, `${L} days = 4 weeks + ${L - 28} day${L - 28 > 1 ? 's' : ''}.`, `The extra days repeat the first ${L - 28} day${L - 28 > 1 ? 's' : ''} of the month, starting from ${WEEKDAYS[W]}.`, `Five times: ${ans}.`)
  }
  if (form === 2) {
    const leap = rng.chance(0.4)
    const L = leap ? 366 : 365
    let sim = 0
    for (let day = 1; day <= L; day++) if ((W + day - 1) % 7 === X) sim++
    const extras = L - 364
    const five = mod7(X - W) < extras
    ensure(sim === (five ? 53 : 52), 'weekday count in year mismatch')
    const ans = String(sim)
    const q = strQ(rng, { topic: TOPIC, stem: `${leap ? 'A leap year' : 'An ordinary year'} begins on a ${WEEKDAYS[W]}. How many ${WEEKDAYS[X]}s does it have?`, correct: ans, wrong: ['50', '51', '52', '53', '54'], why: `${L} days = 52 weeks + ${extras} day${extras > 1 ? 's' : ''}. The extra day${extras > 1 ? 's are' : ' is'} ${Array.from({ length: extras }, (_, i) => WEEKDAYS[(W + i) % 7]).join(' and ')}.\n${WEEKDAYS[X]} ${five ? 'is one of them: 53' : 'is not one of them: 52'}.` })
    return withShortcut(q, ans, `${L} days = 52 weeks + ${extras} day${extras > 1 ? 's' : ''}; each weekday occurs 52 times.`, `The extra day${extras > 1 ? 's are' : ' is'} the first ${extras} weekday${extras > 1 ? 's' : ''} of the year: ${Array.from({ length: extras }, (_, i) => WEEKDAYS[(W + i) % 7]).join(', ')}.`, `${WEEKDAYS[X]} ${five ? 'is one of them: 53 times' : 'is not one of them: 52 times'}.`)
  }
  if (form === 3) {
    const nth = rng.int(1, 4)
    const first = 1 + mod7(X - W)
    const date = first + 7 * (nth - 1)
    let sim = 0
    let seen = 0
    for (let day = 1; day <= 31 && !sim; day++) if ((W + day - 1) % 7 === X && ++seen === nth) sim = day
    ensure(sim === date, 'nth weekday date mismatch')
    const ord = ['', 'first', 'second', 'third', 'fourth'][nth]
    const q = nq(rng, TOPIC, `The 1st of a month is a ${WEEKDAYS[W]}. What is the date of the ${ord} ${WEEKDAYS[X]} of that month?`, date, [date + 7, date - 7 > 0 ? date - 7 : date + 14, date + 1, date - 1 > 0 ? date - 1 : date + 2, first + 7 * nth], `The first ${WEEKDAYS[X]} is on the ${first}${first === 1 ? 'st' : first === 2 ? 'nd' : first === 3 ? 'rd' : 'th'} (${mod7(X - W)} day${mod7(X - W) === 1 ? '' : 's'} after the 1st).\nThe ${ord} is ${first} + ${7 * (nth - 1)} = ${date}.`, { none: null })
    return withShortcut(q, date, `${WEEKDAYS[W]} → ${WEEKDAYS[X]} is ${mod7(X - W)} day${mod7(X - W) === 1 ? '' : 's'} later, so the first ${WEEKDAYS[X]} is the ${first}.`, `Each later one is 7 days on: ${first} + 7 × ${nth - 1} = ${date}.`)
  }
  const y = rng.int(1990, 2040)
  const m = rng.int(1, 12)
  const L = monthLen(y, m)
  const w1 = dowOf(y, m, 1)
  let sim = 0
  for (let day = 1; day <= L; day++) if (dowOf(y, m, day) === X) sim++
  const five = mod7(X - w1) < L - 28
  ensure(sim === (five ? 5 : 4), 'real month weekday count mismatch')
  const ans = String(sim)
  const q = strQ(rng, { topic: TOPIC, stem: `${MONTHS[m - 1]} ${y} has ${L} days and its 1st falls on a ${WEEKDAYS[w1]}. How many ${WEEKDAYS[X]}s are there in ${MONTHS[m - 1]} ${y}?`, correct: ans, wrong: ['2', '3', '4', '5', '6'], why: `${L} days = 4 weeks + ${L - 28} extra day(s), which are the first ${L - 28} weekday(s) from ${WEEKDAYS[w1]}.\n${WEEKDAYS[X]} ${five ? 'is one of them: 5 times' : 'is not one of them: 4 times'}.` })
  return withShortcut(q, ans, `${L} days = 4 weeks + ${L - 28} extra day${L - 28 === 1 ? '' : 's'}.`, L === 28 ? `No extra days: every weekday occurs exactly 4 times.` : `The extra days are the first ${L - 28} weekday${L - 28 === 1 ? '' : 's'} starting from ${WEEKDAYS[w1]}.`, `${WEEKDAYS[X]} ${five ? 'is one of them: 5 times' : 'is not one of them: 4 times'}.`)
}

// ------------------------------------------------------------------------------------------------ repeating calendars
function repeatingCalendar(rng: Rng, d: MockDifficulty): Drafted {
  const hard = d === 'hard'
  const Y = rng.int(hard ? 1805 : 1960, hard ? 2090 : 2040)
  const same = (a: number, b: number): boolean => dowOf(a, 1, 1) === dowOf(b, 1, 1) && leapByDate(a) === leapByDate(b)
  let k = 0
  for (let y = Y + 1; y <= Y + 80; y++)
    if (same(Y, y)) {
      k = y - Y
      break
    }
  need(k > 0, 'no repeat found')
  // the method: add 1 odd day for an ordinary year and 2 for a leap year until the total is a multiple of 7 and the year types match
  let acc = 0
  let k2 = 0
  let leapsBetween = 0
  for (let j = 1; j <= 80 && !k2; j++) {
    acc += isLeap(Y + j - 1) ? 2 : 1
    if (isLeap(Y + j - 1)) leapsBetween++
    if (acc % 7 === 0 && isLeap(Y + j) === isLeap(Y)) k2 = j
  }
  ensure(k2 === k, 'repeating calendar mismatch')
  const found = Y + k
  const form = rng.int(0, 2)
  const lines = [`Calendars match when both years are leap (or both ordinary) and the odd days between their 1 Januaries total a multiple of 7.`, `${Y} is ${isLeap(Y) ? 'a leap' : 'an ordinary'} year; an ordinary year adds 1 odd day, a leap year adds 2.`, `${Y} to ${found}: ${k} years including ${leapsBetween} leap year${leapsBetween === 1 ? '' : 's'}, so ${k} + ${leapsBetween} = ${acc} = ${acc / 7} × 7 odd days, and ${found} is ${isLeap(found) ? 'leap' : 'ordinary'} like ${Y}.`]
  if (form === 2) {
    const q = nq(rng, TOPIC, `After how many years will the calendar of the year ${Y} repeat for the first time?`, k, [k + 1, k - 1 > 0 ? k - 1 : k + 2, 28, k + 6, k + 5, 11, 6], `${lines.join('\n')}`, { none: null })
    return withShortcut(q, k, ...lines, `So the calendar first repeats after ${k} years.`)
  }
  const cand = new Set<number>([Y + 5, Y + 6, Y + 7, Y + 11, Y + 12, Y + 28, Y + k - 1, Y + k + 1, Y + rng.int(1, 40), Y + rng.int(1, 40)])
  const wrong = [...cand].filter((y) => y !== found && y > Y && !same(Y, y)).map(String)
  const stem = form === 0 ? `The calendar of the year ${Y} will be the same as the calendar of which of the following years?` : `Which is the first year after ${Y} that has the same calendar as ${Y}?`
  const q = strQ(rng, { topic: TOPIC, stem, correct: String(found), wrong, why: lines.join('\n') })
  return withShortcut(q, String(found), ...lines, `Answer: ${found}.`)
}

// ------------------------------------------------------------------------------------------------ chains of days
function relativeDays(rng: Rng, d: MockDifficulty): Drafted {
  const form = rng.int(0, d === 'hard' ? 3 : 2)
  const w = rng.int(0, 6)
  if (form === 0) {
    const N = rng.int(10, 500)
    const after = rng.chance(0.65)
    let cur = w
    for (let i = 0; i < N; i++) cur = after ? (cur + 1) % 7 : (cur + 6) % 7
    const shift = N % 7
    const idx = after ? (w + shift) % 7 : mod7(w - shift)
    ensure(idx === cur, 'day chain mismatch')
    const ans = WEEKDAYS[idx]
    const q = strQ(rng, { topic: TOPIC, stem: `If today is ${WEEKDAYS[w]}, what day will it be ${after ? `after ${N} days` : `${N} days ago`}?`.replace('what day will it be', after ? 'what day will it be' : 'what day was it'), correct: ans, wrong: WEEKDAYS.filter((x) => x !== ans), why: `${N} = ${Math.floor(N / 7)} × 7 + ${shift}, so only the remainder ${shift} matters.\n${WEEKDAYS[w]} ${after ? '+' : '−'} ${shift} = ${ans}.` })
    return withShortcut(q, ans, `Weekdays repeat every 7 days, so keep only the remainder: ${N} ÷ 7 leaves ${shift}.`, `${WEEKDAYS[w]} ${after ? '+' : '−'} ${shift} days = ${ans}.`)
  }
  if (form === 1 || form === 3) {
    const REF = [
      { p: 'the day before yesterday', o: -2 },
      { p: 'yesterday', o: -1 },
      { p: 'tomorrow', o: 1 },
      { p: 'the day after tomorrow', o: 2 },
    ]
    const r1 = rng.pick(REF)
    const r2 = form === 3 ? rng.pick(REF.filter((x) => x !== r1)) : { p: 'today', o: 0 }
    const n = rng.int(2, form === 3 ? 20 : 12)
    const after = rng.chance(0.5)
    const given = (w + r1.o + 7) % 7
    const today = mod7(given - r1.o)
    let cur = today + r2.o
    for (let i = 0; i < n; i++) cur += after ? 1 : -1
    const idx = mod7(cur)
    const ans = WEEKDAYS[idx]
    ensure(mod7(w + r2.o + (after ? n : -n)) === idx && mod7(given - r1.o) === w, 'reference day chain mismatch')
    const tense = r1.o < 0 ? 'was' : 'is'
    const stem = `If ${r1.p} ${tense} ${WEEKDAYS[given]}, what ${after ? 'will' : 'did'} the day ${after ? 'be' : 'be'} ${n} days ${after ? 'after' : 'before'} ${r2.o === 0 ? 'today' : r2.p}?`
    const shown = stem.replace(/what (will|did) the day be/, after ? 'what will the day be' : 'what was the day')
    const q = strQ(rng, { topic: TOPIC, stem: shown, correct: ans, wrong: WEEKDAYS.filter((x) => x !== ans), why: `${r1.p} ${tense} ${WEEKDAYS[given]}, so today is ${WEEKDAYS[today]}.\n${r2.o === 0 ? 'Today' : r2.p} is ${WEEKDAYS[mod7(today + r2.o)]}; ${n} days ${after ? 'after' : 'before'} that is ${n % 7} step(s) ${after ? 'forward' : 'back'}: ${ans}.` })
    const cap = (s: string): string => s[0].toUpperCase() + s.slice(1)
    return withShortcut(q, ans, `${cap(r1.p)} is ${WEEKDAYS[given]}, so today = ${WEEKDAYS[given]} ${r1.o > 0 ? '−' : '+'} ${Math.abs(r1.o)} = ${WEEKDAYS[today]}.`, r2.o === 0 ? `Starting from today (${WEEKDAYS[today]}), move ${after ? 'forward' : 'back'} ${n} mod 7 = ${n % 7}.` : `${cap(r2.p)} is ${WEEKDAYS[mod7(today + r2.o)]}; move ${after ? 'forward' : 'back'} ${n} mod 7 = ${n % 7}.`, `Answer: ${ans}.`)
  }
  const d1 = rng.int(1, 28)
  const d2 = rng.int(1, 28)
  need(d1 !== d2 && Math.abs(d1 - d2) >= 2, 'dates too close')
  const idx = mod7(w + d2 - d1)
  let cur = w
  for (let day = d1; day !== d2; day += d2 > d1 ? 1 : -1) cur = (cur + (d2 > d1 ? 1 : 6)) % 7
  ensure(cur === idx, 'date chain mismatch')
  const ans = WEEKDAYS[idx]
  const ord = (n: number): string => `${n}${n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'}`
  const q = strQ(rng, { topic: TOPIC, stem: `If the ${ord(d1)} of a month is a ${WEEKDAYS[w]}, what day of the week is the ${ord(d2)} of the same month?`, correct: ans, wrong: WEEKDAYS.filter((x) => x !== ans), why: `The dates are ${Math.abs(d2 - d1)} days apart: ${Math.abs(d2 - d1)} mod 7 = ${Math.abs(d2 - d1) % 7}.\n${WEEKDAYS[w]} ${d2 > d1 ? '+' : '−'} ${Math.abs(d2 - d1) % 7} = ${ans}.` })
  return withShortcut(q, ans, `Gap between the dates: ${Math.abs(d2 - d1)} days, and ${Math.abs(d2 - d1)} mod 7 = ${Math.abs(d2 - d1) % 7}.`, `The ${ord(d2)} is ${d2 > d1 ? 'later' : 'earlier'}: ${WEEKDAYS[w]} ${d2 > d1 ? '+' : '−'} ${Math.abs(d2 - d1) % 7} = ${ans}.`)
}

// ------------------------------------------------------------------------------------------------ centuries
function centuryDays(rng: Rng, d: MockDifficulty): Drafted {
  const form = rng.int(0, d === 'hard' ? 3 : 2)
  const lastDays = new Set<number>()
  const firstDays = new Set<number>()
  for (let c = 1; c <= 60; c++) {
    lastDays.add(dowOf(100 * c, 12, 31))
    firstDays.add(dowOf(100 * (c - 1) + 1, 1, 1))
  }
  if (form <= 1) {
    const last = form === 0
    const possible = [...(last ? lastDays : firstDays)]
    const impossible = [0, 1, 2, 3, 4, 5, 6].filter((x) => !possible.includes(x))
    ensure(possible.length === 4 && impossible.length === 3, 'century day set mismatch')
    const ruleLast = [5, 3, 1, 0].map((o) => o % 7)
    const viaRule = ruleLast.map((o) => (last ? o : (o + 1) % 7))
    ensure(viaRule.every((x) => possible.includes(x)), 'century rule mismatch')
    const correct = WEEKDAYS[rng.pick(impossible)]
    const q = strQ(rng, { topic: TOPIC, stem: `Which of the following cannot be the ${last ? 'last' : 'first'} day of a century?`, correct, wrong: possible.map((x) => WEEKDAYS[x]), why: `100, 200, 300, 400 years have 5, 3, 1, 0 odd days, so the last day of a century is a Friday, Wednesday, Monday or Sunday.${last ? '' : '\nThe first day of the next century is the day after: Saturday, Thursday, Tuesday or Monday.'}\nSo a century cannot ${last ? 'end' : 'begin'} on ${impossible.map((x) => WEEKDAYS[x]).join(', ')}.` })
    return withShortcut(q, correct, `Odd days in 100, 200, 300, 400 years: 5, 3, 1, 0.`, `The last day of a century is therefore Friday, Wednesday, Monday or Sunday (0 odd days = Sunday, 1 = Monday, …).`, last ? `Tuesday, Thursday and Saturday never occur: the answer is the one listed, ${correct}.` : `The first day is one day later: Saturday, Thursday, Tuesday or Monday, so ${impossible.map((x) => WEEKDAYS[x]).join(', ')} never occur: ${correct}.`)
  }
  const N = rng.int(1, 40)
  const last = form === 2
  const real = last ? dowOf(100 * N, 12, 31) : dowOf(100 * (N - 1) + 1, 1, 1)
  // the first day of the N-th century follows the last day of the (N − 1)-th
  const rule = last ? CENT_ODD[N % 4] : (CENT_ODD[(N - 1) % 4] + 1) % 7
  ensure(rule === real, 'century weekday mismatch')
  const ans = WEEKDAYS[real]
  const ordN = `${N}${N % 10 === 1 && N !== 11 ? 'st' : N % 10 === 2 && N !== 12 ? 'nd' : N % 10 === 3 && N !== 13 ? 'rd' : 'th'}`
  const q = strQ(rng, { topic: TOPIC, stem: `On which day of the week does the ${last ? 'last' : 'first'} day of the ${ordN} century fall? (The ${ordN} century runs from the year ${100 * (N - 1) + 1} to ${100 * N}.)`, correct: ans, wrong: WEEKDAYS.filter((x) => x !== ans), why: `${last ? `${N} centuries (${100 * N} years): ${N} mod 4 = ${N % 4}` : `${N - 1} centuries (${100 * (N - 1)} years): ${(N - 1)} mod 4 = ${(N - 1) % 4}`} gives ${last ? CENT_ODD[N % 4] : CENT_ODD[(N - 1) % 4]} odd day(s).${last ? '' : '\nThe first day of the century is one day after the last day of the previous one.'}\nThe day is ${ans}.` })
  return withShortcut(q, ans, `Odd days: 100 → 5, 200 → 3, 300 → 1, 400 → 0; the pattern repeats every 4 centuries.`, last ? `${100 * N} years = ${N} centuries; ${N} mod 4 = ${N % 4} → ${CENT_ODD[N % 4]} odd day(s).` : `${100 * (N - 1)} years = ${N - 1} centuries; ${(N - 1) % 4} → ${CENT_ODD[(N - 1) % 4]} odd day(s); the first day of the next century is one day after.`, `${last ? 'Last day' : 'First day'}: ${WEEKDAYS[rule]}${last ? '' : ` (${CENT_ODD[(N - 1) % 4]} + 1)`}.`)
}

export const CALENDAR_TEMPLATES: Tpl[] = [
  { name: 'cl2-dayofdate', gen: dayOfDate },
  { name: 'cl2-oddcount', gen: oddDaysCount },
  { name: 'cl2-leap', gen: leapYears },
  { name: 'cl2-daygiven', gen: dayOnDate },
  { name: 'cl2-monthcount', gen: weekdaysInMonth },
  { name: 'cl2-samecal', gen: repeatingCalendar },
  { name: 'cl2-relative', gen: relativeDays },
  { name: 'cl2-century', gen: centuryDays },
]
