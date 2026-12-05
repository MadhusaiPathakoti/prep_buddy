// Boats & Streams templates. The mock generators have a single boat template (`sd-boat`, four wordings); a whole chapter needs
// more variety, so these add six more. Each one builds its answer one way and checks it a second way (ensure), exactly like the
// generators in src/lib/mocks/quant, and carries its own 20-second shortcut because it knows what it asked.
import type { Rng } from '../mocks/rng'
import type { MockDifficulty, QuestionDraft } from '../mocks/types'
import { ensure, need, nq, ratioStr, strQ } from '../mocks/quant/util'
import { f as fmt, type Shortcut } from './shortcutKit'

/** A question together with the method to solve it fast. */
export type Drafted = QuestionDraft & { shortcut: Shortcut }

export interface PracticeTemplate {
  name: string
  gen: (rng: Rng, d: MockDifficulty) => Drafted | QuestionDraft
}

const TOPIC = 'speed-distance' as const
const withShortcut = (q: QuestionDraft, value: number | string, ...lines: string[]): Drafted => ({ ...q, shortcut: { value, lines } })

/** Plain facts about a boat in a stream: downstream = still + stream, upstream = still − stream. */
function direct(rng: Rng): Drafted {
  const s = rng.int(1, 8)
  const b = rng.int(s + 3, 25)
  const dn = b + s
  const up = b - s
  const form = rng.int(0, 2)
  const head = `The speed of a boat in still water is ${b} km/h and the speed of the stream is ${s} km/h.`
  if (form === 0) {
    return withShortcut(nq(rng, TOPIC, `${head} What is the downstream speed of the boat (in km/h)?`, dn, [up, b, b * s, dn + s], `Downstream = ${b} + ${s} = ${dn} km/h.`, { post: ' km/h' }), dn, `Downstream: the stream helps, so add: ${b} + ${s} = ${dn} km/h.`)
  }
  if (form === 1) {
    return withShortcut(nq(rng, TOPIC, `${head} What is the upstream speed of the boat (in km/h)?`, up, [dn, b, b + 2 * s, b - 2 * s > 0 ? b - 2 * s : up + 3], `Upstream = ${b} − ${s} = ${up} km/h.`, { post: ' km/h' }), up, `Upstream: the stream opposes, so subtract: ${b} − ${s} = ${up} km/h.`)
  }
  const t = rng.int(2, 6)
  const D = dn * t
  ensure(D / dn === t, 'direct time mismatch')
  return withShortcut(nq(rng, TOPIC, `${head} How long will the boat take to go ${D} km downstream (in hours)?`, t, [D / b, D / up, t + 1, t * 2], `Downstream speed = ${b} + ${s} = ${dn} km/h.\nTime = ${D}/${dn} = ${t} hours.`, { post: ' hours' }), t, `Downstream speed = ${b} + ${s} = ${dn} km/h.`, `Time = ${D} ÷ ${dn} = ${t} hours.`)
}

/** Time up : time down over the same distance is the inverse of the speeds. */
function timeRatio(rng: Rng): Drafted {
  const s = rng.int(1, 8)
  const b = rng.int(s + 2, 20)
  const up = b - s
  const dn = b + s
  const answer = ratioStr(dn, up)
  const q = strQ(rng, {
    topic: TOPIC,
    stem: `The speed of a boat in still water is ${b} km/h and the speed of the stream is ${s} km/h. What is the ratio of the time taken to go a certain distance upstream to the time taken to cover the same distance downstream?`,
    correct: answer,
    wrong: [ratioStr(up, dn), ratioStr(b, s), ratioStr(dn, b), ratioStr(up, b), ratioStr(b + s, s), ratioStr(b, up)],
    why: `Upstream speed = ${b} − ${s} = ${up} km/h; downstream speed = ${b} + ${s} = ${dn} km/h.\nFor the same distance time is inversely proportional to speed, so time up : time down = ${dn} : ${up} = ${answer}.`,
    none: 0,
  })
  return withShortcut(q, answer, `Same distance: time is inversely proportional to speed.`, `Up = ${b} − ${s} = ${up}, down = ${b} + ${s} = ${dn} km/h.`, `Time up : time down = down speed : up speed = ${dn} : ${up} = ${answer}.`)
}

/** Two journeys with their own times: both speeds follow, then the stream or the boat. */
function twoJourneys(rng: Rng): Drafted {
  const s = rng.int(1, 7)
  const b = rng.int(s + 3, 18)
  const dn = b + s
  const up = b - s
  const t1 = rng.int(2, 6)
  const t2 = rng.int(2, 6)
  const D1 = dn * t1
  const D2 = up * t2
  need(D1 <= 300 && D2 <= 300 && D1 !== D2, 'distances unsuitable')
  ensure(D1 / t1 === dn && D2 / t2 === up && (dn - up) / 2 === s && (dn + up) / 2 === b, 'two journeys mismatch')
  const head = `A boat goes ${D1} km downstream in ${t1} hours and ${D2} km upstream in ${t2} hours.`
  const dnLine = `Downstream speed = ${D1}/${t1} = ${dn} km/h; upstream speed = ${D2}/${t2} = ${up} km/h.`
  if (rng.chance(0.5)) {
    return withShortcut(nq(rng, TOPIC, `${head} What is the speed of the stream (in km/h)?`, s, [b, dn, up, s + 1], `${dnLine}\nStream = (${dn} − ${up})/2 = ${s} km/h.`, { post: ' km/h' }), s, dnLine, `Stream = half the difference = (${dn} − ${up})/2 = ${s} km/h.`)
  }
  return withShortcut(nq(rng, TOPIC, `${head} What is the speed of the boat in still water (in km/h)?`, b, [s, dn, up, b + 1], `${dnLine}\nStill water = (${dn} + ${up})/2 = ${b} km/h.`, { post: ' km/h' }), b, dnLine, `Still water = half the sum = (${dn} + ${up})/2 = ${b} km/h.`)
}

/** Down journey time and the still-water speed given: find the time upstream. */
function upFromDown(rng: Rng): Drafted {
  const s = rng.int(1, 7)
  const b = rng.int(s + 2, 20)
  const dn = b + s
  const up = b - s
  const t = rng.int(2, 8)
  const D = dn * t
  need(D % up === 0 && D <= 400, 'upstream time not whole')
  const T = D / up
  ensure(T * up === D, 'upstream time mismatch')
  const q = nq(rng, TOPIC, `The speed of a boat in still water is ${b} km/h. It takes ${t} hours to cover ${D} km downstream. How long will it take to cover the same ${D} km upstream (in hours)?`, T, [t, D / b, T + 1, T - 1 > 0 ? T - 1 : T + 2], `Downstream speed = ${D}/${t} = ${dn} km/h, so stream = ${dn} − ${b} = ${s} km/h.\nUpstream speed = ${b} − ${s} = ${up} km/h.\nTime = ${D}/${up} = ${T} hours.`, { post: ' hours' })
  return withShortcut(q, T, `Downstream speed = ${D}/${t} = ${dn} km/h.`, `Stream = ${dn} − ${b} = ${s} km/h, so upstream speed = ${b} − ${s} = ${up} km/h.`, `Time = ${D} ÷ ${up} = ${T} hours.`)
}

/** "Takes n times as long upstream": speeds are 1 : n, so the stream is (n − 1)/(n + 1) of the boat's speed. */
function nTimesAsLong(rng: Rng): Drafted {
  const n = rng.pick([2, 3, 4])
  const k = rng.int(1, 6)
  const b = k * (n + 1)
  const s = k * (n - 1)
  ensure(b + s === n * (b - s), 'n times mismatch')
  const q = nq(rng, TOPIC, `A boat takes ${n} times as long to go a certain distance upstream as it takes to come back downstream. If the speed of the boat in still water is ${b} km/h, what is the speed of the stream (in km/h)?`, s, [k, b / 2, b - k, s + k], `Time up = ${n} × time down, so speed up : speed down = 1 : ${n}.\nUp = ${b} − s, down = ${b} + s: ${b} + s = ${n}(${b} − s) ⇒ ${n + 1}s = ${(n - 1) * b} ⇒ s = ${s} km/h.`, { post: ' km/h' })
  return withShortcut(q, s, `${n} times the time means 1/${n} of the speed: up : down = 1 : ${n}.`, `Still water = half the sum = (1 + ${n})/2 = ${(n + 1) / 2} parts; stream = half the difference = (${n} − 1)/2 = ${(n - 1) / 2} parts.`, `Stream = ${b} × (${n} − 1)/(${n} + 1) = ${b} × ${n - 1}/${n + 1} = ${s} km/h.`)
}

/** Average speed over a there-and-back trip is (b² − s²)/b, less than the still-water speed. */
function roundTripAverage(rng: Rng): Drafted {
  const s = rng.int(1, 9)
  const b = rng.int(s + 2, 25)
  const up = b - s
  const dn = b + s
  need(((b * b - s * s) * 100) % b === 0, 'average not a clean decimal')
  const avg = (b * b - s * s) / b
  const D = up * dn
  ensure((2 * D) / (D / up + D / dn) === avg, 'round-trip average mismatch')
  const q = nq(rng, TOPIC, `The speed of a boat in still water is ${b} km/h and the speed of the stream is ${s} km/h. What is the average speed of the boat for a journey to a place and back to the starting point (in km/h)?`, avg, [b, (up + dn) / 2 - s, up, dn], `Upstream = ${up} km/h, downstream = ${dn} km/h.\nSame distance each way: average = 2 × ${up} × ${dn}/(${up} + ${dn}) = ${avg} km/h.`, { post: ' km/h' })
  return withShortcut(q, avg, `Up = ${up}, down = ${dn} km/h, same distance each way.`, `Average speed = 2xy/(x + y) = 2 × ${up} × ${dn}/${up + dn} = ${fmt(avg)} km/h.`, `Quick check: it equals (still² − stream²)/still = (${b * b} − ${s * s})/${b} = ${fmt(avg)}.`)
}

/** Up : down speed ratio and the stream: parts give the boat. */
function speedRatio(rng: Rng): Drafted {
  const [u, d] = rng.pick([[2, 3], [1, 2], [3, 5], [2, 5], [3, 4], [4, 5], [1, 3], [3, 7]])
  const s = rng.int(1, 12)
  const partsNum = 2 * s
  need(partsNum % (d - u) === 0, 'parts not whole')
  const part = partsNum / (d - u)
  need(((u + d) * part) % 2 === 0, 'still water not whole')
  const b = ((u + d) * part) / 2
  ensure(part * d - part * u === 2 * s && (part * u + part * d) / 2 === b, 'ratio-of-speeds mismatch')
  const q = nq(rng, TOPIC, `A man rows upstream and downstream at speeds in the ratio ${u} : ${d}. If the speed of the stream is ${s} km/h, what is the speed of the man in still water (in km/h)?`, b, [s * (u + d), part, b + s, (d * part)], `Upstream : downstream = ${u} : ${d}. Their difference is 2 × stream = ${2 * s} km/h = ${d - u} parts, so 1 part = ${part} km/h.\nStill water = half the sum = (${u} + ${d})/2 parts = ${b} km/h.`, { post: ' km/h' })
  return withShortcut(q, b, `Difference of the two speeds = 2 × stream: ${d} − ${u} = ${d - u} part${d - u > 1 ? 's' : ''} = ${2 * s} km/h, so 1 part = ${fmt(part)} km/h.`, `Still water = half the sum = (${u} + ${d})/2 parts = ${fmt((u + d) / 2)} × ${fmt(part)} = ${fmt(b)} km/h.`)
}

export const BOAT_TEMPLATES: PracticeTemplate[] = [
  { name: 'bs-direct', gen: (r) => direct(r) },
  { name: 'bs-timeratio', gen: (r) => timeRatio(r) },
  { name: 'bs-twojourneys', gen: (r) => twoJourneys(r) },
  { name: 'bs-upfromdown', gen: (r) => upFromDown(r) },
  { name: 'bs-ntimes', gen: (r) => nTimesAsLong(r) },
  { name: 'bs-roundtrip-average', gen: (r) => roundTripAverage(r) },
  { name: 'bs-speedratio', gen: (r) => speedRatio(r) },
]
