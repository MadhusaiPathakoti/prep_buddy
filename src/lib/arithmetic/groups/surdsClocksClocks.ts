// Clock templates: angle between the hands, how often the hands meet, the time for a given angle, faulty clocks, mirror images and
// striking clocks. Answers come from the closed-form method and are checked against a simulation of the hands.
import type { Rng } from '../../mocks/rng'
import type { MockDifficulty } from '../../mocks/types'
import { F, fadd, fdiv, fmul, fsub, ensure, need, nq, strQ, type Frac } from '../../mocks/quant/util'
import type { Drafted } from '../boats'
import { f as fmt } from '../shortcutKit'
import { TOPIC, mixed, others, pad2, withShortcut, type Tpl } from './surdsClocksUtil'

/** 12-hour clock face reading, minutes since 12:00 → "7:40". */
const face = (t: number): string => {
  const tt = ((t % 720) + 720) % 720
  return `${Math.floor(tt / 60) || 12}:${pad2(tt % 60)}`
}
/** Minutes since midnight → "7:40 PM". */
const amPm = (t: number): string => {
  const tt = ((t % 1440) + 1440) % 1440
  const h24 = Math.floor(tt / 60)
  return `${h24 % 12 || 12}:${pad2(tt % 60)} ${h24 < 12 ? 'AM' : 'PM'}`
}
const hourLabel = (h: number): string => {
  const x = ((h % 24) + 24) % 24
  return `${x % 12 || 12} ${x < 12 ? 'AM' : 'PM'}`
}

// ------------------------------------------------------------------------------------------------ the angle between the hands
function angleBetween(rng: Rng, d: MockDifficulty): Drafted {
  const kind = rng.int(0, d === 'hard' ? 3 : 2)
  let h = rng.int(1, 12)
  let m = rng.int(0, 59)
  let when = `${h}:${pad2(m)}`
  if (kind === 1) {
    m = rng.int(1, 59)
    when = `${m} minutes past ${h}`
  } else if (kind === 3) {
    const k = rng.pick([5, 10, 15, 20, 25, 35, 40, 45, 50])
    const target = rng.int(1, 12)
    h = target === 1 ? 12 : target - 1
    m = 60 - k
    when = k === 15 ? `a quarter to ${target}` : `${k} minutes to ${target}`
  }
  const raw = Math.abs(30 * h - 5.5 * m)
  const small = raw > 180 ? 360 - raw : raw
  const reflex = kind === 2
  const value = reflex ? 360 - small : small
  // simulation: where each hand points, measured clockwise from 12
  const hourPos = ((h % 12) * 30 + m * 0.5) % 360
  const minPos = m * 6
  const gap = Math.abs(hourPos - minPos)
  const simSmall = Math.min(gap, 360 - gap)
  ensure(Math.abs(simSmall - small) < 1e-9, 'clock angle mismatch')
  need(small > 0 && small < 180, 'hands overlap or opposite')
  const stem = reflex ? `What is the reflex angle between the hour hand and the minute hand of a clock at ${when}?` : `What is the angle between the hour hand and the minute hand of a clock at ${when}?`
  const wrong = [360 - value, raw, Math.abs(30 * h - 6 * m), Math.abs(30 * h - 5 * m), Math.abs(30 * h + 5.5 * m) % 360, value + 15, value - 15]
  const q = nq(rng, TOPIC, stem, value, wrong, `Angle = |30H − 5.5M| = |30 × ${h} − 5.5 × ${m}| = ${fmt(raw)}°${raw > 180 ? `; the angle between the hands is 360° − ${fmt(raw)}° = ${fmt(small)}°` : ''}${reflex ? `; the reflex angle is 360° − ${fmt(small)}° = ${fmt(value)}°` : ''}.`, { post: '°' })
  const lines = [`Angle = |30H − 5.5M| (H = hour, M = minutes): |30 × ${h} − 5.5 × ${m}| = |${30 * h} − ${fmt(5.5 * m)}| = ${fmt(raw)}°.`]
  if (raw > 180) lines.push(`More than 180°, so the angle between the hands is 360° − ${fmt(raw)}° = ${fmt(small)}°.`)
  if (reflex) lines.push(`Reflex angle = 360° − ${fmt(small)}° = ${fmt(value)}°.`)
  lines.push(`Answer: ${fmt(value)}°.`)
  return withShortcut(q, value, ...lines)
}

// ------------------------------------------------------------------------------------------------ degrees turned by a hand
function movedBy(rng: Rng): Drafted {
  const H = rng.int(0, 11)
  const M = rng.int(0, 59)
  need(H * 60 + M >= 10, 'too short')
  const hand = rng.chance(0.5) ? 'hour' : 'minute'
  const total = H * 60 + M
  const val = hand === 'hour' ? total / 2 : total * 6
  const viaHours = hand === 'hour' ? H * 30 + M * 0.5 : H * 360 + M * 6
  ensure(Math.abs(val - viaHours) < 1e-9, 'degrees turned mismatch')
  const span = `${H > 0 ? `${H} hour${H > 1 ? 's' : ''}` : ''}${H > 0 && M > 0 ? ' ' : ''}${M > 0 ? `${M} minute${M > 1 ? 's' : ''}` : ''}`
  const q = nq(rng, TOPIC, `Through how many degrees does the ${hand} hand of a clock turn in ${span}?`, val, [hand === 'hour' ? total * 6 : total / 2, total, val + 30, val - 30 > 0 ? val - 30 : val + 45, val * 2], `The ${hand} hand turns ${hand === 'hour' ? '0.5° per minute (30° per hour)' : '6° per minute (360° per hour)'}.\nIn ${total} minutes: ${total} × ${hand === 'hour' ? '0.5' : '6'} = ${fmt(val)}°.`, { post: '°' })
  return withShortcut(q, val, hand === 'hour' ? `Hour hand: 30° per hour = 0.5° per minute.` : `Minute hand: 360° per hour = 6° per minute.`, `${span} = ${total} minutes.`, hand === 'hour' ? `${total} × 0.5 = ${fmt(val)}°.` : `${total} × 6 = ${fmt(val)}°.`)
}

// ------------------------------------------------------------------------------------------------ how many times in a day
const KINDS = [
  { label: 'coincide', ds: [0], per12: 11, how: 'once every 720/11 = 65 5/11 minutes, 11 times in 12 hours' },
  { label: 'form a right angle', ds: [90, 270], per12: 22, how: 'twice in each 65 5/11 minute cycle, 22 times in 12 hours' },
  { label: 'point in exactly opposite directions', ds: [180], per12: 11, how: 'once every 65 5/11 minutes, 11 times in 12 hours' },
  { label: 'lie in a straight line', ds: [0, 180], per12: 22, how: 'coincide 11 times and are opposite 11 times, 22 in 12 hours' },
]

function countTimes(rng: Rng, d: MockDifficulty): Drafted {
  const kind = rng.pick(KINDS)
  const win = rng.int(0, d === 'hard' ? 3 : 2)
  let lo = 0
  let hi = 1440
  let where = 'in a day (24 hours)'
  let windowLine = ''
  if (win === 1) {
    hi = 720
    where = 'in 12 hours'
  } else if (win >= 2) {
    const h1 = rng.int(0, 23)
    const L = rng.int(2, win === 3 ? 11 : 8)
    lo = h1 * 60
    hi = (h1 + L) * 60
    where = `between ${hourLabel(h1)} and ${hourLabel(h1 + L)}`
    windowLine = `${L} hours = ${L * 60} min`
  }
  const between = win >= 2
  const marks = new Set(kind.ds.map((x) => (2 * x) % 720))
  // the hands are in position at whole-hour times only at 12, 3, 6 or 9 o'clock: skip questions whose end times are such moments
  if (between) need(!marks.has((11 * lo) % 720) && !marks.has((11 * hi) % 720), 'an end time is itself such a moment')
  // simulation: the minute hand gains 11/2 degrees a minute, so at u/11 minutes the gap is u/2 degrees
  let sim = 0
  const uFrom = between ? 11 * lo + 1 : 11 * lo
  const uTo = between ? 11 * hi - 1 : 11 * hi - 1
  for (let u = uFrom; u <= uTo; u++) if (marks.has(u % 720)) sim++
  // closed form: the events are at (2δ + 720k)/11 minutes
  let formula = 0
  for (const dl of kind.ds) {
    const kMin = Math.ceil((11 * lo - 2 * dl) / 720)
    const kMax = Math.ceil((11 * hi - 2 * dl) / 720) - 1
    formula += Math.max(0, kMax - kMin + 1)
  }
  ensure(sim === formula, 'hands count mismatch')
  need(sim > 0, 'no events')
  const per = (kind.per12 * (hi - lo)) / 720
  const wrong = [sim + 1, sim - 1, sim + 2, sim - 2, sim * 2, kind.per12, kind.per12 * 2]
  const q = nq(rng, TOPIC, `How many times do the hands of a clock ${kind.label} ${where}?`, sim, wrong, `The hands ${kind.label}: ${kind.how}.\n${between ? `The window is ${windowLine}, about ${fmt(per)} times; listing the exact moments inside it gives ${sim}.` : `${where === 'in 12 hours' ? '12 hours' : '24 hours'}: ${sim} times.`}`, { none: null })
  const lines = [`The hands ${kind.label}: ${kind.how}.`]
  if (between) lines.push(`Window: ${windowLine}, so about ${kind.per12} × ${L12(hi - lo)} = ${fmt(per)} times.`, `Exact: the moments are (2δ + 720k)/11 minutes after 12:00; counting the ones inside the window gives ${sim}.`)
  else if (win === 0) lines.push(`A day has two 12-hour spells: 2 × ${kind.per12} = ${sim}.`)
  else lines.push(`That is the full 12 hours: ${sim} times.`)
  return withShortcut(q, sim, ...lines)
}
const L12 = (minutes: number): string => `${minutes / 60}/12`

// ------------------------------------------------------------------------------------------------ the time for a given angle
function timeForAngle(rng: Rng, d: MockDifficulty): Drafted {
  const h = rng.int(1, 12)
  const hh = h % 12 // at 12 o'clock both hands point straight up
  const kind = rng.int(0, d === 'hard' ? 3 : 2)
  const theta = kind === 0 ? 0 : kind === 1 ? 180 : kind === 2 ? 90 : rng.pick([15, 30, 45, 60, 75, 120, 135, 150, 165])
  // minute hand must gain v = 30h ± θ (+360k) degrees on the hour hand; v = 5.5 × minutes
  const cands: { v: number; how: string }[] = []
  for (const sg of [-1, 1])
    for (let k = -3; k <= 3; k++) {
      const v = 30 * hh + sg * theta + 360 * k
      if (v > 0 && v < 330 && !cands.some((c) => c.v === v)) cands.push({ v, how: `30 × ${hh} ${sg < 0 ? '−' : '+'} ${theta}${k ? ` ${k > 0 ? '+' : '−'} ${360 * Math.abs(k)}` : ''}` })
    }
  need(cands.length > 0, 'no solution in that hour')
  cands.sort((a, b) => a.v - b.v)
  if (kind <= 1) need(cands.length === 1, 'two solutions')
  const first = cands[0]
  const m = F(2 * first.v, 11)
  // simulation: scan the hour in steps of 1/22 minute and look at the real positions of the hands
  let simJ = -1
  for (let j = 1; j < 60 * 22 && simJ < 0; j++) {
    const mm = j / 22
    const gap = Math.abs((h % 12) * 30 + mm / 2 - 6 * mm) % 360
    const ang = Math.min(gap, 360 - gap)
    if (Math.abs(ang - theta) < 1e-7) simJ = j
  }
  ensure(simJ === 4 * first.v, 'time-for-angle mismatch')
  const ans = `${mixed(m)} min past ${h}`
  const next = h % 12 + 1
  const phrase = kind === 0 ? `coincide` : kind === 1 ? `point in opposite directions` : kind === 2 ? `first be at right angles` : `first be ${theta}° apart`
  const stem = kind <= 1 ? `At what time between ${h} and ${next} o'clock will the hands of a clock ${phrase}?` : `After ${h} o'clock, at what time will the hands of a clock ${phrase}?`
  const wrongFracs: Frac[] = []
  const add = (n: number, dd: number): void => {
    if (n > 0 && n < 60 * dd) wrongFracs.push(F(n, dd))
  }
  for (const c of cands.slice(1)) add(2 * c.v, 11)
  for (const dv of [1, 2, 3, 5, 8]) {
    add(2 * (first.v + dv), 11)
    add(2 * (first.v - dv), 11)
  }
  add(30 * hh + theta, 6)
  add(Math.abs(30 * hh - theta), 6)
  add(2 * (30 * hh + theta), 11)
  add(2 * (360 - 30 * hh + theta), 11)
  const wrong = others(ans, wrongFracs.map((x) => `${mixed(x)} min past ${h}`))
  const q = strQ(rng, { topic: TOPIC, stem, correct: ans, wrong, why: `The minute hand gains 5.5° per minute on the hour hand. At ${h} o'clock the hour hand is ${30 * hh}° ahead of the minute hand.\nThe minute hand must gain ${first.v}° (= ${first.how}).\nTime = ${first.v} ÷ 5.5 = ${2 * first.v}/11 = ${mixed(m)} minutes past ${h}.` })
  return withShortcut(q, ans, `The minute hand gains 6 − 0.5 = 5.5° per minute on the hour hand.`, `At ${h} o'clock the hour hand is ${30 * hh}° ahead of the minute hand (30° per hour).`, `For ${theta === 0 ? 'overlap' : theta === 180 ? 'opposite hands' : `${theta}° apart`} the minute hand must gain ${first.how} = ${first.v}°.`, `Minutes = ${first.v} ÷ 5.5 = ${2 * first.v}/11 = ${mixed(m)}.`, `So at ${mixed(m)} min past ${h}.`)
}

// ------------------------------------------------------------------------------------------------ faulty clocks: the time it shows
function faultyShows(rng: Rng, d: MockDifficulty): Drafted {
  const gains = rng.chance(0.5)
  const sg = gains ? 1 : -1
  const word = gains ? 'gains' : 'loses'
  const form = rng.int(0, d === 'hard' ? 2 : 1)
  const tS = 60 * rng.int(5, 20) + rng.pick([0, 0, 0, 30])
  if (form === 0) {
    const g = rng.int(2, 12)
    const E = rng.int(3, 14)
    const trueNow = tS + 60 * E
    const off = sg * g * E
    const shown = trueNow + off
    let c = tS
    for (let i = 0; i < E; i++) c += 60 + sg * g
    ensure(c === shown, 'faulty clock mismatch')
    const ans = amPm(shown)
    const wrong = [trueNow - off, shown + g, shown - g, shown + 10, shown - 10, shown + 5, shown - 15, shown + 2 * g].map(amPm)
    const q = strQ(rng, { topic: TOPIC, stem: `A clock ${word} ${g} minutes every hour. It is set right at ${amPm(tS)}. What time will the clock show when the correct time is ${amPm(trueNow)}?`, correct: ans, wrong, why: `From ${amPm(tS)} to ${amPm(trueNow)} is ${E} hours.\nError = ${E} × ${g} = ${g * E} minutes ${gains ? 'fast' : 'slow'}.\nThe clock shows ${amPm(trueNow)} ${gains ? '+' : '−'} ${g * E} min = ${ans}.` })
    return withShortcut(q, ans, `Elapsed true time = ${amPm(trueNow)} − ${amPm(tS)} = ${E} hours.`, `Total error = ${E} × ${g} = ${g * E} minutes (${gains ? 'fast' : 'slow'}).`, `${amPm(trueNow)} ${gains ? '+' : '−'} ${g * E} min = ${ans}.`)
  }
  if (form === 1) {
    const g = rng.int(2, 10)
    const E = rng.int(2, 14)
    const D = E * (60 + sg * g)
    const shown = tS + D
    const trueNow = tS + 60 * E
    let elapsed = 0
    let clock = 0
    while (clock < D) {
      clock += 60 + sg * g
      elapsed += 60
    }
    ensure(clock === D && elapsed === 60 * E, 'faulty clock reading mismatch')
    const ans = amPm(trueNow)
    const wrong = [shown - 60 * E + D - 60 * E, tS + D - sg * g * E * 2, trueNow + g, trueNow - g, trueNow + 2 * g, trueNow - 10, shown - g * E].map(amPm)
    const q = strQ(rng, { topic: TOPIC, stem: `A clock ${word} ${g} minutes in every hour. It was set right at ${amPm(tS)}. Later the clock shows ${amPm(shown)}. What is the correct time?`, correct: ans, wrong, why: `In every true hour the clock runs ${60 + sg * g} minutes.\nThe clock has run ${D} minutes, which is ${D}/${60 + sg * g} = ${E} true hours.\nCorrect time = ${amPm(tS)} + ${E} hours = ${ans}.` })
    return withShortcut(q, ans, `The clock runs ${60 + sg * g} min in every true hour of 60 min.`, `Clock minutes run: ${amPm(shown)} − ${amPm(tS)} = ${D} min.`, `True hours = ${D} ÷ ${60 + sg * g} = ${E}.`, `${amPm(tS)} + ${E} h = ${ans}.`)
  }
  const gd = 2 * rng.int(3, 15)
  const E = 12 * rng.int(1, 8)
  const off = (sg * gd * E) / 24
  ensure(Number.isInteger(off), 'whole minutes')
  const trueNow = tS + 60 * E
  let c = tS
  for (let i = 0; i < E / 12; i++) c += 720 + (sg * gd) / 2
  ensure(c === trueNow + off, 'half-day simulation mismatch')
  const ans = amPm(trueNow + off)
  const wrong = [trueNow - off, trueNow + off + 10, trueNow + off - 10, trueNow + off + gd, trueNow + off - gd, trueNow + off + 5].map(amPm)
  const q = strQ(rng, { topic: TOPIC, stem: `A watch ${word} ${gd} minutes in a day (24 hours). It is set right at ${amPm(tS)}. What will it show when the correct time is ${amPm(trueNow)}, ${E} hours later?`, correct: ans, wrong, why: `Error in ${E} hours = ${gd} × ${E}/24 = ${fmt(Math.abs(off))} minutes ${gains ? 'fast' : 'slow'}.\nThe watch shows ${amPm(trueNow)} ${gains ? '+' : '−'} ${fmt(Math.abs(off))} min = ${ans}.` })
  return withShortcut(q, ans, `Rate: ${gd} min per 24 h, so in ${E} h the error is ${gd} × ${E}/24 = ${fmt(Math.abs(off))} min.`, `The watch is ${gains ? 'fast' : 'slow'}: ${amPm(trueNow)} ${gains ? '+' : '−'} ${fmt(Math.abs(off))} min = ${ans}.`)
}

// ------------------------------------------------------------------------------------------------ faulty clocks: how long, how much
function gainLoss(rng: Rng, d: MockDifficulty): Drafted {
  const form = rng.int(0, d === 'hard' ? 3 : 2)
  const gains = rng.chance(0.5)
  const word = gains ? 'gains' : 'loses'
  if (form === 0) {
    const g = rng.pick([2, 3, 4, 5, 6, 10, 12, 15, 20])
    const k = rng.pick([1, 1, 2, 3])
    const target = 60 * k
    const hours = target / g
    need(Number.isInteger(hours), 'not whole')
    let err = 0
    let hrs = 0
    while (err < target) {
      err += g
      hrs++
    }
    ensure(hrs === hours, 'gain-loss hours mismatch')
    const q = nq(rng, TOPIC, `A clock ${word} ${g} minutes every hour. After how many hours will it be exactly ${k === 1 ? 'one hour' : `${k} hours`} ${gains ? 'ahead of' : 'behind'} the correct time?`, hours, [hours * 2, hours + 1, hours - 1 || 7, target, k * g, hours / 2], `Error needed = ${target} minutes; it grows ${g} minutes each hour.\nHours = ${target}/${g} = ${hours}.`, { post: ' hours' })
    return withShortcut(q, hours, `Error needed: ${k} hour${k > 1 ? 's' : ''} = ${target} minutes.`, `Hours = ${target} ÷ ${g} = ${hours}.`)
  }
  if (form === 1) {
    const g = rng.pick([2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30])
    const hours = 720 / g
    need(Number.isInteger(hours), 'not whole')
    let err = 0
    let hrs = 0
    while (err < 720) {
      err += g
      hrs++
    }
    ensure(hrs === hours, 'correct-again mismatch')
    const inDays = hours % 24 === 0
    const ans = inDays ? hours / 24 : hours
    const q = nq(rng, TOPIC, `A clock ${word} ${g} minutes every hour and is correct at 12 noon today. After how many ${inDays ? 'days' : 'hours'} will it next show the correct time again?`, ans, [ans * 2, ans + 1, ans - 1 || 5, inDays ? hours : hours / 24, ans / 2], `A clock shows the correct time again when its error is 12 hours = 720 minutes.\nHours = 720/${g} = ${hours}${inDays ? `, which is ${hours}/24 = ${ans} days` : ''}.`, { post: inDays ? ' days' : ' hours' })
    return withShortcut(q, ans, `It is right again when the error reaches 12 hours = 720 minutes.`, `Hours = 720 ÷ ${g} = ${hours}.`, inDays ? `Days = ${hours} ÷ 24 = ${ans}.` : `Answer: ${hours} hours.`)
  }
  if (form === 2) {
    const g = rng.int(1, 12)
    const h = rng.pick([2, 3, 4, 5, 6, 8, 12])
    const days = rng.int(2, 14)
    const total = (g * 24 * days) / h
    let sim = F(0)
    for (let i = 0; i < days * 24; i++) sim = fadd(sim, F(g, h))
    ensure(sim.n * 1 === Math.round(total * sim.d), 'gain in days mismatch')
    const q = nq(rng, TOPIC, `A clock ${word} ${g} minutes in ${h} hours. How many minutes will it ${gains ? 'gain' : 'lose'} in ${days} days?`, total, [(g * days * 24) / (h * 2), g * days, g * days * h, total + g, total - g > 0 ? total - g : total + 2 * g], `${days} days = ${days * 24} hours. Rate = ${g}/${h} minutes per hour.\nTotal = ${days * 24} × ${g}/${h} = ${fmt(total)} minutes.`, { post: ' minutes' })
    return withShortcut(q, total, `${days} days = ${days} × 24 = ${days * 24} hours.`, `Per hour it ${gains ? 'gains' : 'loses'} ${g}/${h} min, so total = ${days * 24} × ${g} ÷ ${h} = ${fmt(total)} min.`)
  }
  // slow by x at one time, fast by y at a later time: when was it exactly right?
  const r = rng.int(1, 6)
  const span = rng.pick([6, 8, 9, 10, 12])
  const j = rng.int(1, span - 1)
  const slow = r * j
  const fast = r * (span - j)
  const t1 = 60 * rng.int(5, 11)
  let right = -1
  for (let hr = 0; hr <= span; hr++) if (-slow + r * hr === 0) right = hr
  ensure(right === j, 'right-time mismatch')
  const ans = amPm(t1 + 60 * j)
  const wrong = [t1 + 60 * (span - j), t1 + 60 * j + 60, t1 + 60 * j - 60, t1 + 30 * span, t1 + 60 * j + 30, t1 + 60 * Math.round((slow * span) / (slow + fast)) + 60].map(amPm)
  const q = strQ(rng, { topic: TOPIC, stem: `A clock is ${slow} minutes slow at ${amPm(t1)} and ${fast} minutes fast at ${amPm(t1 + 60 * span)} on the same day. At what time did it show the correct time?`, correct: ans, wrong, why: `In ${span} hours the error changes from ${slow} slow to ${fast} fast: a change of ${slow + fast} minutes, i.e. ${(slow + fast) / span} minutes per hour.\nIt becomes right after ${slow}/${(slow + fast) / span} = ${j} hours, i.e. at ${ans}.` })
  return withShortcut(q, ans, `Total change in error = ${slow} slow → ${fast} fast = ${slow} + ${fast} = ${slow + fast} min in ${span} hours.`, `Rate = ${slow + fast}/${span} = ${r} min per hour.`, `It is right after ${slow}/${r} = ${j} hours: ${amPm(t1)} + ${j} h = ${ans}.`)
}

// ------------------------------------------------------------------------------------------------ hands that meet every M minutes
function meetEvery(rng: Rng): Drafted {
  const M = rng.pick([62, 63, 64, 65, 66, 67, 68, 69])
  const speed = fdiv(F(720), F(11 * M)) // clock minutes per true minute
  const diff = fmul(F(1440), fsub(speed, F(1)))
  const gains = diff.n > 0
  const abs = F(Math.abs(diff.n), diff.d)
  // second way: coincidences per true day, each one 720/11 clock minutes long
  const cycles = fdiv(F(1440), F(M))
  const viaCycles = fsub(fmul(cycles, F(720, 11)), F(1440))
  ensure(viaCycles.n === diff.n && viaCycles.d === diff.d, 'meeting-interval mismatch')
  const label = (x: Frac, g: boolean): string => `${mixed(x)} min ${g ? 'gain' : 'loss'}`
  const ans = label(abs, gains)
  const other = (mm: number): Frac => {
    const s = fdiv(F(720), F(11 * mm))
    const df = fmul(F(1440), fsub(s, F(1)))
    return F(Math.abs(df.n), df.d)
  }
  const wrong = others(ans, [label(abs, !gains), label(other(M + 1), M + 1 <= 65), label(other(M - 1), M - 1 <= 65), label(other(M + 2), M + 2 <= 65), label(other(M - 2), M - 2 <= 65), label(fmul(abs, F(1, 2)), gains)])
  const q = strQ(rng, { topic: TOPIC, stem: `The minute hand and the hour hand of a faulty clock meet every ${M} minutes of correct time. How much does the clock gain or lose in 24 hours?`, correct: ans, wrong, why: `In a correct clock the hands meet every 720/11 = 65 5/11 minutes.\nHere they meet every ${M} minutes of true time, which is ${M > 65 ? 'longer' : 'shorter'}, so the clock is ${gains ? 'fast' : 'slow'}.\nError in 24 hours = 1440 × (720/11 − ${M})/${M} = ${mixed(abs)} minutes.` })
  return withShortcut(q, ans, `A correct clock: the hands meet every 720/11 = 65 5/11 min.`, `Here it takes ${M} true min: ${M > 65 ? `longer, so the clock loses` : `shorter, so the clock gains`}.`, `Error per day = 1440 × |720/11 − ${M}| ÷ ${M}.`, `= 1440 × ${mixed(F(Math.abs(720 - 11 * M), 11))} ÷ ${M} = ${mixed(abs)} min.`, `Answer: ${ans}.`)
}

// ------------------------------------------------------------------------------------------------ mirror images
function mirrorImage(rng: Rng): Drafted {
  const t = 60 * rng.int(0, 11) + rng.int(0, 59)
  const toImage = rng.chance(0.5)
  // mirror: actual time + image time = 12:00
  const image = (720 - t) % 720
  // second way, through the angles: the mirror turns an angle θ (from 12, clockwise) into 360° − θ
  const hourAng = t / 2
  const minAng = (t % 60) * 6
  const flip = (a: number): number => (((360 - a) % 360) + 360) % 360
  ensure(Math.round(flip(hourAng) * 2) % 720 === image % 720 && Math.abs(flip(minAng) / 6 - (image % 60)) < 1e-9, 'mirror image mismatch')
  need(image !== t % 720, 'the mirror image is the same time')
  const given = face(t)
  const stem = toImage ? `What time will the mirror image of a clock show if the actual time is ${given}?` : `The mirror image of a clock shows ${given}. What is the actual time?`
  const ans = face(image)
  const e = (x: number): string => face(x)
  const wrong = [e(720 - t + 60), e(720 - t - 60), e(360 - t), e(720 - t + 30), e(720 - t - 30), e(t + 360), e(720 - t + 10), e(720 - t + 20)]
  const q = strQ(rng, { topic: TOPIC, stem, correct: ans, wrong, why: `The mirror image and the actual time add up to 12:00 (or 12 hours more).\n12:00 − ${given} = ${ans}.` })
  const hh = Math.floor(t / 60)
  const m = t % 60
  const lines = [`Mirror image: actual time + image time = 12:00 (11:60 when minutes are involved).`]
  const top = m === 0 ? 12 : 11
  const rh = (((top - hh) % 12) + 12) % 12
  const rm = m === 0 ? 0 : 60 - m
  ensure(`${rh || 12}:${pad2(rm)}` === ans, 'mirror working mismatch')
  const wraps = top - hh < 0 || (top - hh === 0 && m !== 0) ? ' (counting round the 12-hour face)' : ''
  if (m === 0) lines.push(`12:00 − ${hh || 12}:00 = ${ans}${wraps}.`)
  else lines.push(`Write 12:00 as ${top}:60: ${top}:60 − ${hh}:${pad2(m)} = ${rh || 12}:${pad2(rm)}${wraps}.`)
  lines.push(`Answer: ${ans}.`)
  return withShortcut(q, ans, ...lines)
}

// ------------------------------------------------------------------------------------------------ striking clocks
function strikes(rng: Rng): Drafted {
  const form = rng.int(0, 2)
  if (form === 0) {
    const half = rng.chance(0.4)
    const day = rng.chance(0.5)
    const per12 = 78 + (half ? 12 : 0)
    const total = day ? 2 * per12 : per12
    let sim = 0
    for (let hr = 0; hr < (day ? 24 : 12); hr++) sim += hr % 12 || 12
    if (half) sim += day ? 24 : 12
    ensure(sim === total, 'strikes total mismatch')
    const q = nq(rng, TOPIC, `A clock strikes once at 1 o'clock, twice at 2 o'clock, and so on up to 12 times at 12 o'clock${half ? ', and once at every half hour' : ''}. How many times does it strike in ${day ? 'a full day (24 hours)' : '12 hours'}?`, total, [total + 12, total - 12, total / 2, day ? 78 : 156, 2 * total, total + 1], `1 + 2 + … + 12 = 12 × 13/2 = 78${half ? ', plus 12 single strikes at the half hours = ' + per12 : ''}.\n${day ? `In 24 hours: 2 × ${per12} = ${total}.` : `Total = ${total}.`}`, { none: null })
    return withShortcut(q, total, `Hourly strikes: 1 + 2 + … + 12 = 12 × 13/2 = 78.`, half ? `Half-hours add 12 single strikes: 78 + 12 = ${per12}.` : `That is the total for 12 hours.`, day ? `A day has two such spells: 2 × ${per12} = ${total}.` : `Answer: ${total}.`)
  }
  if (form === 1) {
    const h1 = rng.int(1, 8)
    const h2 = rng.int(h1 + 2, 12)
    const total = ((h1 + h2) * (h2 - h1 + 1)) / 2
    let sim = 0
    for (let h = h1; h <= h2; h++) sim += h
    ensure(sim === total, 'strikes between mismatch')
    const q = nq(rng, TOPIC, `A clock strikes the number of the hour at every o'clock. How many times does it strike from ${h1} o'clock to ${h2} o'clock, both included?`, total, [total + h1, total - h2, total + h2, total - 1, (h1 + h2) * (h2 - h1)], `It strikes ${h1} + ${h1 + 1} + … + ${h2} times: ${h2 - h1 + 1} terms, average ${(h1 + h2) / 2}.\nTotal = ${h2 - h1 + 1} × ${(h1 + h2) / 2} = ${total}.`, { none: null })
    return withShortcut(q, total, `Strikes are h1 + (h1+1) + … + h2: an arithmetic progression with ${h2 - h1 + 1} terms.`, `Sum = number of terms × (first + last)/2 = ${h2 - h1 + 1} × (${h1} + ${h2})/2.`, `= ${h2 - h1 + 1} × ${(h1 + h2) / 2} = ${total}.`)
  }
  const n = rng.int(3, 10)
  const mm = rng.int(2, 12)
  need(mm !== n, 'same number')
  const gap = rng.int(1, 6)
  const T = gap * (n - 1)
  const ans = gap * (mm - 1)
  const times = Array.from({ length: mm }, (_, i) => i * gap)
  ensure(times[mm - 1] - times[0] === ans && gap * (n - 1) === T, 'strike duration mismatch')
  const q = nq(rng, TOPIC, `A clock takes ${T} seconds to strike ${n} times. How long will it take to strike ${mm} times?`, ans, [(T * mm) / n, T + mm - n, ans + gap, ans - gap > 0 ? ans - gap : ans + 2, T * (mm - 1) / n], `${n} strikes have ${n - 1} gaps, so each gap = ${T}/${n - 1} = ${gap} seconds.\n${mm} strikes have ${mm - 1} gaps: ${mm - 1} × ${gap} = ${ans} seconds.`, { post: ' seconds' })
  return withShortcut(q, ans, `${n} strikes make ${n - 1} gaps, so one gap = ${T} ÷ ${n - 1} = ${gap} s.`, `${mm} strikes make ${mm - 1} gaps: ${mm - 1} × ${gap} = ${ans} s.`)
}

export const CLOCK_TEMPLATES: Tpl[] = [
  { name: 'ck2-angle', gen: angleBetween },
  { name: 'ck2-moved', gen: (r) => movedBy(r) },
  { name: 'ck2-count', gen: countTimes },
  { name: 'ck2-atangle', gen: timeForAngle },
  { name: 'ck2-faulty', gen: faultyShows },
  { name: 'ck2-gainloss', gen: gainLoss },
  { name: 'ck2-meetevery', gen: (r) => meetEvery(r) },
  { name: 'ck2-mirror', gen: (r) => mirrorImage(r) },
  { name: 'ck2-strikes', gen: (r) => strikes(r) },
]
