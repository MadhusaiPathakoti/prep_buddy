// Problems on Trains, Pipes & Cisterns, Races & Games. Each template here builds its answer one way, checks it a second way, and
// carries its own 20-second shortcut (like the Boats & Streams templates); the shortcut's final value is worked out by the
// shortcut's own method and compared with the real answer by scripts/verify-arithmetic.ts.
import type { ChapterGroup } from '../chapters'
import type { Drafted } from '../boats'
import type { Rng } from '../../mocks/rng'
import type { MockDifficulty, QuestionDraft } from '../../mocks/types'
import { F, ensure, fadd, fdiv, feq, fmul, fracStr, fsub, fval, lcm, need, nq, pickNames, ratioStr, strQ, terminating, type Frac } from '../../mocks/quant/util'
import { f as fmt } from '../shortcutKit'

const SD = 'speed-distance' as const
const TW = 'time-work' as const
const ws = (q: QuestionDraft, value: number | string, ...lines: string[]): Drafted => ({ ...q, shortcut: { value, lines } })
const near = (a: number, b: number) => Math.abs(a - b) < 1e-9
const toMs = (kmh: number) => (kmh * 5) / 18
const toKmh = (ms: number) => (ms * 18) / 5
const lcmAll = (xs: number[]) => xs.reduce(lcm, 1)
const plural = (n: number, w: string) => (n === 1 ? w : `${w}s`)
const minSec = (s: number) => (s >= 60 ? `${Math.floor(s / 60)} min ${s % 60 ? `${s % 60} s` : ''}`.trim() : `${s} s`)

// ================================================================================================ PROBLEMS ON TRAINS
const KMH = [36, 45, 54, 63, 72, 81, 90, 108, 126, 144]
const SIGHTS = ['an electric pole', 'a signal post', 'a tree beside the track', 'a lamp post', 'a standing man']

/** A train crossing a pole / man: time, speed in km/h, or length. */
function trPole(rng: Rng): Drafted {
  const kmh = rng.pick(KMH)
  const ms = toMs(kmh)
  const t = rng.int(5, 30)
  const L = ms * t
  need(Number.isInteger(L) && L % 5 === 0 && L >= 50 && L <= 600, 'length unsuitable')
  const sight = rng.pick(SIGHTS)
  const form = rng.int(0, 2)
  if (form === 0) {
    ensure(near((L * 18) / (5 * kmh), t), 'pole time mismatch')
    const q = nq(rng, SD, `A ${L} m long train running at ${kmh} km/h crosses ${sight}. How many seconds does it take?`, t, [L / kmh, L / (kmh * 3.6), t * 2, t + 4], `Speed = ${kmh} × 5/18 = ${fmt(ms)} m/s.\nTime = length/speed = ${L}/${fmt(ms)} = ${t} s.`, { post: ' seconds' })
    return ws(q, L / toMs(kmh), `km/h to m/s: multiply by 5/18. ${kmh} × 5/18 = ${fmt(toMs(kmh))} m/s.`, `Crossing a pole means covering only the train's own length: time = ${L} ÷ ${fmt(toMs(kmh))} = ${fmt(L / toMs(kmh))} s.`)
  }
  if (form === 1) {
    ensure(near((L / t) * 3.6, kmh), 'pole speed mismatch')
    const q = nq(rng, SD, `A ${L} m long train crosses ${sight} in ${t} seconds. What is its speed in km/h?`, kmh, [L / t, (L / t) * 5 / 18, kmh + 9, kmh - 9], `Speed = ${L}/${t} = ${fmt(ms)} m/s.\nIn km/h = ${fmt(ms)} × 18/5 = ${kmh} km/h.`, { post: ' km/h' })
    return ws(q, toKmh(L / t), `Speed = length ÷ time = ${L} ÷ ${t} = ${fmt(L / t)} m/s.`, `m/s to km/h: multiply by 18/5. ${fmt(L / t)} × 18/5 = ${fmt(toKmh(L / t))} km/h.`)
  }
  ensure(near(ms * t, L), 'pole length mismatch')
  const q = nq(rng, SD, `A train running at ${kmh} km/h crosses ${sight} in ${t} seconds. What is the length of the train (in metres)?`, L, [kmh * t, (kmh * t) / 3.6 + 10, L + 25, L - 25 > 0 ? L - 25 : L + 50], `Speed = ${kmh} × 5/18 = ${fmt(ms)} m/s.\nLength = speed × time = ${fmt(ms)} × ${t} = ${L} m.`, { post: ' m' })
  return ws(q, toMs(kmh) * t, `${kmh} km/h × 5/18 = ${fmt(toMs(kmh))} m/s.`, `Length = speed × time = ${fmt(toMs(kmh))} × ${t} = ${fmt(toMs(kmh) * t)} m.`)
}

/** Unit conversions: km/h ↔ m/s and the distance covered in a given time. */
function trConv(rng: Rng): Drafted {
  const form = rng.int(0, 3)
  if (form === 0) {
    const kmh = rng.pick([18, 27, 36, 45, 54, 63, 72, 81, 90, 99, 108, 126, 144])
    const ms = toMs(kmh)
    ensure(near(ms * 3.6, kmh), 'km/h to m/s mismatch')
    const q = nq(rng, SD, `The speed of a train is ${kmh} km/h. What is its speed in m/s?`, ms, [kmh * 3.6, kmh / 3, ms + 2.5, ms - 2.5 > 0 ? ms - 2.5 : ms + 5], `1 km/h = 5/18 m/s.\n${kmh} × 5/18 = ${fmt(ms)} m/s.`, { post: ' m/s' })
    return ws(q, (kmh * 5) / 18, `km/h to m/s: multiply by 5/18 (or divide by 3.6).`, `${kmh} × 5/18 = ${fmt((kmh * 5) / 18)} m/s.`)
  }
  if (form === 1) {
    const ms = rng.pick([5, 10, 12.5, 15, 17.5, 20, 25, 30, 35, 40])
    const kmh = toKmh(ms)
    ensure(near(kmh / 3.6, ms), 'm/s to km/h mismatch')
    const q = nq(rng, SD, `A train covers ${fmt(ms)} metres every second. What is its speed in km/h?`, kmh, [ms * 5 / 18, ms * 3, ms * 3.6 + 9, ms * 3.6 - 9 > 0 ? ms * 3.6 - 9 : ms * 3.6 + 18], `1 m/s = 18/5 km/h.\n${fmt(ms)} × 18/5 = ${fmt(kmh)} km/h.`, { post: ' km/h' })
    return ws(q, (ms * 18) / 5, `m/s to km/h: multiply by 18/5 (or by 3.6).`, `${fmt(ms)} × 18/5 = ${fmt((ms * 18) / 5)} km/h.`)
  }
  if (form === 2) {
    const kmh = rng.pick(KMH)
    const secs = rng.pick([6, 8, 10, 12, 15, 20, 24, 30, 40, 50])
    const dist = toMs(kmh) * secs
    need(Number.isInteger(dist), 'distance not whole')
    ensure(near((kmh * 1000 * secs) / 3600, dist), 'distance mismatch')
    const q = nq(rng, SD, `A train runs at ${kmh} km/h. How many metres does it cover in ${secs} seconds?`, dist, [kmh * secs, dist * 2, dist / 2, (kmh * secs) / 3.6 + 10], `Speed = ${kmh} × 5/18 = ${fmt(toMs(kmh))} m/s.\nDistance = ${fmt(toMs(kmh))} × ${secs} = ${dist} m.`, { post: ' m' })
    return ws(q, toMs(kmh) * secs, `Convert first: ${kmh} × 5/18 = ${fmt(toMs(kmh))} m/s.`, `Distance = speed × time = ${fmt(toMs(kmh))} × ${secs} = ${fmt(toMs(kmh) * secs)} m.`)
  }
  const ms = rng.pick([10, 15, 20, 25, 30])
  const mins = rng.pick([2, 5, 10, 20, 25])
  const km = (ms * 60 * mins) / 1000
  need(Math.abs(km * 10 - Math.round(km * 10)) < 1e-9, 'distance not a clean decimal')
  ensure(near((km * 1000) / (mins * 60), ms), 'm/s mismatch')
  const q = nq(rng, SD, `A train covers ${fmt(km)} km in ${mins} minutes. What is its speed in m/s?`, ms, [km / mins, (km * 1000) / mins, ms * 3.6, ms + 5], `Distance = ${fmt(km)} km = ${fmt(km * 1000)} m; time = ${mins} min = ${mins * 60} s.\nSpeed = ${fmt(km * 1000)}/${mins * 60} = ${ms} m/s.`, { post: ' m/s' })
  return ws(q, (km * 1000) / (mins * 60), `Distance in metres: ${fmt(km)} km = ${fmt(km * 1000)} m. Time in seconds: ${mins} min = ${mins * 60} s.`, `Speed = ${fmt(km * 1000)} ÷ ${mins * 60} = ${fmt((km * 1000) / (mins * 60))} m/s.`)
}

/** Crossing a bridge or tunnel: time, bridge length, speed, or the time spent completely inside a tunnel. */
function trBridge(rng: Rng): Drafted {
  const kmh = rng.pick(KMH)
  const ms = toMs(kmh)
  const L = rng.int(5, 40) * 10
  const what = rng.pick(['bridge', 'tunnel'])
  const form = rng.int(0, 3)
  if (form === 2) {
    const tIn = rng.int(5, 30)
    const T = L + ms * tIn
    need(Number.isInteger(T) && T % 10 === 0 && T <= 1500, 'tunnel unsuitable')
    ensure(near((T - L) / ms, tIn), 'inside time mismatch')
    const q = nq(rng, SD, `A ${L} m long train running at ${kmh} km/h enters a ${T} m long tunnel. For how many seconds is the whole train inside the tunnel?`, tIn, [(T + L) / ms, T / ms, tIn + L / ms, tIn * 2], `Speed = ${kmh} × 5/18 = ${fmt(ms)} m/s.\nThe train is completely inside from the moment its rear enters to the moment its front leaves: distance = ${T} − ${L} = ${T - L} m.\nTime = ${T - L}/${fmt(ms)} = ${tIn} s.`, { post: ' seconds' })
    return ws(q, (T - L) / toMs(kmh), `Speed = ${kmh} × 5/18 = ${fmt(toMs(kmh))} m/s.`, `Completely inside = tunnel − train (not the sum): ${T} − ${L} = ${T - L} m.`, `Time = ${T - L} ÷ ${fmt(toMs(kmh))} = ${fmt((T - L) / toMs(kmh))} s.`)
  }
  const t = rng.int(10, 60)
  const total = ms * t
  const B = total - L
  need(Number.isInteger(total) && total % 10 === 0 && B >= 50 && B % 10 === 0 && B <= 1200, 'bridge unsuitable')
  if (form === 0) {
    ensure(near(((L + B) * 18) / (5 * kmh), t), 'bridge time mismatch')
    const q = nq(rng, SD, `A ${L} m long train running at ${kmh} km/h crosses a ${B} m long ${what}. How many seconds does it take?`, t, [B / ms, L / ms, (L + B) / kmh, t + 5], `Speed = ${kmh} × 5/18 = ${fmt(ms)} m/s.\nDistance = ${L} + ${B} = ${L + B} m.\nTime = ${L + B}/${fmt(ms)} = ${t} s.`, { post: ' seconds' })
    return ws(q, (L + B) / toMs(kmh), `Total distance = train + ${what} = ${L} + ${B} = ${L + B} m.`, `Speed = ${kmh} × 5/18 = ${fmt(toMs(kmh))} m/s, so time = ${L + B} ÷ ${fmt(toMs(kmh))} = ${fmt((L + B) / toMs(kmh))} s.`)
  }
  if (form === 1) {
    ensure(near(ms * t - L, B), 'bridge length mismatch')
    const q = nq(rng, SD, `A ${L} m long train running at ${kmh} km/h takes ${t} seconds to cross a ${what}. What is the length of the ${what} (in metres)?`, B, [ms * t, L + B, B + 50, B - 50 > 0 ? B - 50 : B + 100], `Speed = ${kmh} × 5/18 = ${fmt(ms)} m/s.\nDistance in ${t} s = ${fmt(ms)} × ${t} = ${total} m = train + ${what}.\n${what[0].toUpperCase()}${what.slice(1)} = ${total} − ${L} = ${B} m.`, { post: ' m' })
    return ws(q, toMs(kmh) * t - L, `Speed = ${kmh} × 5/18 = ${fmt(toMs(kmh))} m/s.`, `Distance covered = ${fmt(toMs(kmh))} × ${t} = ${fmt(toMs(kmh) * t)} m, and that is train + ${what}.`, `${what[0].toUpperCase()}${what.slice(1)} = ${fmt(toMs(kmh) * t)} − ${L} = ${fmt(toMs(kmh) * t - L)} m.`)
  }
  ensure(near((((L + B) / t) * 18) / 5, kmh), 'bridge speed mismatch')
  const q = nq(rng, SD, `A ${L} m long train crosses a ${B} m long ${what} in ${t} seconds. What is the speed of the train in km/h?`, kmh, [(L + B) / t, B / t * 3.6, kmh + 9, kmh - 9 > 0 ? kmh - 9 : kmh + 18], `Distance = ${L} + ${B} = ${L + B} m in ${t} s.\nSpeed = ${L + B}/${t} = ${fmt(ms)} m/s = ${fmt(ms)} × 18/5 = ${kmh} km/h.`, { post: ' km/h' })
  return ws(q, toKmh((L + B) / t), `Distance = ${L} + ${B} = ${L + B} m, so speed = ${L + B} ÷ ${t} = ${fmt((L + B) / t)} m/s.`, `m/s to km/h: × 18/5 = ${fmt((L + B) / t)} × 18/5 = ${fmt(toKmh((L + B) / t))} km/h.`)
}

/** Train passing a man who walks or runs along the track, in the same or the opposite direction. */
function trMan(rng: Rng): Drafted {
  const sameDir = rng.chance(0.5)
  const v = rng.pick([54, 63, 72, 81, 90, 99, 108, 126])
  const u = rng.pick([9, 18, 27, 36])
  need(!sameDir || u < v, 'man faster than train')
  const rel = sameDir ? v - u : v + u
  const relMs = toMs(rel)
  const t = rng.int(6, 30)
  const L = relMs * t
  need(Number.isInteger(L) && L % 5 === 0 && L >= 50 && L <= 600, 'length unsuitable')
  const verb = u <= 9 ? 'walking' : u <= 18 ? 'running' : 'cycling'
  const where = sameDir ? 'in the same direction as the train' : 'in the direction opposite to the train'
  const sign = sameDir ? '−' : '+'
  const word = sameDir ? 'same direction: subtract the speeds' : 'opposite directions: add the speeds'
  const otherRel = sameDir ? v + u : v - u
  const form = rng.int(0, 2)
  const relWhy = `Relative speed = ${v} ${sign} ${u} = ${rel} km/h = ${rel} × 5/18 = ${fmt(relMs)} m/s.`
  if (form === 0) {
    ensure(near(((L * 18) / 5) / rel, t), 'man time mismatch')
    const q = nq(rng, SD, `A ${L} m long train running at ${v} km/h passes a man ${verb} at ${u} km/h ${where}. In how many seconds does it pass him?`, t, [(L * 18) / (5 * otherRel), L / toMs(v), t + 3, t * 2], `${relWhy}\nThe train must cover its own length relative to the man: time = ${L}/${fmt(relMs)} = ${t} s.`, { post: ' seconds' })
    return ws(q, L / toMs(rel), `${word[0].toUpperCase()}${word.slice(1)}: ${v} ${sign} ${u} = ${rel} km/h.`, `In m/s: ${rel} × 5/18 = ${fmt(toMs(rel))} m/s.`, `Time = length ÷ relative speed = ${L} ÷ ${fmt(toMs(rel))} = ${fmt(L / toMs(rel))} s.`)
  }
  if (form === 1) {
    ensure(near(relMs * t, L), 'man length mismatch')
    const q = nq(rng, SD, `A train running at ${v} km/h passes a man ${verb} at ${u} km/h ${where} in ${t} seconds. What is the length of the train (in metres)?`, L, [toMs(v) * t, toMs(otherRel) * t, L + 20, L - 20 > 0 ? L - 20 : L + 40], `${relWhy}\nLength = relative speed × time = ${fmt(relMs)} × ${t} = ${L} m.`, { post: ' m' })
    return ws(q, toMs(rel) * t, `${word[0].toUpperCase()}${word.slice(1)}: ${v} ${sign} ${u} = ${rel} km/h.`, `In m/s: ${rel} × 5/18 = ${fmt(toMs(rel))} m/s.`, `Length = ${fmt(toMs(rel))} × ${t} = ${fmt(toMs(rel) * t)} m.`)
  }
  const relNeeded = toKmh(L / t)
  const uCalc = sameDir ? v - relNeeded : relNeeded - v
  ensure(near(uCalc, u), 'man speed mismatch')
  const q = nq(rng, SD, `A ${L} m long train running at ${v} km/h passes a man ${where.replace('in the', 'moving in the')} in ${t} seconds. What is the speed of the man (in km/h)?`, u, [toKmh(L / t), v - u, v + u, u + 9], `Relative speed = ${L}/${t} = ${fmt(L / t)} m/s = ${fmt(L / t)} × 18/5 = ${rel} km/h.\nMan's speed = ${sameDir ? `${v} − ${rel}` : `${rel} − ${v}`} = ${u} km/h.`, { post: ' km/h' })
  return ws(q, uCalc, `Relative speed = ${L} ÷ ${t} = ${fmt(L / t)} m/s = ${fmt(toKmh(L / t))} km/h.`, `${sameDir ? 'Same direction, so relative = train − man: man = train − relative' : 'Opposite directions, so relative = train + man: man = relative − train'}.`, `Man = ${sameDir ? `${v} − ${fmt(relNeeded)}` : `${fmt(relNeeded)} − ${v}`} = ${fmt(uCalc)} km/h.`)
}

/** A person sitting in one train watching another pass: speeds, time or length of the passing train. */
function trPassInTrain(rng: Rng): Drafted {
  const sameDir = rng.chance(0.5)
  const v1 = rng.pick([54, 63, 72, 81, 90, 99, 108, 126, 144])
  const v2 = rng.pick([27, 36, 45, 54, 63, 72, 81, 90])
  need(!sameDir || v1 > v2, 'faster train must be the first')
  const rel = sameDir ? v1 - v2 : v1 + v2
  const relMs = toMs(rel)
  const t = rng.int(6, 30)
  const L1 = relMs * t
  need(Number.isInteger(L1) && L1 % 5 === 0 && L1 >= 60 && L1 <= 500, 'length unsuitable')
  const L2 = rng.int(6, 30) * 10
  const op = sameDir ? '−' : '+'
  const relWhy = `Relative speed = ${v1} ${op} ${v2} = ${rel} km/h = ${fmt(relMs)} m/s.`
  const form = rng.int(0, 2)
  if (form === 0) {
    ensure(near((L1 * 18) / (5 * rel), t), 'pass time mismatch')
    const q = nq(rng, SD, `A ${L1} m long train running at ${v1} km/h ${sameDir ? 'overtakes' : 'crosses'} another train, ${L2} m long, running at ${v2} km/h on a parallel track ${sameDir ? 'in the same direction' : 'in the opposite direction'}. How many seconds does the first train take to pass a man sitting in the other train?`, t, [((L1 + L2) * 18) / (5 * rel), (L1 * 18) / (5 * (sameDir ? v1 + v2 : v1 - v2)), t + 4, L1 / toMs(v1)], `${relWhy}\nA man in the other train is a point, so only the first train's length matters (${L2} m is not needed).\nTime = ${L1}/${fmt(relMs)} = ${t} s.`, { post: ' seconds' })
    return ws(q, L1 / toMs(rel), `A man is a point: only the passing train's length ${L1} m counts, the ${L2} m is a distraction.`, `${sameDir ? 'Same direction' : 'Opposite directions'}: ${v1} ${op} ${v2} = ${rel} km/h = ${fmt(toMs(rel))} m/s.`, `Time = ${L1} ÷ ${fmt(toMs(rel))} = ${fmt(L1 / toMs(rel))} s.`)
  }
  if (form === 1) {
    const rK = toKmh(L1 / t)
    const v1Calc = sameDir ? rK + v2 : rK - v2
    ensure(near(v1Calc, v1), 'passing train speed mismatch')
    const q = nq(rng, SD, `A man sitting in a train travelling at ${v2} km/h sees a ${L1} m long goods train ${sameDir ? 'overtake his train' : 'coming from the opposite direction'} and pass him in ${t} seconds. What is the speed of the goods train (in km/h)?`, v1, [rK, sameDir ? rK - v2 : rK + v2, v1 + 9, v1 - 9 > 0 ? v1 - 9 : v1 + 18], `Relative speed = ${L1}/${t} = ${fmt(L1 / t)} m/s = ${fmt(rK)} km/h.\nGoods train = ${sameDir ? `${fmt(rK)} + ${v2}` : `${fmt(rK)} − ${v2}`} = ${v1} km/h.`, { post: ' km/h' })
    return ws(q, v1Calc, `Relative speed = ${L1} ÷ ${t} = ${fmt(L1 / t)} m/s; × 18/5 = ${fmt(rK)} km/h.`, `${sameDir ? 'Same direction, relative = goods − man\'s train: goods = relative + man\'s train' : 'Opposite, relative = sum of speeds: goods = relative − man\'s train'}.`, `Goods train = ${fmt(rK)} ${sameDir ? '+' : '−'} ${v2} = ${fmt(v1Calc)} km/h.`)
  }
  ensure(near(relMs * t, L1), 'passing train length mismatch')
  const q = nq(rng, SD, `A man sitting in a train running at ${v2} km/h notices that a goods train running at ${v1} km/h ${sameDir ? 'in the same direction overtakes his train' : 'in the opposite direction'} and takes ${t} seconds to pass him. What is the length of the goods train (in metres)?`, L1, [toMs(v1) * t, toMs(sameDir ? v1 + v2 : v1 - v2) * t, L1 + 30, L1 - 30 > 0 ? L1 - 30 : L1 + 60], `${relWhy}\nLength = ${fmt(relMs)} × ${t} = ${L1} m.`, { post: ' m' })
  return ws(q, toMs(rel) * t, `${sameDir ? 'Same direction: subtract' : 'Opposite directions: add'} the speeds: ${v1} ${op} ${v2} = ${rel} km/h.`, `In m/s: ${rel} × 5/18 = ${fmt(toMs(rel))} m/s.`, `Length = relative speed × time = ${fmt(toMs(rel))} × ${t} = ${fmt(toMs(rel) * t)} m.`)
}

/** Same train over two bridges: speed (and then length) follow from the difference. */
function trTwoBridges(rng: Rng): Drafted {
  const ms = rng.pick([10, 12.5, 15, 17.5, 20, 25, 30])
  const kmh = toKmh(ms)
  const L = rng.int(10, 40) * 10
  const t1 = rng.int(8, 20)
  const t2 = t1 + rng.int(4, 16)
  const B1 = ms * t1 - L
  const B2 = ms * t2 - L
  need(Number.isInteger(B1) && Number.isInteger(B2) && B1 >= 50 && B1 % 10 === 0 && B2 % 10 === 0 && B2 <= 1500, 'bridges unsuitable')
  const vCalc = (B2 - B1) / (t2 - t1)
  ensure(near(vCalc, ms) && near(vCalc * t1 - B1, L), 'two bridges mismatch')
  const head = `A train crosses a ${B1} m long bridge in ${t1} seconds and a ${B2} m long bridge in ${t2} seconds.`
  const why = `The extra ${B2 - B1} m of bridge takes the extra ${t2 - t1} s, so speed = ${B2 - B1}/${t2 - t1} = ${fmt(ms)} m/s.`
  if (rng.chance(0.5)) {
    const q = nq(rng, SD, `${head} What is the speed of the train in km/h?`, kmh, [ms, (B1 + B2) / (t1 + t2) * 3.6, kmh + 9, kmh - 9 > 0 ? kmh - 9 : kmh + 18], `${why}\nIn km/h = ${fmt(ms)} × 18/5 = ${kmh} km/h.`, { post: ' km/h' })
    return ws(q, toKmh(vCalc), `Subtract the two crossings: the train's length cancels. Extra distance ${B2} − ${B1} = ${B2 - B1} m, extra time ${t2} − ${t1} = ${t2 - t1} s.`, `Speed = ${B2 - B1} ÷ ${t2 - t1} = ${fmt(vCalc)} m/s.`, `× 18/5 = ${fmt(toKmh(vCalc))} km/h.`)
  }
  const q = nq(rng, SD, `${head} What is the length of the train (in metres)?`, L, [ms * t1, B1 + B2, L + 20, L - 20 > 0 ? L - 20 : L + 40], `${why}\nLength = ${fmt(ms)} × ${t1} − ${B1} = ${ms * t1} − ${B1} = ${L} m.`, { post: ' m' })
  return ws(q, vCalc * t1 - B1, `Speed from the difference: (${B2} − ${B1}) ÷ (${t2} − ${t1}) = ${fmt(vCalc)} m/s.`, `First crossing: train + ${B1} = ${fmt(vCalc)} × ${t1} = ${fmt(vCalc * t1)} m.`, `Train = ${fmt(vCalc * t1)} − ${B1} = ${fmt(vCalc * t1 - B1)} m.`)
}

/** Two trains of equal length with their pole-crossing times: crossing time is 2·t1·t2/(t1 ± t2). */
function trEqual(rng: Rng): Drafted {
  const t1 = rng.int(6, 40)
  const t2 = rng.int(6, 40)
  need(t1 < t2, 'order')
  const opposite = rng.chance(0.5)
  const rel = opposite ? t1 + t2 : t2 - t1
  const time = F(2 * t1 * t2, rel)
  need(terminating(time, 2) && fval(time) >= 2 && fval(time) <= 200, 'crossing time unsuitable')
  // second method: speeds are L/t1 and L/t2 (take L = t1·t2), crossing needs 2L
  const L = t1 * t2
  const v1 = F(L, t1)
  const v2 = F(L, t2)
  const second = fdiv(F(2 * L), opposite ? fadd(v1, v2) : fsub(v1, v2))
  ensure(feq(second, time), 'equal-length crossing mismatch')
  const ans = fval(time)
  const dir = opposite ? 'in opposite directions' : 'in the same direction'
  const q = nq(rng, SD, `Two trains of equal length take ${t1} seconds and ${t2} seconds respectively to cross a telegraph pole. If they run on parallel tracks ${dir}, in how many seconds will they cross each other?`, time, [(t1 + t2) / 2, opposite ? (2 * t1 * t2) / (t2 - t1) : (2 * t1 * t2) / (t1 + t2), (t1 * t2) / (t1 + t2), t1 + t2], `Let each train be L long: speeds are L/${t1} and L/${t2}.\nCrossing needs 2L at relative speed ${opposite ? 'L/' + t1 + ' + L/' + t2 : 'L/' + t1 + ' − L/' + t2}.\nTime = 2 × ${t1} × ${t2}/(${t1} ${opposite ? '+' : '−'} ${t2}) = ${fmt(ans)} s.`, { post: ' seconds' })
  return ws(q, (2 * t1 * t2) / rel, `Equal lengths: speeds are inversely proportional to the pole times, and the crossing distance is 2L.`, `${opposite ? 'Opposite' : 'Same'} direction: time = 2 × t1 × t2 ÷ (t1 ${opposite ? '+' : '−'} t2).`, `= 2 × ${t1} × ${t2} ÷ ${rel} = ${fmt((2 * t1 * t2) / rel)} s.`)
}

/** Two trains meeting and then reaching the far stations: speeds are in the ratio of the square roots of the later times. */
function trSqrt(rng: Rng): Drafted {
  const a = rng.int(2, 10)
  const b = rng.int(2, 10)
  need(a !== b, 'equal times')
  const tA = a * a
  const tB = b * b
  const unit = rng.pick(['hours', 'minutes'])
  const g = ((x: number, y: number): number => {
    while (y) [x, y] = [y, x % y]
    return x
  })(a, b)
  const p = b / g
  const q0 = a / g
  // second method: speeds b and a, meeting time T = a·b (units), each covers the other's share afterwards
  const T = a * b
  ensure((a * T) / b === tA && (b * T) / a === tB, 'sqrt ratio mismatch')
  const head = `Two trains start at the same time from stations X and Y and run towards each other. After they meet, the train from X takes ${tA} ${unit} to reach Y and the train from Y takes ${tB} ${unit} to reach X.`
  const nm = `Speeds are in the ratio √(time of the other) : √(own time).`
  if (rng.chance(0.5)) {
    const ans = ratioStr(b, a)
    const rq = strQ(rng, {
      topic: SD,
      stem: `${head} What is the ratio of the speed of the train from X to that of the train from Y?`,
      correct: ans,
      wrong: [ratioStr(a, b), ratioStr(tA, tB), ratioStr(tB, tA), ratioStr(b + 1, a), ratioStr(b, a + 1), ratioStr(b + a, a), ratioStr(a + b, b), ratioStr(b * 2, a + 1)],
      why: `After meeting, the time each takes is inversely proportional to its speed squared, so (speed X)/(speed Y) = √${tB}/√${tA} = ${b}/${a}.\nRatio = ${ans}.`,
    })
    return ws(rq, ratioStr(Math.sqrt(tB), Math.sqrt(tA)), `${nm}`, `Speed of X : speed of Y = √${tB} : √${tA} = ${b} : ${a}.`, `Reduce the ratio: ${b} : ${a} = ${ans}.`)
  }
  const m = rng.int(2, 9) * (rng.chance(0.5) ? 5 : 4)
  const sX = p * m
  const sY = q0 * m
  need(sX <= 150 && sY <= 150, 'speeds too large')
  const sq = nq(rng, SD, `${head} If the speed of the train from X is ${sX} km/h, what is the speed of the train from Y (in km/h)?`, sY, [(sX * tA) / tB, (sX * tB) / tA, sX + 10, sY + 5], `Speed X : speed Y = √${tB} : √${tA} = ${b} : ${a} = ${p} : ${q0}.\nSpeed of Y = ${sX} × ${q0}/${p} = ${sY} km/h.`, { post: ' km/h' })
  return ws(sq, (sX * Math.sqrt(tA)) / Math.sqrt(tB), `Speed X : speed Y = √${tB} : √${tA} = ${b} : ${a}${p === b ? '' : ` = ${p} : ${q0}`}.`, `${p} parts = ${sX} km/h, so 1 part = ${fmt(sX / p)} km/h.`, `Speed of Y = ${q0} × ${fmt(sX / p)} = ${fmt(q0 * (sX / p))} km/h.`)
}

/** Running time with and without halts. */
function trStoppage(rng: Rng): Drafted {
  const v = rng.pick([36, 40, 45, 48, 50, 54, 60, 72, 75, 80, 90])
  const s = rng.pick([5, 6, 8, 10, 12, 15, 18, 20])
  const v2 = (v * (60 - s)) / 60
  need(Number.isInteger(v2) && v2 >= 10, 'speeds unsuitable')
  ensure(near(60 * (1 - v2 / v), s) && near((v2 / v) * 60 + s, 60), 'stoppage mismatch')
  const form = rng.int(0, 2)
  if (form === 0) {
    const q = nq(rng, SD, `Excluding stoppages the speed of a train is ${v} km/h and including stoppages it is ${v2} km/h. For how many minutes per hour does the train stop?`, s, [v - v2, (v2 * 60) / v, 60 - s, (v - v2) * 2], `In 1 hour with halts the train covers ${v2} km; at ${v} km/h that distance takes ${v2}/${v} h = ${(60 * v2) / v} min.\nStoppage = 60 − ${(60 * v2) / v} = ${s} min per hour.`, { post: ' minutes' })
    return ws(q, (60 * (v - v2)) / v, `Speed lost = ${v} − ${v2} = ${v - v2} km/h: that is the distance it would have covered while halted.`, `Time to cover ${v - v2} km at ${v} km/h = ${v - v2}/${v} h = ${fmt((60 * (v - v2)) / v)} min.`, `So it stops ${fmt((60 * (v - v2)) / v)} minutes per hour.`)
  }
  if (form === 1) {
    const q = nq(rng, SD, `Excluding stoppages the speed of a train is ${v} km/h. It stops for ${s} minutes every hour. What is its average speed including stoppages (in km/h)?`, v2, [v - s, v - (v * s) / 100, (v * s) / 60, v2 + 5], `The train runs only ${60 - s} minutes of every hour.\nDistance per hour = ${v} × ${60 - s}/60 = ${v2} km.\nSpeed including stoppages = ${v2} km/h.`, { post: ' km/h' })
    return ws(q, (v * (60 - s)) / 60, `Running time per hour = 60 − ${s} = ${60 - s} min = ${fmt((60 - s) / 60)} of an hour.`, `Speed including stops = ${v} × ${60 - s}/60 = ${fmt((v * (60 - s)) / 60)} km/h.`)
  }
  const q = nq(rng, SD, `Including stoppages the speed of a train is ${v2} km/h. It stops for ${s} minutes every hour. What is its speed excluding stoppages (in km/h)?`, v, [v2 + s, v2 + (v2 * s) / 100, (v2 * 60) / (60 + s), v + 10], `The train runs only ${60 - s} minutes of every hour and covers ${v2} km in that time.\nSpeed while running = ${v2} × 60/${60 - s} = ${v} km/h.`, { post: ' km/h' })
  return ws(q, (v2 * 60) / (60 - s), `Running time per hour = 60 − ${s} = ${60 - s} min.`, `${v2} km in ${60 - s} min, so in 60 min: ${v2} × 60/${60 - s} = ${fmt((v2 * 60) / (60 - s))} km/h.`)
}

/** Two stations, two trains starting at different times. */
function trMeet(rng: Rng): Drafted {
  const v1 = rng.int(8, 16) * 5
  const v2 = rng.int(8, 16) * 5
  const h = rng.int(1, 2)
  const x = rng.int(2, 6)
  const D = (v1 + v2) * x + v1 * h
  need(D <= 1500 && v1 !== v2, 'distance unsuitable')
  const gap = D - v1 * h
  ensure(near(gap / (v1 + v2), x), 'meeting time mismatch')
  const head = `Two stations A and B are ${D} km apart. A train leaves A for B at ${v1} km/h. ${h} ${plural(h, 'hour')} later another train leaves B for A at ${v2} km/h.`
  const form = rng.int(0, 2)
  if (form === 0) {
    const q = nq(rng, SD, `${head} How many hours after the second train starts will they meet?`, x, [D / (v1 + v2), x + h, (D - v2 * h) / (v1 + v2), x - 1 > 0 ? x - 1 : x + 2], `In ${h} ${plural(h, 'hour')} the first train covers ${v1 * h} km, so the gap is ${D} − ${v1 * h} = ${gap} km.\nThey close it at ${v1} + ${v2} = ${v1 + v2} km/h: time = ${gap}/${v1 + v2} = ${x} hours.`, { post: ' hours' })
    return ws(q, gap / (v1 + v2), `Head start: ${v1} × ${h} = ${v1 * h} km, so the gap when the second train starts is ${D} − ${v1 * h} = ${gap} km.`, `Closing speed = ${v1} + ${v2} = ${v1 + v2} km/h.`, `Time = ${gap} ÷ ${v1 + v2} = ${fmt(gap / (v1 + v2))} hours after the second train starts.`)
  }
  if (form === 1) {
    const dist = v1 * (h + x)
    ensure(near(D - v2 * x, dist), 'meeting point mismatch')
    const q = nq(rng, SD, `${head} At what distance from A will they meet (in km)?`, dist, [v1 * x, v2 * x, D - dist + v1, dist + v1], `Gap when the second train starts = ${D} − ${v1 * h} = ${gap} km; they meet ${x} hours later.\nThe first train has run ${h + x} hours in all: ${v1} × ${h + x} = ${dist} km from A.`, { post: ' km' })
    return ws(q, v1 * (h + gap / (v1 + v2)), `Gap after the head start = ${D} − ${v1 * h} = ${gap} km; closing speed ${v1 + v2} km/h, so they meet ${fmt(gap / (v1 + v2))} h later.`, `The first train travels ${h} + ${fmt(gap / (v1 + v2))} = ${fmt(h + gap / (v1 + v2))} hours in all.`, `Distance from A = ${v1} × ${fmt(h + gap / (v1 + v2))} = ${fmt(v1 * (h + gap / (v1 + v2)))} km.`)
  }
  const q = nq(rng, SD, `${head} For how many hours has the first train been running when they meet?`, h + x, [x, D / (v1 + v2), h + D / (v1 + v2), x * 2], `Gap when the second train starts = ${gap} km; closing speed = ${v1 + v2} km/h, so they meet ${x} hours later.\nFirst train's running time = ${h} + ${x} = ${h + x} hours.`, { post: ' hours' })
  return ws(q, h + gap / (v1 + v2), `Gap after the head start = ${D} − ${v1} × ${h} = ${gap} km.`, `Closing speed ${v1} + ${v2} = ${v1 + v2} km/h, so ${gap} ÷ ${v1 + v2} = ${fmt(gap / (v1 + v2))} h more.`, `The first train has run ${h} + ${fmt(gap / (v1 + v2))} = ${fmt(h + gap / (v1 + v2))} hours.`)
}

/** One train passing two men moving at different speeds: the train's speed or length. */
function trTwoMen(rng: Rng): Drafted {
  const sameDir = rng.chance(0.5)
  const v = rng.pick([54, 63, 72, 81, 90, 99, 108, 126, 144])
  const [u1, u2] = rng.sample([9, 18, 27, 36], 2).sort((x, y) => x - y)
  const r1 = sameDir ? v - u1 : v + u1
  const r2 = sameDir ? v - u2 : v + u2
  const t1 = rng.int(5, 30)
  const L = toMs(r1) * t1
  need(Number.isInteger(L) && L % 5 === 0 && L >= 50 && L <= 600, 'length unsuitable')
  const t2 = L / toMs(r2)
  need(Number.isInteger(t2) && t2 !== t1, 'second time not whole')
  const u1m = toMs(u1)
  const u2m = toMs(u2)
  const sgn = sameDir ? 1 : -1
  const vCalc = (sgn * (u1m * t1 - u2m * t2)) / (t1 - t2)
  ensure(near(vCalc, toMs(v)) && near((vCalc - sgn * u1m) * t1, L), 'two men mismatch')
  const dir = sameDir ? 'in the same direction as the train' : 'in the opposite direction to the train'
  const head = `A train passes two men walking at ${u1} km/h and ${u2} km/h ${dir} in ${t1} seconds and ${t2} seconds respectively.`
  const eq = sameDir ? `(v − ${fmt(u1m)}) × ${t1} = (v − ${fmt(u2m)}) × ${t2}` : `(v + ${fmt(u1m)}) × ${t1} = (v + ${fmt(u2m)}) × ${t2}`
  if (rng.chance(0.5)) {
    const q = nq(rng, SD, `${head} What is the speed of the train (in km/h)?`, v, [toKmh(L / t1), toKmh(L / t2), v + 9, v - 9], `Speeds in m/s: ${fmt(u1m)} and ${fmt(u2m)}. The length is the same, so ${eq}.\n${sameDir ? `v(${t1} − ${t2}) = ${fmt(u1m)} × ${t1} − ${fmt(u2m)} × ${t2}` : `v(${t1} − ${t2}) = ${fmt(u2m)} × ${t2} − ${fmt(u1m)} × ${t1}`} ⇒ v = ${fmt(toMs(v))} m/s = ${v} km/h.`, { post: ' km/h' })
    return ws(q, toKmh(vCalc), `Men's speeds in m/s: ${u1} × 5/18 = ${fmt(u1m)} and ${u2} × 5/18 = ${fmt(u2m)}.`, `Same length both times: ${eq}.`, `v = ${sameDir ? `(${fmt(u1m)} × ${t1} − ${fmt(u2m)} × ${t2})` : `(${fmt(u2m)} × ${t2} − ${fmt(u1m)} × ${t1})`} ÷ (${t1} − ${t2}) = ${fmt(vCalc)} m/s.`, `× 18/5 = ${fmt(toKmh(vCalc))} km/h.`)
  }
  const q = nq(rng, SD, `${head} What is the length of the train (in metres)?`, L, [toMs(v) * t1, toMs(v) * t2, L + 25, L - 25 > 0 ? L - 25 : L + 50], `Speeds in m/s: ${fmt(u1m)} and ${fmt(u2m)}; same length, so ${eq} ⇒ v = ${fmt(toMs(v))} m/s.\nLength = (${fmt(toMs(v))} ${sameDir ? '−' : '+'} ${fmt(u1m)}) × ${t1} = ${L} m.`, { post: ' m' })
  return ws(q, (vCalc - sgn * u1m) * t1, `Men's speeds in m/s: ${fmt(u1m)} and ${fmt(u2m)}. Same length both times: ${eq}.`, `v = ${fmt(vCalc)} m/s from the two equations.`, `Length = (v ${sameDir ? '−' : '+'} ${fmt(u1m)}) × ${t1} = ${fmt(vCalc - sgn * u1m)} × ${t1} = ${fmt((vCalc - sgn * u1m) * t1)} m.`)
}

// ================================================================================================ PIPES & CISTERNS
const unitOf = (rng: Rng) => rng.pick(['hours', 'minutes'])

interface Pair {
  eA: number
  eB: number
  W: number
  a: number
  b: number
}
/** Two pipes with whole-number rates in "tank units" (W = the tank), and the times each takes alone. */
function pair(rng: Rng, maxT = 40): Pair {
  const eA = rng.int(1, 9)
  const eB = rng.int(1, 9)
  need(eA !== eB, 'same rate')
  const W = lcm(eA, eB) * rng.int(1, 3)
  const a = W / eA
  const b = W / eB
  need(a >= 3 && b >= 3 && a <= maxT && b <= maxT, 'times out of range')
  return { eA, eB, W, a, b }
}

/** Pipes filling together: the time, the other pipe, or the time for a part of the tank. */
function pcTogether(rng: Rng): Drafted {
  const { eA, eB, W, a, b } = pair(rng)
  const u = unitOf(rng)
  const T = F(W, eA + eB)
  need(terminating(T, 2), 'time not a clean decimal')
  ensure(feq(fdiv(F(1), fadd(F(1, a), F(1, b))), T), 'together mismatch')
  const Tv = fval(T)
  const form = rng.int(0, 2)
  const units = `Take the tank as LCM(${a}, ${b}) = ${W} units: A fills ${eA} and B fills ${eB} per ${u.slice(0, -1)}.`
  if (form === 0) {
    const q = nq(rng, TW, `Pipe A can fill a tank in ${a} ${u} and pipe B in ${b} ${u}. If both pipes are opened together, in how many ${u} will the tank be full?`, T, [(a + b) / 2, a + b, Math.abs(a - b), (a * b) / (a + b) + 1], `${units}\nTogether = ${eA} + ${eB} = ${eA + eB} per ${u.slice(0, -1)}.\nTime = ${W}/${eA + eB} = ${fmt(Tv)} ${u}.`, { post: ` ${u}` })
    return ws(q, W / (eA + eB), units, `Together: ${eA} + ${eB} = ${eA + eB} units per ${u.slice(0, -1)}.`, `Time = ${W} ÷ ${eA + eB} = ${fmt(W / (eA + eB))} ${u}.`)
  }
  if (form === 1) {
    const q = nq(rng, TW, `Pipes A and B together can fill a tank in ${fmt(Tv)} ${u}. Pipe A alone can fill it in ${a} ${u}. In how many ${u} can pipe B alone fill the tank?`, b, [Tv + a, a - Tv > 0 ? a - Tv : b + 2, (a * Tv) / (a + Tv), (a + Tv) / 2], `Tank = ${W} units (LCM-style): together ${W}/${fmt(Tv)} = ${eA + eB} per ${u.slice(0, -1)}, A alone = ${W}/${a} = ${eA}.\nB alone = ${eA + eB} − ${eA} = ${eB} per ${u.slice(0, -1)} ⇒ ${W}/${eB} = ${b} ${u}.`, { post: ` ${u}` })
    const together = W / Tv
    return ws(q, W / (together - W / a), `Pick a tank size that both times divide: ${W} units.`, `Together fill ${W} ÷ ${fmt(Tv)} = ${fmt(together)} units per ${u.slice(0, -1)}; A fills ${W} ÷ ${a} = ${fmt(W / a)}.`, `B fills ${fmt(together)} − ${fmt(W / a)} = ${fmt(together - W / a)} per ${u.slice(0, -1)}, so B alone: ${W} ÷ ${fmt(together - W / a)} = ${fmt(W / (together - W / a))} ${u}.`)
  }
  const [p, qd] = rng.pick([[1, 2], [1, 3], [2, 3], [3, 4], [1, 4], [2, 5], [3, 5]])
  const part = fmul(T, F(p, qd))
  need(terminating(part, 2), 'part time not a clean decimal')
  const q = nq(rng, TW, `Pipe A can fill a tank in ${a} ${u} and pipe B in ${b} ${u}. Both are opened together. In how many ${u} will ${p}/${qd} of the tank be filled?`, part, [Tv, (p / qd) * a, (p / qd) * (a + b) / 2, Tv * (qd - p) / qd], `Full tank together = ${W}/${eA + eB} = ${fmt(Tv)} ${u}.\n${p}/${qd} of the tank takes ${p}/${qd} of that time = ${fmt(fval(part))} ${u}.`, { post: ` ${u}` })
  return ws(q, (W / (eA + eB)) * (p / qd), units, `Whole tank together: ${W} ÷ ${eA + eB} = ${fmt(W / (eA + eB))} ${u}.`, `For ${p}/${qd} of the tank, take ${p}/${qd} of the time: ${fmt(W / (eA + eB))} × ${p}/${qd} = ${fmt((W / (eA + eB)) * (p / qd))} ${u}.`)
}

/** Pipes opened one after the other, an hour (or a minute) each. */
function pcAlternate(rng: Rng): Drafted {
  if (rng.chance(0.55)) {
    const { eA, eB, W, a, b } = pair(rng, 30)
    const u = rng.pick(['hour', 'minute'])
    const cyc = eA + eB
    const n = Math.ceil(W / cyc) - 1
    need(n >= 1, 'fills in the first cycle')
    const rem = W - n * cyc
    const closed = rem <= eA ? fadd(F(2 * n), F(rem, eA)) : fadd(F(2 * n + 1), F(rem - eA, eB))
    // second method: minute by minute
    let level = 0
    let t = 0
    let sim: Frac | null = null
    while (!sim) {
      const e = t % 2 === 0 ? eA : eB
      if (level + e >= W) sim = fadd(F(t), F(W - level, e))
      else {
        level += e
        t++
      }
    }
    ensure(feq(sim, closed), 'alternate mismatch')
    need(terminating(closed, 2), 'time not a clean decimal')
    const ans = fval(closed)
    const units = `Tank = LCM(${a}, ${b}) = ${W} units: A adds ${eA}, B adds ${eB} per ${u}.`
    const q = nq(rng, TW, `Pipe A can fill a tank in ${a} ${u}s and pipe B in ${b} ${u}s. They are opened alternately for one ${u} at a time, A first. In how many ${u}s will the tank be full?`, closed, [(a * b) / (a + b), n * 2, n * 2 + 1, ans + 1], `${units}\nOne pair of ${u}s fills ${eA} + ${eB} = ${cyc} units. After ${n} pairs (${2 * n} ${u}s) ${n * cyc} units are in, ${rem} still to fill.\n${rem <= eA ? `A fills ${rem} in ${fmt(rem / eA)} ${u}` : `A fills ${eA} (1 ${u}), then B fills the last ${rem - eA} in ${fmt((rem - eA) / eB)} ${u}`}: total ${fmt(ans)} ${u}s.`, { post: ` ${u}s` })
    return ws(q, 2 * n + (rem <= eA ? rem / eA : 1 + (rem - eA) / eB), units, `Each A-then-B pair of ${u}s fills ${eA} + ${eB} = ${cyc}. Complete pairs before the last stretch: ${n} (filling ${n * cyc}), leaving ${rem}.`, rem <= eA ? `A takes ${rem} ÷ ${eA} = ${fmt(rem / eA)} ${u} more.` : `A fills ${eA} in one ${u}; B finishes the last ${rem - eA}: ${fmt((rem - eA) / eB)} ${u}.`, `Total = ${2 * n} + ${rem <= eA ? fmt(rem / eA) : `1 + ${fmt((rem - eA) / eB)}`} = ${fmt(2 * n + (rem <= eA ? rem / eA : 1 + (rem - eA) / eB))} ${u}s.`)
  }
  const x = rng.int(3, 12) * 5
  const y = rng.int(1, x / 5 - 1) * 5
  need(y < x, 'drain rate too large')
  const d = x - y
  const n = rng.int(2, 9)
  const C = n * d + x
  need(C <= 1500, 'tank too large')
  // second method: simulate minute by minute
  let level = 0
  let t = 0
  let sim: Frac | null = null
  while (!sim) {
    if (t % 2 === 0) {
      if (level + x >= C) sim = fadd(F(t), F(C - level, x))
      else level += x
    } else level -= y
    t++
  }
  ensure(feq(sim, F(2 * n + 1)), 'fill-and-empty mismatch')
  const q = nq(rng, TW, `A tank of capacity ${C} litres has an inlet that fills ${x} litres per minute and an outlet that drains ${y} litres per minute. They are opened alternately for one minute each, the inlet first. In how many minutes will the tank be full?`, 2 * n + 1, [C / d, 2 * n, 2 * n + 2, (C - x) / d], `Every 2 minutes the net gain = ${x} − ${y} = ${d} litres.\nThe last minute is an inlet minute adding ${x}, so before it the tank must hold ${C} − ${x} = ${C - x} litres: ${C - x}/${d} = ${n} full cycles = ${2 * n} minutes.\nOne more inlet minute: ${2 * n + 1} minutes.`, { post: ' minutes' })
  return ws(q, 2 * ((C - x) / d) + 1, `Net gain per 2-minute cycle = ${x} − ${y} = ${d} litres.`, `The last inlet minute adds ${x}, so cycles must reach ${C} − ${x} = ${C - x} first: ${C - x} ÷ ${d} = ${fmt((C - x) / d)} cycles = ${fmt((2 * (C - x)) / d)} minutes.`, `Add the final inlet minute: ${fmt((2 * (C - x)) / d)} + 1 = ${fmt((2 * (C - x)) / d + 1)} minutes.`)
}

/** A pipe closed (or opened) part-way through. */
function pcClosed(rng: Rng): Drafted {
  const { eA, eB, W, a, b } = pair(rng, 40)
  const u = unitOf(rng)
  const ub = u.slice(0, -1)
  const cyc = eA + eB
  const tMax = Math.floor((W - 1) / cyc)
  need(tMax >= 1, 'no time to close')
  const t = rng.int(1, tMax)
  const form = rng.int(0, 2)
  const units = `Tank = LCM(${a}, ${b}) = ${W} units: A fills ${eA}, B fills ${eB} per ${ub}.`
  if (form === 1) {
    const tA = rng.int(1, Math.floor((W - 1) / eA))
    need(tA >= 1 && tA * eA < W, 'A fills it first')
    const total = fadd(F(tA), F(W - tA * eA, cyc))
    ensure(feq(total, fadd(F(tA), fdiv(fsub(F(1), fmul(F(tA), F(1, a))), fadd(F(1, a), F(1, b))))), 'late-pipe mismatch')
    need(terminating(total, 2), 'total not a clean decimal')
    const Tv = fval(total)
    const q = nq(rng, TW, `Pipe A can fill a tank in ${a} ${u} and pipe B in ${b} ${u}. A is opened first and, after ${tA} ${tA === 1 ? ub : u}, B is also opened. In how many ${u} from the start will the tank be full?`, total, [(a * b) / (a + b) + tA, Tv + tA, Tv - 1 > 0 ? Tv - 1 : Tv + 2, a - tA], `${units}\nA alone fills ${tA * eA} units in ${tA} ${tA === 1 ? ub : u}; ${W - tA * eA} units remain.\nBoth together: ${cyc} per ${ub} ⇒ ${fmt((W - tA * eA) / cyc)} ${u}.\nTotal = ${tA} + ${fmt((W - tA * eA) / cyc)} = ${fmt(Tv)} ${u}.`, { post: ` ${u}` })
    return ws(q, tA + (W - tA * eA) / cyc, units, `A alone for ${tA}: ${tA} × ${eA} = ${tA * eA} units done, ${W - tA * eA} left.`, `Both fill ${eA} + ${eB} = ${cyc} per ${ub}: ${W - tA * eA} ÷ ${cyc} = ${fmt((W - tA * eA) / cyc)}.`, `Total = ${tA} + ${fmt((W - tA * eA) / cyc)} = ${fmt(tA + (W - tA * eA) / cyc)} ${u}.`)
  }
  const total = fadd(F(t), F(W - t * cyc, eA))
  ensure(feq(total, fadd(F(t), fdiv(fsub(F(1), fmul(F(t), fadd(F(1, a), F(1, b)))), F(1, a)))), 'closed-pipe mismatch')
  need(terminating(total, 2), 'total not a clean decimal')
  const Tv = fval(total)
  if (form === 0) {
    const q = nq(rng, TW, `Pipes A and B can fill a tank in ${a} ${u} and ${b} ${u} respectively. Both are opened together, but after ${t} ${t === 1 ? ub : u} pipe B is closed. In how many ${u} in all will the tank be full?`, total, [(a * b) / (a + b), Tv + t, a, Tv - 1 > 0 ? Tv - 1 : Tv + 2], `${units}\nIn ${t} ${t === 1 ? ub : u} together they fill ${t} × ${cyc} = ${t * cyc} units; ${W - t * cyc} remain.\nA alone: ${W - t * cyc}/${eA} = ${fmt((W - t * cyc) / eA)} ${u}.\nTotal = ${t} + ${fmt((W - t * cyc) / eA)} = ${fmt(Tv)} ${u}.`, { post: ` ${u}` })
    return ws(q, t + (W - t * cyc) / eA, units, `Together for ${t}: ${t} × (${eA} + ${eB}) = ${t * cyc} units done, ${W - t * cyc} left.`, `A alone finishes it: ${W - t * cyc} ÷ ${eA} = ${fmt((W - t * cyc) / eA)} ${u}.`, `Total = ${t} + ${fmt((W - t * cyc) / eA)} = ${fmt(t + (W - t * cyc) / eA)} ${u}.`)
  }
  // find how long B ran, given the total
  const tCalc = fdiv(fsub(F(W), fmul(total, F(eA))), F(eB))
  ensure(feq(tCalc, F(t)), 'close-after mismatch')
  const q = nq(rng, TW, `Pipes A and B can fill a tank in ${a} ${u} and ${b} ${u} respectively. Both are opened together and pipe B is closed after some time; the tank is full in ${fmt(Tv)} ${u} in all. After how many ${u} was B closed?`, t, [Tv - t, Tv / 2, (a * b) / (a + b), t + 1], `${units}\nA works all ${fmt(Tv)} ${u}: ${fmt(Tv)} × ${eA} = ${fmt(Tv * eA)} units. B supplies the rest: ${W} − ${fmt(Tv * eA)} = ${fmt(W - Tv * eA)} units.\nB's time = ${fmt(W - Tv * eA)}/${eB} = ${t} ${u}.`, { post: ` ${u}` })
  return ws(q, (W - Tv * eA) / eB, units, `A runs the whole ${fmt(Tv)} ${u}: ${fmt(Tv)} × ${eA} = ${fmt(Tv * eA)} units.`, `B must supply ${W} − ${fmt(Tv * eA)} = ${fmt(W - Tv * eA)} units.`, `B's time = ${fmt(W - Tv * eA)} ÷ ${eB} = ${fmt((W - Tv * eA) / eB)} ${u}.`)
}

/** A leak in the bottom of a tank. */
function pcLeak(rng: Rng): Drafted {
  const eA = rng.int(2, 10)
  const eL = rng.int(1, eA - 1)
  const net = eA - eL
  const W = lcmAll([eA, net, eL]) * rng.int(1, 2)
  const a = W / eA
  const b = W / net
  const c = W / eL
  need(a >= 3 && a <= 40 && b <= 90 && c <= 120 && b > a, 'times out of range')
  ensure(feq(fdiv(F(1), fsub(F(1, a), F(1, c))), F(b)) && feq(fdiv(F(1), fsub(F(1, a), F(1, b))), F(c)), 'leak mismatch')
  const form = rng.int(0, 2)
  const units = `Tank = LCM = ${W} units. Pipe fills ${W}/${a} = ${eA} per hour.`
  if (form === 0) {
    const q = nq(rng, TW, `A pipe can fill a tank in ${a} hours, but because of a leak at the bottom it takes ${b} hours. If the tank is full, in how many hours will the leak alone empty it?`, c, [b - a, a + b, (a * b) / (a + b), b], `${units}\nWith the leak: ${W}/${b} = ${net} per hour, so the leak removes ${eA} − ${net} = ${eL} per hour.\nLeak alone: ${W}/${eL} = ${c} hours.`, { post: ' hours' })
    return ws(q, W / (W / a - W / b), units, `With the leak the net rate is ${W} ÷ ${b} = ${fmt(W / b)} per hour, so the leak takes ${fmt(W / a)} − ${fmt(W / b)} = ${fmt(W / a - W / b)} per hour.`, `Leak alone: ${W} ÷ ${fmt(W / a - W / b)} = ${fmt(W / (W / a - W / b))} hours.`)
  }
  if (form === 1) {
    const q = nq(rng, TW, `A pipe can fill a tank in ${a} hours. A leak at the bottom can empty the full tank in ${c} hours. If both are working, in how many hours will the empty tank be filled?`, b, [c - a, a + c, (a * c) / (a + c), (a + c) / 2], `${units}\nLeak = ${W}/${c} = ${eL} per hour.\nNet = ${eA} − ${eL} = ${net} per hour, so time = ${W}/${net} = ${b} hours.`, { post: ' hours' })
    return ws(q, W / (W / a - W / c), units, `Leak takes out ${W} ÷ ${c} = ${fmt(W / c)} per hour.`, `Net filling = ${fmt(W / a)} − ${fmt(W / c)} = ${fmt(W / a - W / c)} per hour.`, `Time = ${W} ÷ ${fmt(W / a - W / c)} = ${fmt(W / (W / a - W / c))} hours.`)
  }
  const m = rng.pick([10, 20, 25, 30, 50])
  const X = W * m
  ensure(near(X / c, eL * m), 'leak litres mismatch')
  const q = nq(rng, TW, `A tank holds ${fmt(X)} litres. A pipe can fill it in ${a} hours, but because of a leak it takes ${b} hours. How many litres does the leak lose per hour?`, eL * m, [X / b, X / a, X / (b - a), (X / a) * 2 - X / b], `Pipe alone: ${fmt(X)}/${a} = ${fmt(X / a)} litres per hour.\nWith the leak: ${fmt(X)}/${b} = ${fmt(X / b)} litres per hour.\nLeak = ${fmt(X / a)} − ${fmt(X / b)} = ${eL * m} litres per hour.`, { post: ' litres' })
  return ws(q, X / a - X / b, `Pipe alone fills ${fmt(X)} ÷ ${a} = ${fmt(X / a)} litres per hour.`, `With the leak, net filling is ${fmt(X)} ÷ ${b} = ${fmt(X / b)} litres per hour.`, `The leak takes the difference: ${fmt(X / a)} − ${fmt(X / b)} = ${fmt(X / a - X / b)} litres per hour.`)
}

/** Two pipes fill and one empties: part-full tanks, emptying a full tank, a pipe opened late. */
function pcThree(rng: Rng): Drafted {
  const eA = rng.int(1, 8)
  const eB = rng.int(1, 8)
  const form = rng.int(0, 2)
  const eC = form === 1 ? rng.int(eA + eB + 1, eA + eB + 6) : rng.int(1, eA + eB - 1)
  need(eC >= 1, 'bad drain')
  const W = lcmAll([eA, eB, eC]) * rng.int(1, 2)
  const a = W / eA
  const b = W / eB
  const c = W / eC
  need(a >= 2 && b >= 2 && c >= 2 && a <= 60 && b <= 60 && c <= 60, 'times out of range')
  const net = eA + eB - eC
  const units = `Tank = LCM(${a}, ${b}, ${c}) = ${W} units: A fills ${eA}, B fills ${eB}, C empties ${eC} per hour.`
  if (form === 0) {
    const [p, qd] = rng.pick([[1, 2], [1, 3], [1, 4], [2, 3], [3, 4], [1, 5]])
    const left = fmul(F(W), F(qd - p, qd))
    need(left.d === 1, 'remaining units not whole')
    const time = fdiv(left, F(net))
    need(terminating(time, 2), 'time not a clean decimal')
    const Tv = fval(time)
    const full = fsub(fadd(F(1, a), F(1, b)), F(1, c))
    ensure(feq(fdiv(fmul(F(qd - p, qd), F(1)), full), time), 'part-full mismatch')
    const q = nq(rng, TW, `Pipes A and B can fill an empty tank in ${a} hours and ${b} hours, and pipe C can empty a full tank in ${c} hours. A tank is ${p}/${qd} full. If all three pipes are opened, in how many hours will it be completely filled?`, time, [W / net, (W / net) * p / qd, Tv + 2, Tv * 2], `${units}\nNet = ${eA} + ${eB} − ${eC} = ${net} per hour.\nRemaining = ${qd - p}/${qd} of ${W} = ${fmt(fval(left))} units.\nTime = ${fmt(fval(left))}/${net} = ${fmt(Tv)} hours.`, { post: ' hours' })
    return ws(q, ((W * (qd - p)) / qd) / net, units, `Net rate = ${eA} + ${eB} − ${eC} = ${net} per hour.`, `Still to fill: ${qd - p}/${qd} of ${W} = ${fmt((W * (qd - p)) / qd)} units.`, `Time = ${fmt((W * (qd - p)) / qd)} ÷ ${net} = ${fmt(((W * (qd - p)) / qd) / net)} hours.`)
  }
  if (form === 1) {
    const drain = eC - eA - eB
    const time = F(W, drain)
    need(terminating(time, 2), 'time not a clean decimal')
    ensure(feq(fdiv(F(1), fsub(F(1, c), fadd(F(1, a), F(1, b)))), time), 'emptying mismatch')
    const Tv = fval(time)
    const q = nq(rng, TW, `Pipes A and B can fill a tank in ${a} hours and ${b} hours respectively, and pipe C can empty it in ${c} hours. If the tank is full and all three pipes are opened together, in how many hours will it be emptied?`, time, [(a * b * c) / (a * b + b * c + c * a), c - Math.min(a, b), Tv + 2, Tv * 2], `${units}\nNet emptying = ${eC} − ${eA} − ${eB} = ${drain} per hour.\nTime = ${W}/${drain} = ${fmt(Tv)} hours.`, { post: ' hours' })
    return ws(q, W / (W / c - W / a - W / b), units, `C empties ${eC} per hour; A and B add back ${eA} + ${eB} = ${eA + eB}.`, `Net emptying = ${eC} − ${eA + eB} = ${eC - eA - eB} per hour.`, `Time = ${W} ÷ ${eC - eA - eB} = ${fmt(W / (eC - eA - eB))} hours.`)
  }
  const tMax = Math.floor((W - 1) / (eA + eB))
  need(tMax >= 1, 'no time before C opens')
  const t = rng.int(1, tMax)
  const rem = W - t * (eA + eB)
  const total = fadd(F(t), F(rem, net))
  need(terminating(total, 2), 'total not a clean decimal')
  const Tv = fval(total)
  const q = nq(rng, TW, `Pipes A and B can fill a tank in ${a} hours and ${b} hours, and pipe C can empty it in ${c} hours. A and B are opened together and after ${t} ${plural(t, 'hour')} C is also opened. In how many hours from the start will the tank be full?`, total, [W / net, Tv + t, t + rem / (eA + eB), Tv - 1 > 0 ? Tv - 1 : Tv + 2], `${units}\nA and B in ${t} ${plural(t, 'hour')}: ${t} × ${eA + eB} = ${t * (eA + eB)} units; ${rem} remain.\nAll three: net = ${eA} + ${eB} − ${eC} = ${net} per hour ⇒ ${rem}/${net} = ${fmt(rem / net)} hours.\nTotal = ${t} + ${fmt(rem / net)} = ${fmt(Tv)} hours.`, { post: ' hours' })
  return ws(q, t + rem / net, units, `Before C opens: ${t} × (${eA} + ${eB}) = ${t * (eA + eB)} units filled, ${rem} left.`, `With C open: net = ${eA} + ${eB} − ${eC} = ${net} per hour, so ${rem} ÷ ${net} = ${fmt(rem / net)} hours.`, `Total = ${t} + ${fmt(rem / net)} = ${fmt(t + rem / net)} hours.`)
}

const TIMES_WORD: Record<number, string> = { 2: 'twice', 3: 'three times', 4: 'four times', 5: 'five times' }

/** "A is k times as fast as B": rates are in the ratio k : 1. */
function pcRatio(rng: Rng): Drafted {
  const form = rng.int(0, 2)
  const u = unitOf(rng)
  if (form === 0) {
    const k = rng.pick([2, 3, 4, 5])
    const T = rng.int(3, 20)
    const aT = F(T * (k + 1), k)
    need(terminating(aT, 2), 'time not a clean decimal')
    const bT = T * (k + 1)
    ensure(feq(fadd(F(1, bT), F(k, bT)), F(1, T)) && feq(aT, F(bT, k)), 'ratio-of-rates mismatch')
    const askA = rng.chance(0.5)
    const ans = askA ? fval(aT) : bT
    const q = nq(rng, TW, `Pipe A is ${TIMES_WORD[k]} as fast as pipe B. Together they can fill a tank in ${T} ${u}. In how many ${u} can pipe ${askA ? 'A' : 'B'} alone fill the tank?`, ans, [askA ? bT : fval(aT), T * k, T + k, askA ? T * 2 : T * (k + 1) / 2], `A : B = ${k} : 1, so together they are ${k + 1} parts of B's rate.\nB alone takes ${k + 1} × ${T} = ${bT} ${u}; A takes ${bT}/${k} = ${fmt(fval(aT))} ${u}.`, { post: ` ${u}` })
    return ws(q, askA ? (T * (k + 1)) / k : T * (k + 1), `Rates A : B = ${k} : 1, so together = ${k + 1} times B's rate.`, `B alone takes ${k + 1} × ${T} = ${T * (k + 1)} ${u}.`, askA ? `A is ${k} times as fast, so it takes ${T * (k + 1)} ÷ ${k} = ${fmt((T * (k + 1)) / k)} ${u}.` : `So pipe B alone needs ${T * (k + 1)} ${u}.`)
  }
  if (form === 1) {
    const k = rng.pick([2, 3, 4, 5])
    const aT = rng.int(2, 12) * (rng.chance(0.5) ? 1 : k + 1)
    const x = (k - 1) * aT
    const together = F(k * aT, k + 1)
    need(terminating(together, 2), 'time not a clean decimal')
    ensure(feq(fdiv(F(1), fadd(F(1, aT), F(1, k * aT))), together), 'ratio-difference mismatch')
    const q = nq(rng, TW, `Pipe A is ${TIMES_WORD[k]} as fast as pipe B, and pipe B alone takes ${x} ${u} more than pipe A alone to fill a tank. In how many ${u} will the tank be full if both are opened together?`, together, [aT, k * aT, x, (aT + k * aT) / 2], `B takes ${k} times as long as A: ${k}t − t = ${x} ⇒ t = ${aT} ${u}, so A = ${aT} and B = ${k * aT} ${u}.\nTogether = ${aT} × ${k * aT}/(${aT} + ${k * aT}) = ${fmt(fval(together))} ${u}.`, { post: ` ${u}` })
    return ws(q, (aT * k * aT) / (aT + k * aT), `B takes ${k} times as long as A; the gap of ${k} − 1 = ${k - 1} ${plural(k - 1, 'part')} is ${x}, so 1 part (A's time) = ${x} ÷ ${k - 1} = ${aT} ${u}.`, `B = ${k} × ${aT} = ${k * aT} ${u}. Take the tank as ${k * aT} units: A fills ${k}, B fills 1 per ${u.slice(0, -1)}.`, `Together ${k + 1} per ${u.slice(0, -1)}: ${k * aT} ÷ ${k + 1} = ${fmt((k * aT) / (k + 1))} ${u}.`)
  }
  const m = rng.pick([2, 3])
  const n = rng.pick([2, 3])
  const S = m * n + n + 1
  const T = rng.int(1, 8)
  const cT = T * S
  const bT = F(cT, n)
  const aT = F(cT, m * n)
  need(terminating(bT, 2) && terminating(aT, 2), 'times not clean')
  ensure(feq(fadd(fadd(fdiv(F(1), aT), fdiv(F(1), bT)), F(1, cT)), F(1, T)), 'chain mismatch')
  const askC = rng.chance(0.5)
  const ans = askC ? cT : fval(aT)
  const nm = (r: number) => (r === 2 ? 'twice' : 'three times')
  const q = nq(rng, TW, `Three pipes A, B and C together fill a tank in ${T} ${u}. Pipe A is ${nm(m)} as fast as pipe B, and pipe B is ${nm(n)} as fast as pipe C. In how many ${u} can pipe ${askC ? 'C' : 'A'} alone fill the tank?`, ans, [askC ? fval(aT) : cT, T * 3, T * S / 2, T + S], `Rates A : B : C = ${m * n} : ${n} : 1, total ${S} parts of C's rate.\nC alone = ${S} × ${T} = ${cT} ${u}; A alone = ${cT}/${m * n} = ${fmt(fval(aT))} ${u}.`, { post: ` ${u}` })
  return ws(q, askC ? T * S : (T * S) / (m * n), `Rates A : B : C = ${m * n} : ${n} : 1 (A = ${m}B, B = ${n}C), total = ${m * n} + ${n} + 1 = ${S} parts.`, `All three together = ${S} times C's rate, so C alone takes ${S} × ${T} = ${S * T} ${u}.`, askC ? `Pipe C alone: ${S * T} ${u}.` : `A is ${m * n} times as fast as C: ${S * T} ÷ ${m * n} = ${fmt((S * T) / (m * n))} ${u}.`)
}

/** Pipes with rates in litres per minute, a drain, and the capacity. */
function pcLitres(rng: Rng): Drafted {
  const form = rng.int(0, 3)
  if (form === 3) {
    const r = rng.pick([10, 12, 15, 20, 25, 30, 40, 50])
    const h = rng.pick([2, 3, 4, 5, 6, 8, 10, 12])
    const X = 60 * r * h
    ensure(near(X / r / 60, h), 'hours mismatch')
    const q = nq(rng, TW, `A pump fills ${r} litres of water per minute. In how many hours will it fill a tank of ${fmt(X)} litres?`, h, [X / r, X / (r * 100), h * 2, (X / r) / 6], `Rate = ${r} × 60 = ${r * 60} litres per hour.\nTime = ${fmt(X)}/${r * 60} = ${h} hours.`, { post: ' hours' })
    return ws(q, X / (r * 60), `Convert the rate to hours: ${r} L/min × 60 = ${r * 60} L/hour.`, `Time = ${fmt(X)} ÷ ${r * 60} = ${fmt(X / (r * 60))} hours.`)
  }
  const r1 = rng.int(2, 12) * 5
  const r2 = rng.int(2, 12) * 5
  const r3 = rng.int(1, Math.floor((r1 + r2) / 5) - 1) * 5
  need(r3 >= 5 && r3 < r1 + r2, 'drain unsuitable')
  const net = r1 + r2 - r3
  const T = rng.int(4, 40)
  const X = net * T
  need(X <= 6000, 'tank too large')
  const head = `Pipe A fills ${r1} litres per minute and pipe B fills ${r2} litres per minute, while pipe C drains ${r3} litres per minute.`
  const netLine = `Net filling = ${r1} + ${r2} − ${r3} = ${net} litres per minute.`
  if (form === 0) {
    ensure(near(X / net, T), 'litres time mismatch')
    const q = nq(rng, TW, `${head} If all three are open, how many minutes will they take to fill an empty tank of ${fmt(X)} litres?`, T, [X / (r1 + r2), X / (r1 + r2 + r3), X / (r1 - r3 > 0 ? r1 - r3 : r1), T + 3], `${netLine}\nTime = ${fmt(X)}/${net} = ${T} minutes.`, { post: ' minutes' })
    return ws(q, X / net, netLine, `Time = capacity ÷ net rate = ${fmt(X)} ÷ ${net} = ${fmt(X / net)} minutes.`)
  }
  if (form === 1) {
    ensure(near(net * T, X), 'litres capacity mismatch')
    const q = nq(rng, TW, `${head} With all three open, an empty tank is filled in ${T} minutes. What is the capacity of the tank (in litres)?`, X, [(r1 + r2) * T, (r1 + r2 + r3) * T, net * T + net, net * (T - 1)], `${netLine}\nCapacity = ${net} × ${T} = ${fmt(X)} litres.`, { post: ' litres' })
    return ws(q, net * T, netLine, `Capacity = net rate × time = ${net} × ${T} = ${fmt(net * T)} litres.`)
  }
  const perMin = X / T
  const r3Calc = r1 + r2 - perMin
  ensure(near(r3Calc, r3), 'litres drain mismatch')
  const q = nq(rng, TW, `Pipe A fills ${r1} litres per minute and pipe B fills ${r2} litres per minute. Because of a drain at the bottom, they fill a ${fmt(X)}-litre tank in ${T} minutes. How many litres per minute does the drain remove?`, r3, [perMin, r1 + r2 + perMin, X / T - r1, r3 + 5], `Net rate = ${fmt(X)}/${T} = ${perMin} litres per minute.\nDrain = ${r1} + ${r2} − ${perMin} = ${r3} litres per minute.`, { post: ' litres' })
  return ws(q, r1 + r2 - X / T, `Net filling rate = ${fmt(X)} ÷ ${T} = ${fmt(X / T)} litres per minute.`, `Both pipes would give ${r1} + ${r2} = ${r1 + r2}, so the drain takes ${r1 + r2} − ${fmt(X / T)} = ${fmt(r1 + r2 - X / T)} litres per minute.`)
}

/** What fraction of the tank is full (or still empty) after some time: text answers. */
function pcPart(rng: Rng): Drafted {
  const a = rng.int(2, 24)
  const b = rng.int(2, 24)
  need(a !== b, 'same time')
  const x = rng.int(1, 8)
  const u = unitOf(rng)
  const form = rng.int(0, 3)
  let ans: Frac
  let stem: string
  let why: string
  let lines: string[]
  const wrong: Frac[] = []
  const both = fadd(F(1, a), F(1, b))
  if (form === 0 || form === 1) {
    const filled = fmul(F(x), both)
    need(fval(filled) < 1, 'overfilled')
    ans = form === 0 ? filled : fsub(F(1), filled)
    stem = `Pipe A can fill a tank in ${a} ${u} and pipe B in ${b} ${u}. Both are opened together. ${form === 0 ? `What part of the tank is filled in ${x} ${u}?` : `What part of the tank is still empty after ${x} ${u}?`}`
    const L = lcm(a, b)
    why = `In 1 ${u.slice(0, -1)}: 1/${a} + 1/${b} = ${fracStr(both)} of the tank.\nIn ${x} ${u}: ${x} × ${fracStr(both)} = ${fracStr(filled)}.${form === 1 ? `\nStill empty = 1 − ${fracStr(filled)} = ${fracStr(ans)}.` : ''}`
    lines = [`Take the tank as LCM(${a}, ${b}) = ${L} units: A fills ${L / a}, B fills ${L / b} per ${u.slice(0, -1)}.`, `In ${x} ${u}: ${x} × (${L / a} + ${L / b}) = ${x * (L / a + L / b)} units out of ${L}.`, form === 0 ? `Part filled = ${x * (L / a + L / b)}/${L} = ${fracStr(filled)}.` : `Still empty = (${L} − ${x * (L / a + L / b)})/${L} = ${fracStr(ans)}.`]
    wrong.push(form === 0 ? fsub(F(1), filled) : filled, fmul(F(x), F(1, a)), fmul(F(x), F(1, b)), F(x, a + b), fmul(F(x), F(2, a + b)), fadd(filled, F(1, a)))
  } else if (form === 2) {
    need(a < b, 'drain must be slower')
    ans = fmul(F(x), fsub(F(1, a), F(1, b)))
    need(fval(ans) > 0 && fval(ans) < 1, 'range')
    const L = lcm(a, b)
    stem = `Pipe A can fill a tank in ${a} ${u} and pipe B can empty it in ${b} ${u}. Both are opened together on an empty tank. What part of the tank is filled in ${x} ${u}?`
    why = `Net in 1 ${u.slice(0, -1)} = 1/${a} − 1/${b} = ${fracStr(fsub(F(1, a), F(1, b)))}.\nIn ${x} ${u}: ${x} × ${fracStr(fsub(F(1, a), F(1, b)))} = ${fracStr(ans)}.`
    lines = [`Take the tank as LCM(${a}, ${b}) = ${L} units: A fills ${L / a}, B empties ${L / b} per ${u.slice(0, -1)}.`, `Net in ${x} ${u}: ${x} × (${L / a} − ${L / b}) = ${x * (L / a - L / b)} units out of ${L}.`, `Part filled = ${x * (L / a - L / b)}/${L} = ${fracStr(ans)}.`]
    wrong.push(fmul(F(x), both), fmul(F(x), F(1, a)), F(x, b - a), fsub(F(1), ans), fmul(F(x), F(1, b)), fadd(ans, F(1, b)))
  } else {
    const y = rng.int(1, 8)
    ans = fadd(F(x, a), F(y, b))
    need(fval(ans) < 1, 'overfilled')
    const L = lcm(a, b)
    stem = `Pipe A can fill a tank in ${a} ${u} and pipe B in ${b} ${u}. Pipe A alone is opened for ${x} ${u}, and then pipe B alone for ${y} ${u}. What part of the tank is filled?`
    why = `A fills ${x}/${a} and B fills ${y}/${b} of the tank.\nTotal = ${x}/${a} + ${y}/${b} = ${fracStr(ans)}.`
    lines = [`Take the tank as LCM(${a}, ${b}) = ${L} units: A fills ${L / a}, B fills ${L / b} per ${u.slice(0, -1)}.`, `Units filled = ${x} × ${L / a} + ${y} × ${L / b} = ${x * (L / a) + y * (L / b)} out of ${L}.`, `Part filled = ${x * (L / a) + y * (L / b)}/${L} = ${fracStr(ans)}.`]
    wrong.push(fmul(fadd(F(x), F(y)), both), fsub(F(1), ans), fmul(F(x + y), F(1, a + b)), F(x + y, a + b), fmul(F(x), F(1, b)), fadd(ans, F(1, a)))
  }
  const correct = fracStr(ans)
  need(ans.n >= 1 && ans.d > 1, 'degenerate fraction')
  const sq = strQ(rng, { topic: TW, stem, correct, wrong: wrong.map(fracStr), why })
  return ws(sq, correct, ...lines)
}

// ================================================================================================ RACES & GAMES
const RACE_LEN = [100, 200, 400, 500, 1000]

/** A beats B by x metres: B's time, speed or the gap in seconds. */
function rcBeats(rng: Rng): Drafted {
  const R = rng.pick(RACE_LEN)
  const tA = rng.pick(R === 100 ? [10, 20, 25] : R === 200 ? [20, 25, 40] : R === 400 ? [40, 50, 80] : R === 500 ? [50, 100] : [100, 125, 200, 250])
  const va = R / tA
  need(va >= 4 && Number.isInteger(va), 'speed unsuitable')
  const vb = rng.int(Math.max(2, Math.ceil(va * 0.5)), va - 1)
  const x = R - vb * tA
  need(x >= 5 && x <= R * 0.6, 'lead unsuitable')
  const [A, B] = pickNames(rng, 2)
  const head = `In a ${R} m race, ${A} beats ${B} by ${x} m. ${A} finishes the race in ${tA} seconds.`
  const form = rng.int(0, 3)
  const bLine = `${B} runs ${R} − ${x} = ${R - x} m while ${A} runs ${R} m in ${tA} s, so ${B}'s speed = ${R - x}/${tA} = ${fmt(vb)} m/s.`
  if (form === 1) {
    const q = nq(rng, SD, `${head} What is ${B}'s speed in m/s?`, vb, [R / tA, x / tA, (R + x) / tA, vb + 1], `${bLine}`, { post: ' m/s' })
    return ws(q, (R - x) / tA, `When ${A} finishes, ${B} is ${x} m short, so ${B} has run ${R} − ${x} = ${R - x} m in ${tA} s.`, `${B}'s speed = ${R - x} ÷ ${tA} = ${fmt((R - x) / tA)} m/s.`)
  }
  if (form === 2) {
    const kmh = toKmh(vb)
    need(Math.abs(kmh * 100 - Math.round(kmh * 100)) < 1e-6, 'km/h not clean')
    ensure(near(((R - x) / tA) * 3.6, kmh), 'km/h mismatch')
    const q = nq(rng, SD, `${head} What is ${B}'s speed in km/h?`, kmh, [vb, R / tA * 3.6, (R + x) / tA * 3.6, x / tA * 3.6], `${bLine}\nIn km/h = ${fmt(vb)} × 18/5 = ${fmt(kmh)} km/h.`, { post: ' km/h' })
    return ws(q, ((R - x) / tA) * 3.6, `When ${A} finishes, ${B} has run ${R - x} m in ${tA} s: ${fmt((R - x) / tA)} m/s.`, `m/s to km/h: × 18/5 = ${fmt((R - x) / tA)} × 18/5 = ${fmt(toKmh((R - x) / tA))} km/h.`)
  }
  const tB = F(R, vb)
  need(terminating(tB, 2), 'time not a clean decimal')
  ensure(feq(tB, fdiv(fmul(F(tA), F(R)), F(R - x))), 'beats time mismatch')
  if (form === 0) {
    const q = nq(rng, SD, `${head} How many seconds does ${B} take to run the whole race?`, tB, [tA + x / vb, tA * (R + x) / R, R / (R - x), tA + x], `${bLine}\n${B}'s time for ${R} m = ${R}/${fmt(vb)} = ${fmt(fval(tB))} s.`, { post: ' seconds' })
    return ws(q, R / ((R - x) / tA), bLine, `${B}'s time = ${R} ÷ ${fmt((R - x) / tA)} = ${fmt(R / ((R - x) / tA))} s.`)
  }
  const gap = fsub(tB, F(tA))
  need(terminating(gap, 2), 'gap not a clean decimal')
  const q = nq(rng, SD, `${head} By how many seconds does ${A} beat ${B}?`, gap, [x / vb + 1, x, x / va, tA * x / R], `${bLine}\n${B}'s time = ${R}/${fmt(vb)} = ${fmt(fval(tB))} s.\nMargin = ${fmt(fval(tB))} − ${tA} = ${fmt(fval(gap))} s.`, { post: ' seconds' })
  return ws(q, R / ((R - x) / tA) - tA, bLine, `${B} still needs ${x} m: ${x} ÷ ${fmt((R - x) / tA)} = ${fmt(x / ((R - x) / tA))} s.`, `So ${A} wins by ${fmt(x / ((R - x) / tA))} seconds.`)
}

/** Two finishing times: by how many metres A wins, the speed ratio, or A's time. */
function rcFromTimes(rng: Rng): Drafted {
  const R = rng.pick([400, 800, 1000, 1500])
  const tA = rng.int(10, 60) * 5
  const tB = tA + rng.int(1, 12) * 5
  const [A, B] = pickNames(rng, 2)
  const form = rng.int(0, 2)
  if (form === 0) {
    need((R * (tB - tA)) % tB === 0, 'beat not whole')
    const beat = (R * (tB - tA)) / tB
    ensure(near(R - (R * tA) / tB, beat), 'beat mismatch')
    need(beat >= 5 && beat <= R / 2, 'beat unsuitable')
    const q = nq(rng, SD, `${A} can run ${R} m in ${minSec(tA)} and ${B} can run it in ${minSec(tB)}. By how many metres does ${A} beat ${B} in a ${R} m race?`, beat, [(R * (tB - tA)) / tA, (tB - tA) * 5, R - beat, beat + 20], `When ${A} finishes (after ${tA} s) ${B} has run ${R} × ${tA}/${tB} = ${fmt((R * tA) / tB)} m.\n${A} wins by ${R} − ${fmt((R * tA) / tB)} = ${beat} m.`, { post: ' m' })
    return ws(q, ((tB - tA) / tB) * R, `${B} takes ${tB - tA} s longer, and that gap is a fraction ${tB - tA}/${tB} of ${B}'s whole run.`, `Beat = ${R} × ${tB - tA}/${tB} = ${fmt(((tB - tA) / tB) * R)} m.`)
  }
  if (form === 1) {
    const ans = ratioStr(tB, tA)
    const rq = strQ(rng, {
      topic: SD,
      stem: `${A} can run ${R} m in ${minSec(tA)} and ${B} can run it in ${minSec(tB)}. What is the ratio of the speed of ${A} to the speed of ${B}?`,
      correct: ans,
      wrong: [ratioStr(tA, tB), ratioStr(tB - tA, tA), ratioStr(tA + tB, tB), ratioStr(tB, tB - tA), ratioStr(tA, tB - tA), ratioStr(tB + 1, tA)],
      why: `Same distance, so speeds are inversely proportional to times: speed A : speed B = ${tB} : ${tA} = ${ans}.`,
    })
    return ws(rq, ratioStr(tB, tA), `Same distance, so speed is inversely proportional to time.`, `Speed A : speed B = time B : time A = ${tB} : ${tA}.`, `Divide by the common factor: ${ans}.`)
  }
  const x = R - (R * tA) / tB
  need(Number.isInteger(x) && x >= 5 && x <= R / 2, 'beat unsuitable')
  const q = nq(rng, SD, `In a ${R} m race ${A} beats ${B} by ${x} m. If ${B} takes ${minSec(tB)} to run the race, how many seconds does ${A} take?`, tA, [tB - x, (tB * (R + x)) / R, tB - (x * tB) / R - 5, tB * x / R], `${B} covers ${R} m in ${tB} s; ${A} covers ${R} m in the time ${B} covers ${R - x} m.\n${A}'s time = ${tB} × ${R - x}/${R} = ${tA} s.`, { post: ' seconds' })
  return ws(q, (tB * (R - x)) / R, `${A} runs ${R} m in the time ${B} runs ${R} − ${x} = ${R - x} m.`, `${A}'s time = ${tB} × ${R - x}/${R} = ${fmt((tB * (R - x)) / R)} s.`)
}

const RATIOS: [number, number][] = [[5, 4], [6, 5], [4, 3], [3, 2], [7, 6], [9, 8], [10, 9], [8, 7], [5, 3], [7, 5], [9, 7], [3, 1], [5, 2], [8, 5]]

/** Speed ratio, percentage faster, and the winning margin. */
function rcRatioBeat(rng: Rng): Drafted {
  const R = rng.pick([100, 200, 300, 400, 500, 600, 800, 1000, 1200])
  const [A, B] = pickNames(rng, 2)
  const form = rng.int(0, 2)
  if (form === 2) {
    const pct = rng.pick([10, 20, 25, 50, 100, 5, 40, 60, 75])
    need((R * pct) % (100 + pct) === 0, 'beat not whole')
    const beat = (R * pct) / (100 + pct)
    ensure(near(R - (R * 100) / (100 + pct), beat), 'percent beat mismatch')
    need(beat >= 5, 'beat tiny')
    const q = nq(rng, SD, `${A} runs ${pct}% faster than ${B}. In a ${R} m race, by how many metres does ${A} beat ${B}?`, beat, [(R * pct) / 100, R - (R * pct) / 100, (R * pct) / (100 - (pct > 90 ? 50 : pct)), beat + 10], `Speeds ${A} : ${B} = ${100 + pct} : 100.\nWhen ${A} runs ${R} m, ${B} runs ${R} × 100/${100 + pct} = ${fmt((R * 100) / (100 + pct))} m.\nBeat = ${R} − ${fmt((R * 100) / (100 + pct))} = ${beat} m.`, { post: ' m' })
    return ws(q, (R * pct) / (100 + pct), `Speeds A : B = ${100 + pct} : 100 (A is ${pct}% faster).`, `A's lead is ${pct} parts out of A's ${100 + pct}, so beat = ${R} × ${pct}/${100 + pct}.`, `= ${fmt((R * pct) / (100 + pct))} m.`)
  }
  const [p, q0] = rng.pick(RATIOS)
  need((R * (p - q0)) % p === 0, 'beat not whole')
  const beat = (R * (p - q0)) / p
  ensure(near(R - (R * q0) / p, beat), 'ratio beat mismatch')
  need(beat >= 5, 'beat tiny')
  if (form === 0) {
    const q = nq(rng, SD, `The speeds of ${A} and ${B} are in the ratio ${p} : ${q0}. In a ${R} m race, by how many metres does ${A} beat ${B}?`, beat, [(R * (p - q0)) / q0, R - beat, (R * q0) / p, (R * (p - q0)) / (p + q0)], `When ${A} runs ${R} m, ${B} runs ${R} × ${q0}/${p} = ${fmt((R * q0) / p)} m.\nBeat = ${R} − ${fmt((R * q0) / p)} = ${beat} m.`, { post: ' m' })
    return ws(q, (R * (p - q0)) / p, `In the same time distances are in the ratio of speeds: ${A} ${p} parts, ${B} ${q0} parts.`, `${A}'s lead = ${p} − ${q0} = ${p - q0} parts out of ${p}.`, `Beat = ${R} × ${p - q0}/${p} = ${fmt((R * (p - q0)) / p)} m.`)
  }
  const ans = ratioStr(R, R - beat)
  const rq = strQ(rng, {
    topic: SD,
    stem: `In a ${R} m race ${A} beats ${B} by ${beat} m. What is the ratio of the speeds of ${A} and ${B}?`,
    correct: ans,
    wrong: [ratioStr(R - beat, R), ratioStr(R, beat), ratioStr(beat, R), ratioStr(R + beat, R), ratioStr(R, R + beat), ratioStr(R - beat, beat)],
    why: `When ${A} has run ${R} m, ${B} has run ${R} − ${beat} = ${R - beat} m in the same time.\nSpeeds are in the ratio of distances: ${R} : ${R - beat} = ${ans}.`,
  })
  return ws(rq, ratioStr(R, R - beat), `Same time, so speeds are in the ratio of the distances run: A ran ${R} m, B ran ${R} − ${beat} = ${R - beat} m.`, `Speed A : speed B = ${R} : ${R - beat} = ${ans}.`)
}

/** Starts and dead heats. */
function rcStart(rng: Rng): Drafted {
  const [A, B] = pickNames(rng, 2)
  const form = rng.int(0, 2)
  if (form === 0) {
    const [p, q0] = rng.pick(RATIOS)
    const R = rng.pick([100, 200, 300, 400, 500, 600, 800, 1000, 1200])
    need((R * (p - q0)) % p === 0, 'start not whole')
    const S = (R * (p - q0)) / p
    need(S >= 5, 'start tiny')
    ensure(near((S * p) / (p - q0), R), 'race length mismatch')
    const q = nq(rng, SD, `The speeds of ${A} and ${B} are in the ratio ${p} : ${q0}. ${A} gives ${B} a start of ${S} m and the race ends in a dead heat. What is the length of the race (in metres)?`, R, [(S * q0) / (p - q0), S * p, S * (p + q0) / (p - q0), R - S], `In a dead heat ${A} runs R m while ${B} runs R − ${S} m, in the speed ratio ${p} : ${q0}.\n(R − ${S})/R = ${q0}/${p} ⇒ R(${p} − ${q0})/${p} = ${S}.\nR = ${S} × ${p}/${p - q0} = ${R} m.`, { post: ' m' })
    return ws(q, (S * p) / (p - q0), `Dead heat: the start equals A's lead, which is ${p} − ${q0} = ${p - q0} parts out of ${p} parts of the race.`, `${p - q0} parts = ${S} m, so 1 part = ${fmt(S / (p - q0))} m.`, `Race = ${p} parts = ${p} × ${fmt(S / (p - q0))} = ${fmt(p * (S / (p - q0)))} m.`)
  }
  if (form === 1) {
    const R = rng.pick([100, 200, 400, 800])
    const va = rng.pick([5, 8, 10, 20, 25])
    const vb = rng.int(2, va - 1)
    const diff = fsub(F(R, vb), F(R, va))
    need(terminating(diff, 2) && fval(diff) >= 2, 'gap unsuitable')
    const q = nq(rng, SD, `In a ${R} m race ${A} runs at ${va} m/s and ${B} at ${vb} m/s. How many seconds of a start should ${A} give ${B} so that they finish together?`, diff, [R / (va - vb), R / va, R / vb, (R * (va - vb)) / (va + vb)], `${A}'s time = ${R}/${va} = ${fmt(R / va)} s; ${B}'s time = ${R}/${vb} = ${fmt(R / vb)} s.\nStart = ${fmt(R / vb)} − ${fmt(R / va)} = ${fmt(fval(diff))} s.`, { post: ' seconds' })
    return ws(q, R / vb - R / va, `Times for the race: ${A} ${R} ÷ ${va} = ${fmt(R / va)} s, ${B} ${R} ÷ ${vb} = ${fmt(R / vb)} s.`, `For a dead heat ${B} must start earlier by the difference: ${fmt(R / vb)} − ${fmt(R / va)} = ${fmt(R / vb - R / va)} s.`)
  }
  const R1 = rng.pick([100, 200, 400, 500])
  const R2 = rng.pick([200, 300, 400, 500, 800, 1000])
  need(R1 !== R2, 'same length')
  const x = rng.int(1, 9) * 2 * (R1 >= 200 ? 2 : 1)
  need(x < R1 / 2 && (x * R2) % R1 === 0, 'start not whole')
  const ans = (x * R2) / R1
  ensure(near(R2 * (x / R1), ans), 'scaled start mismatch')
  const q = nq(rng, SD, `${A} can give ${B} a start of ${x} m in a ${R1} m race. What start can ${A} give ${B} in a ${R2} m race, over the same speeds?`, ans, [x, (x * R1) / R2, x + (R2 - R1) / 10, R2 - ans], `The start is the same fraction of the race each time: ${x}/${R1}.\nIn ${R2} m: ${R2} × ${x}/${R1} = ${fmt(ans)} m.`, { post: ' m' })
  return ws(q, (R2 * x) / R1, `Speeds are fixed, so the start grows in proportion to the race length: ${x} out of ${R1}.`, `Start = ${R2} × ${x}/${R1} = ${fmt((R2 * x) / R1)} m.`)
}

/** Chain of races: A beats B, B beats C. */
function rcThree(rng: Rng): Drafted {
  const R = rng.pick([100, 200, 500, 1000])
  const [A, B, C] = pickNames(rng, 3)
  const step = R === 100 ? 5 : R === 200 ? 10 : 25
  const x = rng.int(1, 6) * step
  const y = rng.int(1, 6) * step
  need(x < R / 2 && y < R / 2, 'leads too big')
  need(((R - x) * (R - y)) % R === 0, 'result not whole')
  const cRuns = ((R - x) * (R - y)) / R
  const z = R - cRuns
  ensure(near(R - (R * (R - x) * (R - y)) / (R * R), z), 'three-way mismatch')
  const form = rng.int(0, 2)
  if (form === 1) {
    const q = nq(rng, SD, `In a ${R} m race ${A} beats ${B} by ${x} m and ${A} beats ${C} by ${z} m. By how many metres does ${B} beat ${C} in the same race?`, y, [z - x, x + z - y, (z * x) / R, y + step], `When ${A} runs ${R} m: ${B} runs ${R - x} m and ${C} runs ${R - z} m.\nSo when ${B} runs ${R} m, ${C} runs ${R} × ${R - z}/${R - x} = ${fmt((R * (R - z)) / (R - x))} m.\n${B} beats ${C} by ${R} − ${fmt((R * (R - z)) / (R - x))} = ${y} m.`, { post: ' m' })
    const bC = R - (R * (R - z)) / (R - x)
    return ws(q, bC, `In the time ${A} runs ${R}: ${B} runs ${R - x}, ${C} runs ${R - z}. So ${C}'s speed is ${R - z}/${R - x} of ${B}'s.`, `In a ${R} m race ${C} runs ${R} × ${R - z}/${R - x} = ${fmt((R * (R - z)) / (R - x))} m when ${B} finishes.`, `${B} beats ${C} by ${R} − ${fmt((R * (R - z)) / (R - x))} = ${fmt(bC)} m.`)
  }
  const stem = form === 0 ? `In a ${R} m race ${A} beats ${B} by ${x} m and ${B} beats ${C} by ${y} m. By how many metres does ${A} beat ${C} in a ${R} m race?` : `In a ${R} m race ${A} can give ${B} a start of ${x} m and ${B} can give ${C} a start of ${y} m. What start can ${A} give ${C} in a ${R} m race?`
  const q = nq(rng, SD, stem, z, [x + y, (x * y) / R, R - x - y, z + step], `${A} runs ${R} m while ${B} runs ${R - x} m. ${B} runs ${R} m while ${C} runs ${R - y} m.\nWhen ${A} runs ${R} m, ${C} runs ${R - x} × ${R - y}/${R} = ${fmt(cRuns)} m.\n${A} beats ${C} by ${R} − ${fmt(cRuns)} = ${z} m.`, { post: ' m' })
  return ws(q, R - ((R - x) * (R - y)) / R, `When ${A} has run ${R}: ${B} has run ${R - x}. When ${B} has run ${R}: ${C} has run ${R - y}.`, `So when ${B} has run ${R - x}, ${C} has run ${R - x} × ${R - y}/${R} = ${fmt(((R - x) * (R - y)) / R)} m.`, `${A}'s lead over ${C} = ${R} − ${fmt(((R - x) * (R - y)) / R)} = ${fmt(R - ((R - x) * (R - y)) / R)} m.`)
}

/** Two runners on a circular track: first meeting, or how many times they meet. */
function rcCircMeet(rng: Rng): Drafted {
  const v1 = rng.pick([18, 27, 36, 45, 54, 63, 72])
  const v2 = rng.pick([9, 18, 27, 36, 45, 54])
  need(v1 !== v2, 'same speed')
  const [hi, lo] = v1 > v2 ? [v1, v2] : [v2, v1]
  const sameDir = rng.chance(0.5)
  const rel = sameDir ? hi - lo : hi + lo
  const relMs = toMs(rel)
  const t = rng.int(20, 120)
  const L = relMs * t
  need(Number.isInteger(L) && L % 10 === 0 && L >= 200 && L <= 2000, 'track unsuitable')
  const form = rng.int(0, 2)
  const dir = sameDir ? 'in the same direction' : 'in opposite directions'
  const relTxt = sameDir ? `${hi} − ${lo}` : `${hi} + ${lo}`
  const relLine = `${sameDir ? 'Same direction: subtract' : 'Opposite directions: add'} the speeds: ${relTxt} = ${rel} km/h = ${rel} × 5/18 = ${fmt(relMs)} m/s.`
  if (form === 0) {
    ensure(near((L * 18) / (5 * rel), t), 'circular meet mismatch')
    const q = nq(rng, SD, `Two runners start together from the same point of a circular track ${L} m long and run ${dir} at ${hi} km/h and ${lo} km/h. After how many seconds do they meet for the first time?`, t, [(L * 18) / (5 * (sameDir ? hi + lo : hi - lo)), L / toMs(hi), t + 10, t * 2], `${relLine}\nThey meet when the faster has gained ${sameDir ? 'one full lap' : 'covered a full lap between them'}: ${L} m.\nTime = ${L}/${fmt(relMs)} = ${t} s.`, { post: ' seconds' })
    return ws(q, L / toMs(rel), relLine, `First meeting after ${sameDir ? 'a lap is gained' : 'together they cover one lap'}: ${L} ÷ ${fmt(toMs(rel))} = ${fmt(L / toMs(rel))} s.`)
  }
  if (form === 1) {
    ensure(near(relMs * t, L), 'track length mismatch')
    const q = nq(rng, SD, `Two runners start together from the same point of a circular track and run ${dir} at ${hi} km/h and ${lo} km/h. They meet for the first time after ${t} seconds. What is the length of the track (in metres)?`, L, [toMs(hi) * t, toMs(sameDir ? hi + lo : hi - lo) * t, L + 50, L - 50 > 0 ? L - 50 : L + 100], `${relLine}\nTrack = relative speed × time = ${fmt(relMs)} × ${t} = ${L} m.`, { post: ' m' })
    return ws(q, toMs(rel) * t, relLine, `Track = relative speed × time to first meeting = ${fmt(toMs(rel))} × ${t} = ${fmt(toMs(rel) * t)} m.`)
  }
  const T = rng.int(3, 15)
  const total = 60 * T * relMs
  need((60 * T * relMs) % L !== 0 && total / L >= 2, 'meeting count unsuitable')
  let count = 0
  while ((count + 1) * L <= total) count++
  ensure(count === Math.floor(total / L), 'meeting count mismatch')
  const q = nq(rng, SD, `Two runners start together from the same point of a circular track ${L} m long and run ${dir} at ${hi} km/h and ${lo} km/h. How many times do they meet in ${T} minutes (not counting the start)?`, count, [Math.ceil(total / L), count + 1, count - 1 > 0 ? count - 1 : count + 2, Math.floor((60 * T * toMs(hi)) / L)], `${relLine}\nIn ${T} min = ${60 * T} s they gain/cover ${fmt(relMs)} × ${60 * T} = ${fmt(total)} m of relative distance.\nMeetings = ${fmt(total)}/${L} = ${fmt(total / L)}, so ${count} full meetings.`, { post: count === 1 ? ' time' : ' times' })
  return ws(q, Math.floor((60 * T * toMs(rel)) / L), relLine, `Relative distance in ${T} min (${60 * T} s) = ${fmt(toMs(rel))} × ${60 * T} = ${fmt(60 * T * toMs(rel))} m.`, `One meeting per ${L} m: ${fmt(60 * T * toMs(rel))} ÷ ${L} = ${fmt((60 * T * toMs(rel)) / L)}, take the whole number.`)
}

/** Lap times on a circular track: meeting and overtaking. */
function rcCircLap(rng: Rng): Drafted {
  const a = rng.int(6, 30) * 5
  const b = a + rng.int(1, 12) * 5
  const [A, B] = pickNames(rng, 2)
  const form = rng.int(0, 2)
  if (form === 1) {
    const sum = F(a * b, a + b)
    need(terminating(sum, 2), 'time not a clean decimal')
    ensure(feq(sum, fdiv(F(1), fadd(F(1, a), F(1, b)))), 'opposite lap mismatch')
    const q = nq(rng, SD, `${A} and ${B} start together from the same point of a circular track and run in opposite directions. ${A} completes a lap in ${a} seconds and ${B} in ${b} seconds. After how many seconds do they meet for the first time?`, sum, [(a * b) / (b - a), (a + b) / 2, a + b, lcm(a, b)], `In one second they cover 1/${a} + 1/${b} of a lap together.\nThey meet after one full lap together: time = ${a} × ${b}/(${a} + ${b}) = ${fmt(fval(sum))} s.`, { post: ' seconds' })
    return ws(q, (a * b) / (a + b), `Opposite directions: laps add, 1/${a} + 1/${b} laps per second.`, `Time for one lap together = ${a} × ${b} ÷ (${a} + ${b}) = ${a * b} ÷ ${a + b} = ${fmt((a * b) / (a + b))} s.`)
  }
  const gain = F(a * b, b - a)
  need(terminating(gain, 2) && fval(gain) <= 2000, 'time not a clean decimal')
  ensure(feq(gain, fdiv(F(1), fsub(F(1, a), F(1, b)))), 'same-direction lap mismatch')
  if (form === 0) {
    const q = nq(rng, SD, `${A} and ${B} start together from the same point of a circular track and run in the same direction. ${A} completes a lap in ${a} seconds and ${B} in ${b} seconds. After how many seconds will ${A} overtake ${B} for the first time?`, gain, [(a * b) / (a + b), b - a, lcm(a, b) / 2, a + b], `In one second ${A} gains 1/${a} − 1/${b} of a lap on ${B}.\nOvertaking needs a full lap gained: time = ${a} × ${b}/(${b} − ${a}) = ${fmt(fval(gain))} s.`, { post: ' seconds' })
    return ws(q, (a * b) / (b - a), `Same direction: the faster gains 1/${a} − 1/${b} of a lap each second.`, `Gain one full lap: time = ${a} × ${b} ÷ (${b} − ${a}) = ${a * b} ÷ ${b - a} = ${fmt((a * b) / (b - a))} s.`)
  }
  const laps = F(b, b - a)
  need(laps.d === 1 && fval(laps) >= 2, 'laps not whole')
  ensure(feq(fdiv(gain, F(a)), laps), 'laps mismatch')
  const q = nq(rng, SD, `${A} and ${B} start together from the same point of a circular track and run in the same direction. ${A} completes a lap in ${a} seconds and ${B} in ${b} seconds. How many laps has ${A} completed when ${A} first overtakes ${B}?`, laps, [fval(laps) - 1, fval(laps) + 1, (b - a), fval(laps) * 2], `Time to overtake = ${a} × ${b}/(${b} − ${a}) = ${fmt(fval(gain))} s.\nLaps by ${A} = ${fmt(fval(gain))}/${a} = ${fmt(fval(laps))}.`, { post: ' laps' })
  return ws(q, (a * b) / (b - a) / a, `Overtaking happens when ${A} has gained one lap: time = ${a} × ${b} ÷ (${b} − ${a}) = ${fmt((a * b) / (b - a))} s.`, `${A}'s laps = ${fmt((a * b) / (b - a))} ÷ ${a} = ${fmt((a * b) / (b - a) / a)}; it is just b ÷ (b − a) = ${b} ÷ ${b - a}.`)
}

/** Meeting again at the starting point: LCM of the lap times. */
function rcCircStart(rng: Rng): Drafted {
  const form = rng.int(0, 2)
  const pool = [12, 15, 18, 20, 24, 30, 36, 40, 45, 48, 50, 60, 72, 80, 90]
  const [A, B, C] = pickNames(rng, 3)
  if (form === 1) {
    const [a, b, c] = rng.sample(pool, 3)
    const L = lcmAll([a, b, c])
    need(L <= 1800, 'lcm too large')
    ensure(L % a === 0 && L % b === 0 && L % c === 0 && [a, b, c].every((x) => x <= L), 'lcm mismatch')
    const q = nq(rng, SD, `${A}, ${B} and ${C} start together from the same point of a circular track and run in the same direction, taking ${a} seconds, ${b} seconds and ${c} seconds respectively for one lap. After how many seconds will they all be at the starting point together again?`, L, [a + b + c, (a * b * c) / 100, Math.max(a, b, c) * 2, L / 2], `They are all at the start together after a time that is a multiple of every lap time: the LCM.\nLCM(${a}, ${b}, ${c}) = ${L} seconds.`, { post: ' seconds' })
    return ws(q, lcmAll([a, b, c]), `Back at the start together = LCM of the three lap times.`, `LCM(${a}, ${b}, ${c}): factor each, take the highest power of every prime.`, `LCM = ${lcmAll([a, b, c])} seconds.`)
  }
  const [a, b] = rng.sample(pool, 2)
  const L = lcm(a, b)
  need(L <= 1200 && L > Math.max(a, b), 'lcm unsuitable')
  ensure(L % a === 0 && L % b === 0, 'lcm mismatch')
  if (form === 0) {
    const q = nq(rng, SD, `${A} and ${B} start together from the same point of a circular track and run in the same direction, taking ${a} seconds and ${b} seconds respectively for one lap. After how many seconds will they meet again at the starting point?`, L, [a + b, (a * b) / 10, (a * b) / (a + b) * 2, L * 2], `They are both at the start after a time that is a multiple of ${a} and of ${b}: the LCM.\nLCM(${a}, ${b}) = ${L} seconds.`, { post: ' seconds' })
    return ws(q, lcm(a, b), `Both are at the starting point after a time that is a multiple of ${a} and of ${b}: the LCM.`, `LCM(${a}, ${b}) = ${a * b} ÷ HCF = ${a * b} ÷ ${(a * b) / L} = ${L} seconds.`)
  }
  const faster = Math.min(a, b)
  const laps = L / faster
  const q = nq(rng, SD, `${A} and ${B} start together from the same point of a circular track and run in the same direction, taking ${a} seconds and ${b} seconds respectively for one lap. How many laps will the faster runner have completed when they are first together at the starting point again?`, laps, [L / Math.max(a, b), laps + 1, laps - 1 > 0 ? laps - 1 : laps + 2, a + b], `They are together at the start after LCM(${a}, ${b}) = ${L} seconds.\nThe faster runner takes ${faster} s per lap: ${L}/${faster} = ${laps} laps.`, { post: laps === 1 ? ' lap' : ' laps' })
  return ws(q, lcm(a, b) / faster, `Time together at the start = LCM(${a}, ${b}) = ${lcm(a, b)} seconds.`, `The faster runner (${faster} s per lap) completes ${lcm(a, b)} ÷ ${faster} = ${fmt(lcm(a, b) / faster)} laps.`)
}

/** A head start, different starting points, and catching up. */
function rcDiffStart(rng: Rng): Drafted {
  const [A, B] = pickNames(rng, 2)
  const form = rng.int(0, 2)
  if (form === 0) {
    const R = rng.pick([100, 200, 400, 500, 800])
    const va = rng.int(5, 12)
    const vb = rng.int(3, va - 1)
    const d = rng.int(1, 8) * 10
    need(d < R / 2, 'head start too large')
    const tB = F(R - d, vb)
    const tA = F(R, va)
    const diff = fsub(tB, tA)
    need(fval(diff) > 0 && terminating(diff, 2) && fval(diff) >= 1, 'margin unsuitable')
    const q = nq(rng, SD, `In a ${R} m race ${A} runs at ${va} m/s and ${B} at ${vb} m/s, but ${B} is given a ${d} m start. By how many seconds does ${A} win?`, diff, [R / vb - R / va, d / va, d / vb, fval(tB)], `${A} runs ${R} m: ${R}/${va} = ${fmt(R / va)} s.\n${B} runs ${R} − ${d} = ${R - d} m: ${R - d}/${vb} = ${fmt((R - d) / vb)} s.\n${A} wins by ${fmt((R - d) / vb)} − ${fmt(R / va)} = ${fmt(fval(diff))} s.`, { post: ' seconds' })
    return ws(q, (R - d) / vb - R / va, `${A} runs the full ${R} m: ${R} ÷ ${va} = ${fmt(R / va)} s.`, `${B} runs only ${R} − ${d} = ${R - d} m: ${R - d} ÷ ${vb} = ${fmt((R - d) / vb)} s.`, `Margin = ${fmt((R - d) / vb)} − ${fmt(R / va)} = ${fmt((R - d) / vb - R / va)} s.`)
  }
  const va = rng.int(5, 15)
  const vb = rng.int(2, va - 1)
  const gap = va - vb
  const t = rng.int(4, 30)
  const d = gap * t
  need(d >= 20 && d <= 400, 'gap unsuitable')
  if (form === 1) {
    ensure(near(d / (va - vb), t), 'catch-up mismatch')
    const q = nq(rng, SD, `${B} is running at ${vb} m/s and is ${d} m ahead of ${A}, who is running at ${va} m/s in the same direction. After how many seconds will ${A} catch up with ${B}?`, t, [d / (va + vb), d / va, d / vb, t + 2], `${A} gains ${va} − ${vb} = ${gap} m every second.\nTime = ${d}/${gap} = ${t} s.`, { post: ' seconds' })
    return ws(q, d / (va - vb), `Same direction: relative speed = ${va} − ${vb} = ${gap} m/s.`, `Time = gap ÷ relative speed = ${d} ÷ ${gap} = ${fmt(d / gap)} s.`)
  }
  const dist = va * t
  ensure(near(vb * t + d, dist), 'catch-up point mismatch')
  const q = nq(rng, SD, `${B} is running at ${vb} m/s and is ${d} m ahead of ${A}, who is running at ${va} m/s in the same direction. How many metres will ${A} have run when ${A} catches up with ${B}?`, dist, [vb * t, d + dist, d * va / (va + vb), dist + gap], `${A} gains ${gap} m per second, so catches up in ${d}/${gap} = ${t} s.\n${A} runs ${va} × ${t} = ${dist} m.`, { post: ' m' })
  return ws(q, va * (d / gap), `Relative speed = ${va} − ${vb} = ${gap} m/s, so the catch-up time is ${d} ÷ ${gap} = ${fmt(d / gap)} s.`, `Distance run by ${A} = ${va} × ${fmt(d / gap)} = ${fmt(va * (d / gap))} m.`)
}

/** Two runners from opposite ends of a straight track. */
function rcStraightMeet(rng: Rng): Drafted {
  const [A, B] = pickNames(rng, 2)
  const va = rng.int(4, 12)
  const vb = rng.int(3, 11)
  need(va !== vb, 'same speed')
  const t = rng.int(10, 60)
  const D = (va + vb) * t
  need(D <= 1500 && D % 10 === 0, 'track unsuitable')
  const form = rng.int(0, 2)
  const head = `${A} and ${B} start together from the opposite ends of a straight road and run towards each other at ${va} m/s and ${vb} m/s respectively.`
  if (form === 0) {
    ensure(near(D / (va + vb), t), 'straight meet mismatch')
    const q = nq(rng, SD, `${head} If the road is ${fmt(D)} m long, after how many seconds do they meet?`, t, [D / Math.abs(va - vb), D / va, D / vb, t + 5], `Closing speed = ${va} + ${vb} = ${va + vb} m/s.\nTime = ${fmt(D)}/${va + vb} = ${t} s.`, { post: ' seconds' })
    return ws(q, D / (va + vb), `They approach each other, so add the speeds: ${va} + ${vb} = ${va + vb} m/s.`, `Time = ${fmt(D)} ÷ ${va + vb} = ${fmt(D / (va + vb))} s.`)
  }
  if (form === 1) {
    const dist = va * t
    ensure(near(D - vb * t, dist), 'straight meeting point mismatch')
    const q = nq(rng, SD, `${head} If the road is ${fmt(D)} m long, how far from ${A}'s starting end do they meet (in metres)?`, dist, [vb * t, D / 2, (D * vb) / (va + vb) + 10, D - dist + 20], `Closing speed = ${va} + ${vb} = ${va + vb} m/s; time = ${fmt(D)}/${va + vb} = ${t} s.\nDistance from ${A}'s end = ${va} × ${t} = ${dist} m.`, { post: ' m' })
    return ws(q, (D * va) / (va + vb), `In the same time the distances are in the ratio of the speeds ${va} : ${vb}.`, `${A}'s share of the road = ${fmt(D)} × ${va}/${va + vb} = ${fmt((D * va) / (va + vb))} m.`)
  }
  const q = nq(rng, SD, `${head} They meet after ${t} seconds. What is the length of the road (in metres)?`, D, [Math.abs(va - vb) * t, va * t, vb * t, (va + vb) * (t + 5)], `Closing speed = ${va} + ${vb} = ${va + vb} m/s.\nRoad = ${va + vb} × ${t} = ${fmt(D)} m.`, { post: ' m' })
  return ws(q, (va + vb) * t, `Together they cover the whole road: closing speed ${va} + ${vb} = ${va + vb} m/s.`, `Road = ${va + vb} × ${t} = ${fmt((va + vb) * t)} m.`)
}

// ================================================================================================ the group
type Gen = (rng: Rng, d: MockDifficulty) => Drafted

const T = (name: string, gen: Gen) => ({ name, gen })

export const GROUP: ChapterGroup = {
  chapters: [
    {
      id: 'trains',
      title: 'Problems on Trains',
      blurb: 'Crossing a pole, platform or bridge, a man on the track, trains meeting and overtaking, km/h and m/s.',
      icon: '🚂',
      topic: 'speed-distance',
      levels: {
        easy: ['tr2-pole', 'tr2-conv', 'tr2-bridge', 'tr2-man', 'sd-trainplatform'],
        medium: ['tr2-pole', 'tr2-bridge', 'tr2-man', 'tr2-passintrain', 'tr2-stoppage', 'tr2-meetdist', 'tr2-twobridges', 'sd-trainplatform', 'sd-trains'],
        hard: ['tr2-bridge', 'tr2-man', 'tr2-passintrain', 'tr2-twobridges', 'tr2-equal', 'tr2-sqrt', 'tr2-twomen', 'tr2-meetdist', 'tr2-stoppage', 'sd-trains'],
      },
    },
    {
      id: 'pipes-cisterns',
      title: 'Pipes & Cisterns',
      blurb: 'Pipes together, a leak, closing a pipe midway, alternate filling, rates in litres and the ratio of rates.',
      icon: '🚰',
      topic: 'time-work',
      levels: {
        easy: ['pc2-together', 'pc2-litres', 'pc2-part', 'pc2-ratio', 'tw-pipes'],
        medium: ['pc2-together', 'pc2-closed', 'pc2-leak', 'pc2-three', 'pc2-ratio', 'pc2-litres', 'pc2-part', 'pc2-alternate', 'tw-pipes'],
        hard: ['pc2-alternate', 'pc2-closed', 'pc2-leak', 'pc2-three', 'pc2-ratio', 'pc2-litres', 'tw-pipes'],
      },
    },
    {
      id: 'races-games',
      title: 'Races & Games',
      blurb: 'A beats B by a distance or a time, starts and dead heats, chains of races, runners on a circular track.',
      icon: '🏁',
      topic: 'speed-distance',
      levels: {
        easy: ['rc2-beats', 'rc2-fromtimes', 'rc2-ratiobeat', 'rc2-start', 'rc2-straightmeet'],
        medium: ['rc2-beats', 'rc2-ratiobeat', 'rc2-start', 'rc2-three', 'rc2-diffstart', 'rc2-circmeet', 'rc2-circstart', 'sd-race'],
        hard: ['rc2-three', 'rc2-diffstart', 'rc2-circmeet', 'rc2-circlap', 'rc2-circstart', 'rc2-start', 'rc2-beats', 'rc2-fromtimes', 'sd-race'],
      },
    },
  ],
  templates: [
    T('tr2-pole', (r) => trPole(r)),
    T('tr2-conv', (r) => trConv(r)),
    T('tr2-bridge', (r) => trBridge(r)),
    T('tr2-man', (r) => trMan(r)),
    T('tr2-passintrain', (r) => trPassInTrain(r)),
    T('tr2-twobridges', (r) => trTwoBridges(r)),
    T('tr2-equal', (r) => trEqual(r)),
    T('tr2-sqrt', (r) => trSqrt(r)),
    T('tr2-stoppage', (r) => trStoppage(r)),
    T('tr2-meetdist', (r) => trMeet(r)),
    T('tr2-twomen', (r) => trTwoMen(r)),
    T('pc2-together', (r) => pcTogether(r)),
    T('pc2-alternate', (r) => pcAlternate(r)),
    T('pc2-closed', (r) => pcClosed(r)),
    T('pc2-leak', (r) => pcLeak(r)),
    T('pc2-three', (r) => pcThree(r)),
    T('pc2-ratio', (r) => pcRatio(r)),
    T('pc2-litres', (r) => pcLitres(r)),
    T('pc2-part', (r) => pcPart(r)),
    T('rc2-beats', (r) => rcBeats(r)),
    T('rc2-fromtimes', (r) => rcFromTimes(r)),
    T('rc2-ratiobeat', (r) => rcRatioBeat(r)),
    T('rc2-start', (r) => rcStart(r)),
    T('rc2-three', (r) => rcThree(r)),
    T('rc2-circmeet', (r) => rcCircMeet(r)),
    T('rc2-circlap', (r) => rcCircLap(r)),
    T('rc2-circstart', (r) => rcCircStart(r)),
    T('rc2-diffstart', (r) => rcDiffStart(r)),
    T('rc2-straightmeet', (r) => rcStraightMeet(r)),
  ],
  rules: {},
}
