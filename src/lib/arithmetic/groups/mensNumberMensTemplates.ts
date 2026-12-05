// Extra Mensuration templates (mn2-*). Each builds its answer one way, checks it a second way (ensure) and carries its own shortcut.
import type { Rng } from '../../mocks/rng'
import type { MockDifficulty } from '../../mocks/types'
import { ensure, need, nq, ratioStr, strQ } from '../../mocks/quant/util'
import type { Drafted } from '../boats'
import { f, gcd, rs } from '../shortcutKit'
import { BASE_TRIPLES, factorText, factorize, hyp, pi, sqText, tripleText, withSc } from './mensNumberKit'

const TOPIC = 'mensuration' as const
const PI_NOTE = '(Take π = 22/7.)'
const isSquare = (n: number) => Number.isInteger(Math.sqrt(n))

// ------------------------------------------------------------------------------------------------------------------ cubes
function cube(rng: Rng): Drafted {
  const form = rng.int(0, 3)
  if (form === 0) {
    const s = rng.int(3, 20)
    const V = s ** 3
    ensure(Math.round(Math.cbrt(V)) === s, 'cube root mismatch')
    const T = 6 * s * s
    const q = nq(rng, TOPIC, `The volume of a cube is ${V} cm³. What is its total surface area (in cm²)?`, T, [4 * s * s, s * s, 6 * s, V * 6 / s], `Side = ∛${V} = ${s} cm.\nTotal surface area = 6 × ${s}² = ${T} cm².`, { post: ' cm²' })
    return withSc(q, T, `Cube root of ${f(V)}: ${s} × ${s} × ${s} = ${f(V)}, so side = ${s} cm.`, `Side² = ${sqText(s)}; TSA = 6 × ${f(s * s)} = ${f(T)} cm².`)
  }
  if (form === 1) {
    const s = rng.int(3, 20)
    const T = 6 * s * s
    need(T % 6 === 0, 'tsa')
    const V = s ** 3
    const q = nq(rng, TOPIC, `The total surface area of a cube is ${T} cm². What is its volume (in cm³)?`, V, [s * s, T * s, 4 * s ** 3, s ** 3 + s], `Side² = ${T}/6 = ${s * s}, so side = ${s} cm.\nVolume = ${s}³ = ${V} cm³.`, { post: ' cm³' })
    return withSc(q, V, `TSA = 6 × side², so side² = ${f(T)} ÷ 6 = ${s * s} and side = ${s} cm.`, `Volume = ${s}³ = ${s * s} × ${s} = ${f(V)} cm³.`)
  }
  if (form === 2) {
    const [a, b, c, k] = rng.pick<[number, number, number, number]>([[3, 4, 5, 6], [1, 6, 8, 9]].flatMap(([x, y, z, w]) => [1, 2, 3, 4].map((m): [number, number, number, number] => [x * m, y * m, z * m, w * m])))
    ensure(a ** 3 + b ** 3 + c ** 3 === k ** 3, 'melted cubes mismatch')
    const q = nq(rng, TOPIC, `Three cubes of sides ${a} cm, ${b} cm and ${c} cm are melted to form a single cube. What is the side of the new cube (in cm)?`, k, [a + b + c, c + 1, k + 1, Math.round((a + b + c) / 2)], `Total volume = ${a}³ + ${b}³ + ${c}³ = ${a ** 3} + ${b ** 3} + ${c ** 3} = ${k ** 3} cm³.\nSide = ∛${k ** 3} = ${k} cm.`, { post: ' cm' })
    const sum = a ** 3 + b ** 3 + c ** 3
    const side = Math.round(Math.cbrt(sum))
    const m = gcd(a, gcd(b, c))
    const base = [a / m, b / m, c / m]
    const kb = Math.round(Math.cbrt(base[0] ** 3 + base[1] ** 3 + base[2] ** 3))
    return withSc(q, side, `Melting keeps the volume: ${a}³ + ${b}³ + ${c}³ = ${f(a ** 3)} + ${f(b ** 3)} + ${f(c ** 3)} = ${f(sum)}.`, `∛${f(sum)} = ${side} cm (${side} × ${side} × ${side} = ${f(side ** 3)}).`, `Memory aid: ${base.join(', ')}${m > 1 ? ` (the sides are ${m} × these)` : ''} satisfy ${base[0]}³ + ${base[1]}³ + ${base[2]}³ = ${kb}³${m > 1 ? `, so the side is ${m} × ${kb} = ${m * kb}` : ''}.`)
  }
  for (let tries = 0; tries < 100; tries++) {
    const s = rng.pick([6, 8, 10, 12, 14, 15, 16, 18, 20, 24])
    const m = rng.pick([1, 2, 3, 4])
    const n = rng.pick([1, 2, 3, 4])
    if (s % (m * n) !== 0) continue
    const dims = [s * m, s * n, s / (m * n)].sort((x, y) => y - x)
    if (new Set(dims).size < 2 && m === 1 && n === 1) continue
    const V = dims[0] * dims[1] * dims[2]
    ensure(V === s ** 3, 'cuboid-to-cube volume')
    const q = nq(rng, TOPIC, `A cuboid of dimensions ${dims[0]} cm × ${dims[1]} cm × ${dims[2]} cm is melted and recast into a cube. What is the side of the cube (in cm)?`, s, [Math.round((dims[0] + dims[1] + dims[2]) / 3), s + 2, s - 1, dims[0]], `Volume = ${dims[0]} × ${dims[1]} × ${dims[2]} = ${V} cm³.\nSide = ∛${V} = ${s} cm.`, { post: ' cm' })
    const fa = factorize(V)
    const side = fa.reduce((acc, [p, e]) => acc * p ** (e / 3), 1)
    return withSc(q, side, `Volume = ${dims.join(' × ')} = ${f(V)}; in prime factors ${factorText(V)}.`, `Take one of every three equal factors for the cube root: side = ${side} cm.`)
  }
  throw new Error('cube: no cuboid found')
}

// ------------------------------------------------------------------------------------------------------------------ rooms
const ROD_TRIPLES: [number, number, number, number][] = [[1, 2, 2, 3], [2, 3, 6, 7], [2, 4, 4, 6], [4, 4, 7, 9], [2, 6, 9, 11], [3, 4, 12, 13], [4, 8, 8, 12], [6, 6, 7, 11], [1, 4, 8, 9], [2, 10, 11, 15], [6, 10, 15, 19]]
function room(rng: Rng): Drafted {
  const form = rng.int(0, 3)
  const l = rng.int(5, 16)
  const b = rng.int(4, 12)
  const h = rng.int(3, 5)
  const rate = rng.pick([10, 12, 15, 18, 20, 25])
  const walls = 2 * h * (l + b)
  ensure(walls === 2 * l * h + 2 * b * h, 'walls mismatch')
  if (form === 0) {
    const q = nq(rng, TOPIC, `A room is ${l} m long, ${b} m wide and ${h} m high. What is the cost of painting its four walls at ₹${rate} per m²?`, walls * rate, [l * b * rate, (walls + l * b) * rate, walls, 2 * (l + b) * rate], `Area of four walls = 2h(l + b) = 2 × ${h} × (${l} + ${b}) = ${walls} m².\nCost = ${walls} × ${rate} = ₹${walls * rate}.`, { pre: '₹' })
    return withSc(q, walls * rate, `Four walls = perimeter of the floor × height = 2 × (${l} + ${b}) × ${h} = ${2 * (l + b)} × ${h} = ${walls} m².`, `Cost = ${f(walls)} × ₹${rate} = ${rs(walls * rate)}.`)
  }
  if (form === 1) {
    const [dw, dh] = rng.pick([[2, 1], [3, 1], [2, 2], [1, 2]])
    const [ww, wh] = rng.pick([[1, 1], [2, 1], [1, 2]])
    const cut = dw * dh + 2 * ww * wh
    need(walls > cut + 20, 'walls too small')
    const paint = walls - cut
    const q = nq(rng, TOPIC, `A room is ${l} m long, ${b} m wide and ${h} m high. It has one door of ${dw} m × ${dh} m and two windows of ${ww} m × ${wh} m each. What is the cost of painting its four walls at ₹${rate} per m², leaving out the door and windows?`, paint * rate, [walls * rate, (walls - dw * dh) * rate, (walls - ww * wh) * rate, (walls + cut) * rate], `Four walls = 2 × ${h} × (${l} + ${b}) = ${walls} m².\nDoor and windows = ${dw * dh} + 2 × ${ww * wh} = ${cut} m².\nPaintable area = ${walls} − ${cut} = ${paint} m².\nCost = ${paint} × ${rate} = ₹${paint * rate}.`, { pre: '₹' })
    return withSc(q, paint * rate, `Four walls = 2 × (${l} + ${b}) × ${h} = ${walls} m².`, `Take away the door (${dw} × ${dh} = ${dw * dh}) and two windows (2 × ${ww} × ${wh} = ${2 * ww * wh}): ${walls} − ${cut} = ${paint} m².`, `Cost = ${paint} × ₹${rate} = ${rs(paint * rate)}.`)
  }
  if (form === 2) {
    for (let tries = 0; tries < 50; tries++) {
      const t = rng.pick([20, 25, 40, 50, 10])
      const L = rng.int(4, 16)
      const B = rng.int(3, 12)
      if ((100 * L) % t !== 0 || (100 * B) % t !== 0) continue
      const count = ((100 * L) / t) * ((100 * B) / t)
      ensure(count === (L * B * 10000) / (t * t), 'tile count mismatch')
      const q = nq(rng, TOPIC, `How many square tiles of side ${t} cm are needed to cover the floor of a room ${L} m long and ${B} m wide?`, count, [Math.round((L * B * 100) / t), count + 20, count - 10 > 0 ? count - 10 : count + 30, (L * B * 100) / (t * t) + 50], `Along the length: ${L * 100}/${t} = ${(100 * L) / t} tiles; along the width: ${B * 100}/${t} = ${(100 * B) / t} tiles.\nNumber of tiles = ${(100 * L) / t} × ${(100 * B) / t} = ${count}.`)
      return withSc(q, count, `Count along each side in cm: ${L} m = ${L * 100} cm → ${L * 100} ÷ ${t} = ${(100 * L) / t}; ${B} m = ${B * 100} cm → ${B * 100} ÷ ${t} = ${(100 * B) / t}.`, `Tiles = ${(100 * L) / t} × ${(100 * B) / t} = ${f(count)}.`)
    }
    throw new Error('room: no tile size found')
  }
  const [x, y, z, d] = rng.pick(ROD_TRIPLES)
  ensure(x * x + y * y + z * z === d * d, 'rod triple')
  const [rl, rb, rh] = rng.shuffle([x, y, z])
  const q = nq(rng, TOPIC, `What is the length of the longest rod (in metres) that can be placed in a room ${rl} m long, ${rb} m wide and ${rh} m high?`, d, [rl + rb + rh, hyp(rl, rb), d + 1, d - 1 > 0 ? d - 1 : d + 3], `Longest rod = diagonal = √(${rl}² + ${rb}² + ${rh}²) = √${rl * rl + rb * rb + rh * rh} = ${d} m.`, { post: ' m' })
  const sumSq = rl * rl + rb * rb + rh * rh
  return withSc(q, Math.round(Math.sqrt(sumSq)), `The longest rod is the room's diagonal = √(l² + b² + h²).`, `${rl}² + ${rb}² + ${rh}² = ${rl * rl} + ${rb * rb} + ${rh * rh} = ${sumSq}, and √${sumSq} = ${Math.round(Math.sqrt(sumSq))} m.`)
}

// ------------------------------------------------------------------------------------------------------------------ wheels
function wheel(rng: Rng): Drafted {
  const form = rng.int(0, 2)
  if (form === 0) {
    for (let tries = 0; tries < 100; tries++) {
      const d = rng.pick([14, 21, 28, 35, 42, 49, 56, 70, 84, 98])
      const circ = (22 * d) / 7
      const N = rng.int(2, 40) * 25
      const D = (N * circ) / 100
      if (!Number.isInteger(D) || D > 20000) continue
      ensure(D * 100 === N * circ, 'wheel distance mismatch')
      const q = nq(rng, TOPIC, `The diameter of a wheel is ${d} cm. How many revolutions will it make to cover ${D} m? ${PI_NOTE}`, N, [(D * 100) / d, N * 2, Math.round(N / 2), N + 50], `Circumference = πd = 22/7 × ${d} = ${circ} cm.\nDistance = ${D} m = ${D * 100} cm.\nRevolutions = ${D * 100}/${circ} = ${N}.`)
      const c2 = pi(d)
      return withSc(q, (D * 100) / c2.v, `One turn covers the circumference: π × ${d} = ${c2.t} cm.`, `${D} m = ${f(D * 100)} cm.`, `Revolutions = ${f(D * 100)} ÷ ${f(c2.v)} = ${f((D * 100) / c2.v)}.`)
    }
    throw new Error('wheel: no distance found')
  }
  if (form === 1) {
    for (let tries = 0; tries < 100; tries++) {
      const r = rng.pick([3.5, 7, 10.5, 14, 17.5, 21, 28, 35, 42, 49, 56, 70])
      const N = rng.pick([50, 100, 125, 150, 200, 250, 300, 400, 500])
      const D = (N * 2 * 22 * r) / 700
      if (!Number.isInteger(D)) continue
      const rBack = (D * 100 * 7) / (2 * 22 * N)
      ensure(Math.abs(rBack - r) < 1e-9, 'wheel radius mismatch')
      const q = nq(rng, TOPIC, `A wheel makes ${N} revolutions to cover a distance of ${D} m. What is the radius of the wheel (in cm)? ${PI_NOTE}`, r, [r * 2, r / 2, r + 7, (D * 100) / N], `Distance in one turn = ${D * 100}/${N} = ${(D * 100) / N} cm = circumference.\n2πr = ${(D * 100) / N} ⇒ r = ${(D * 100) / N} × 7/44 = ${r} cm.`, { post: ' cm' })
      const circ = (D * 100) / N
      const rad = (circ * 7) / 44
      return withSc(q, rad, `Circumference = distance ÷ revolutions = ${f(D * 100)} ÷ ${N} = ${f(circ)} cm.`, `2πr = ${f(circ)}, so r = ${f(circ)} × 7/44 = ${f(circ / 44)} × 7 = ${f(rad)} cm.`)
    }
    throw new Error('wheel: no radius found')
  }
  for (let tries = 0; tries < 100; tries++) {
    const r = rng.pick([7, 14, 21, 28, 35, 42, 49, 56, 70])
    const n = rng.pick([50, 75, 100, 120, 125, 150, 200, 250, 300])
    const circ = (44 * r) / 7
    const kmph = (circ * n * 60) / 100000
    if (Math.abs(kmph * 100 - Math.round(kmph * 100)) > 1e-9) continue
    const q = nq(rng, TOPIC, `A wheel of radius ${r} cm makes ${n} revolutions per minute. What is the speed of the vehicle in km/h? ${PI_NOTE}`, Math.round(kmph * 100) / 100, [kmph * 10, kmph / 2, (circ * n) / 100, kmph + 1.2], `Circumference = 2πr = ${circ} cm.\nIn one minute: ${circ} × ${n} = ${circ * n} cm = ${(circ * n) / 100} m.\nIn one hour: ${(circ * n) / 100} × 60 = ${((circ * n) / 100) * 60} m = ${kmph} km.\nSpeed = ${kmph} km/h.`, { post: ' km/h' })
    const m = (circ * n) / 100
    return withSc(q, m * 0.06, `Circumference = 2πr = 44 × ${f(r / 7)} = ${f(circ)} cm.`, `Distance per minute = ${f(circ)} × ${n} cm = ${f(m)} m.`, `Per hour × 60: ${f(m)} × 60 = ${f(m * 60)} m = ${f(m * 0.06)} km, so ${f(m * 0.06)} km/h.`)
  }
  throw new Error('wheel: no speed found')
}

// ------------------------------------------------------------------------------------------------------------------ percentage change of area and volume
function percentChange(rng: Rng, d: MockDifficulty): Drafted {
  const form = rng.int(0, d === 'hard' ? 4 : 3)
  const xs = [5, 10, 15, 20, 25, 30, 40, 50]
  if (form === 0) {
    const x = rng.pick(xs)
    const y = rng.pick(xs)
    const net = ((100 + x) * (100 + y) - 10000) / 100
    ensure(Math.abs(net - (x + y + (x * y) / 100)) < 1e-9, 'rectangle increase mismatch')
    const q = nq(rng, TOPIC, `The length of a rectangle is increased by ${x}% and its breadth is increased by ${y}%. By what percent does its area increase?`, net, [x + y, x * y / 100, net + 5, x + y + x], `Take length = breadth = 100, so area = 10000.\nNew area = ${100 + x} × ${100 + y} = ${(100 + x) * (100 + y)}.\nIncrease = ${(100 + x) * (100 + y) - 10000} out of 10000 = ${net}%.`, { post: '%' })
    return withSc(q, x + y + (x * y) / 100, `Net change = x + y + xy/100 for two increases.`, `${x} + ${y} + ${x} × ${y}/100 = ${x + y} + ${f((x * y) / 100)} = ${f(x + y + (x * y) / 100)}%.`)
  }
  if (form === 1) {
    for (let tries = 0; tries < 50; tries++) {
      const x = rng.pick(xs)
      const y = rng.pick(xs)
      const net = ((100 + x) * (100 - y) - 10000) / 100
      if (net <= 0) continue
      const formula = x - y - (x * y) / 100
      ensure(Math.abs(net - formula) < 1e-9, 'rectangle inc/dec mismatch')
      const q = nq(rng, TOPIC, `The length of a rectangle is increased by ${x}% and its breadth is decreased by ${y}%. By what percent does its area increase?`, net, [x - y, x + y, x * y / 100, net + 2], `Take length = breadth = 100, so area = 10000.\nNew area = ${100 + x} × ${100 - y} = ${(100 + x) * (100 - y)}.\nIncrease = ${(100 + x) * (100 - y) - 10000} out of 10000 = ${net}%.`, { post: '%' })
      return withSc(q, x - y - (x * y) / 100, `Net change = x − y − xy/100 for one increase and one decrease.`, `${x} − ${y} − ${x} × ${y}/100 = ${x - y} − ${f((x * y) / 100)} = ${f(x - y - (x * y) / 100)}%.`)
    }
    throw new Error('percent change: no case')
  }
  if (form === 2) {
    const x = rng.pick(xs)
    const net = ((100 + x) ** 2 - 10000) / 100
    ensure(Math.abs(net - (2 * x + (x * x) / 100)) < 1e-9, 'circle increase mismatch')
    const q = nq(rng, TOPIC, `The radius of a circle is increased by ${x}%. By what percent does its area increase?`, net, [2 * x, x * x / 100, x, net + 5], `Area ∝ r². New radius = ${100 + x}% of the old.\nNew area = (${100 + x}/100)² = ${f((100 + x) ** 2 / 10000)} times the old.\nIncrease = ${net}%.`, { post: '%' })
    return withSc(q, 2 * x + (x * x) / 100, `Area depends on r², so a ${x}% rise in r is a "two equal increases" case: x + x + x²/100.`, `${x} + ${x} + ${x} × ${x}/100 = ${2 * x} + ${f((x * x) / 100)} = ${f(2 * x + (x * x) / 100)}%.`)
  }
  if (form === 3) {
    const y = rng.pick([10, 20, 30, 40, 50, 25])
    const net = (10000 - (100 - y) ** 2) / 100
    ensure(Math.abs(net - (2 * y - (y * y) / 100)) < 1e-9, 'square decrease mismatch')
    const q = nq(rng, TOPIC, `The side of a square is decreased by ${y}%. By what percent does its area decrease?`, net, [2 * y, y, y * y / 100, net - 5 > 0 ? net - 5 : net + 5], `Take the side = 100, area = 10000.\nNew side = ${100 - y}, new area = ${(100 - y) ** 2}.\nDecrease = ${10000 - (100 - y) ** 2} out of 10000 = ${net}%.`, { post: '%' })
    return withSc(q, 2 * y - (y * y) / 100, `Two equal decreases (length and breadth both fall by ${y}%): net fall = 2y − y²/100.`, `${2 * y} − ${y} × ${y}/100 = ${2 * y} − ${f((y * y) / 100)} = ${f(2 * y - (y * y) / 100)}%.`)
  }
  const x = rng.pick([10, 20, 30, 40, 50])
  const net = Math.round(((100 + x) ** 3 - 1000000) / 100) / 100
  const exact = ((100 + x) ** 3 - 1000000) / 10000
  ensure(Math.abs(exact - net) < 1e-9, 'cube volume mismatch')
  const q = nq(rng, TOPIC, `If each edge of a cube is increased by ${x}%, by what percent does its volume increase?`, net, [3 * x, 2 * x + (x * x) / 100, x, net + 3], `Take the edge = 100, volume = 100³ = 1000000.\nNew edge = ${100 + x}, new volume = ${(100 + x) ** 3}.\nIncrease = ${(100 + x) ** 3 - 1000000} out of 1000000 = ${net}%.`, { post: '%' })
  const m = 1 + x / 100
  const d3 = (v: number) => String(Number(v.toFixed(4)))
  return withSc(q, (m ** 3 - 1) * 100, `Volume scales as the cube of the edge: ${d3(m)} × ${d3(m)} × ${d3(m)}.`, `${d3(m)}² = ${d3(m * m)}; × ${d3(m)} = ${d3(m ** 3)}.`, `Increase = ${d3(m ** 3)} − 1 = ${d3(m ** 3 - 1)} = ${d3((m ** 3 - 1) * 100)}%.`)
}

// ------------------------------------------------------------------------------------------------------------------ triangles by Heron's formula
const HERON: [number, number, number][] = (() => {
  const out: [number, number, number][] = []
  for (let a = 5; a <= 40; a++)
    for (let b = a; b <= 40; b++)
      for (let c = b; c <= 40 && c < a + b; c++) {
        const p = (a + b + c) * (-a + b + c) * (a - b + c) * (a + b - c)
        const r = Math.round(Math.sqrt(p))
        if (r * r === p && r % 4 === 0 && a * a + b * b !== c * c) out.push([a, b, c])
      }
  return out
})()

function heronArea(a: number, b: number, c: number): number {
  const s = (a + b + c) / 2
  return Math.round(Math.sqrt(s * (s - a) * (s - b) * (s - c)))
}
/** Area by dropping the altitude onto the longest side c (a second route to the same area). */
function altitudeArea(a: number, b: number, c: number): number {
  const x = (a * a + c * c - b * b) / (2 * c)
  const h = Math.sqrt(a * a - x * x)
  return (c * h) / 2
}
function heronLines(a: number, b: number, c: number, unit: string): string[] {
  const s = (a + b + c) / 2
  const prod = s * (s - a) * (s - b) * (s - c)
  const area = heronArea(a, b, c)
  return [`s = (${a} + ${b} + ${c})/2 = ${f(s)}; then s − a = ${f(s - a)}, s − b = ${f(s - b)}, s − c = ${f(s - c)}.`, `Area = √(s(s − a)(s − b)(s − c)) = √(${f(s)} × ${f(s - a)} × ${f(s - b)} × ${f(s - c)}) = √${f(prod)} = ${f(area)} ${unit}.`]
}

function heron(rng: Rng): Drafted {
  const form = rng.int(0, 3)
  const [a, b, c] = rng.pick(HERON)
  const area = heronArea(a, b, c)
  ensure(Math.abs(altitudeArea(a, b, c) - area) < 1e-6, 'heron: altitude method disagrees')
  if (form === 0) {
    const q = nq(rng, TOPIC, `The sides of a triangle are ${a} cm, ${b} cm and ${c} cm. What is its area (in cm²)?`, area, [a + b + c, (a * b) / 2, area + a, area - 2 > 0 ? area - 2 : area + 5], `s = (${a} + ${b} + ${c})/2 = ${(a + b + c) / 2}.\nArea = √(s(s − a)(s − b)(s − c)) = ${area} cm².`, { post: ' cm²' })
    return withSc(q, area, ...heronLines(a, b, c, 'cm²'))
  }
  if (form === 1) {
    const rate = rng.pick([5, 8, 10, 12, 15, 20])
    const q = nq(rng, TOPIC, `A triangular field has sides ${a} m, ${b} m and ${c} m. What is the cost of ploughing it at ₹${rate} per m²?`, area * rate, [(a + b + c) * rate, area * (rate + 2), (a * b * rate) / 2, area + rate], `Area = √(s(s − a)(s − b)(s − c)) with s = ${(a + b + c) / 2}: ${area} m².\nCost = ${area} × ${rate} = ₹${area * rate}.`, { pre: '₹' })
    return withSc(q, area * rate, ...heronLines(a, b, c, 'm²'), `Cost = ${f(area)} × ₹${rate} = ${rs(area * rate)}.`)
  }
  if (form === 2) {
    const P = a + b + c
    const r = rng.int(2, 9)
    const A = (r * P) / 2
    const q = nq(rng, TOPIC, `The perimeter of a triangle is ${P} cm and its inradius is ${r} cm. What is its area (in cm²)?`, A, [r * P, P / 2, A + r, A - 2 > 0 ? A - 2 : A + 4], `Area = inradius × semi-perimeter = ${r} × ${P}/2 = ${A} cm².`, { post: ' cm²' })
    return withSc(q, (r * P) / 2, `Area of a triangle = inradius × semi-perimeter (s = P/2).`, `s = ${P}/2 = ${f(P / 2)}, so area = ${r} × ${f(P / 2)} = ${f((r * P) / 2)} cm².`)
  }
  const iso = HERON.filter(([x, y, z]) => x === y || y === z)
  need(iso.length > 0, 'no isosceles')
  const [i1, i2, i3] = rng.pick(iso)
  const eq = i1 === i2 ? i1 : i2
  const base = i1 === i2 ? i3 : i1
  const hgt = Math.sqrt(eq * eq - (base / 2) ** 2)
  ensure(Math.abs((base * hgt) / 2 - heronArea(i1, i2, i3)) < 1e-6, 'isosceles area mismatch')
  const A = (base * hgt) / 2
  const q = nq(rng, TOPIC, `The equal sides of an isosceles triangle are ${eq} cm each and its base is ${base} cm. What is its area (in cm²)?`, A, [(base * eq) / 2, eq * base, A + base, eq + eq + base], `Height = √(${eq}² − (${base}/2)²) = ${f(hgt)} cm.\nArea = ½ × ${base} × ${f(hgt)} = ${f(A)} cm².`, { post: ' cm²' })
  return withSc(q, A, `The altitude bisects the base: half-base = ${f(base / 2)}, so height = √(${eq}² − ${f(base / 2)}²) = √${f(eq * eq - (base / 2) ** 2)} = ${f(hgt)} cm.`, `Area = ½ × ${base} × ${f(hgt)} = ${f(A)} cm².`)
}

// ------------------------------------------------------------------------------------------------------------------ squares and rectangles from diagonals
const RIGHT: [number, number, number][] = BASE_TRIPLES.flatMap(([x, y, z]) => [1, 2, 3, 4, 5, 6].map((k): [number, number, number] => [x * k, y * k, z * k])).filter(([, , z]) => z <= 100)

function diagonals(rng: Rng, d: MockDifficulty): Drafted {
  const form = rng.int(0, d === 'hard' ? 3 : 2)
  if (form === 0) {
    const D = rng.int(6, 40)
    const area = (D * D) / 2
    ensure(Math.abs(area - D * D * 0.5) < 1e-9, 'square diagonal area')
    const q = nq(rng, TOPIC, `The diagonal of a square is ${D} cm. What is its area (in cm²)?`, area, [D * D, D, (D * D) / 4, 2 * D], `Area of a square = d²/2 = ${D}²/2 = ${D * D}/2 = ${area} cm².`, { post: ' cm²' })
    return withSc(q, (D * D) / 2, `Area of a square = (diagonal)²/2.`, `${sqText(D)}, half of it = ${f((D * D) / 2)} cm².`)
  }
  if (form === 1) {
    const [x, y, z] = rng.pick(RIGHT)
    const [a, b] = rng.chance(0.5) ? [x, y] : [y, x]
    ensure(a * a + b * b === z * z, 'rectangle diagonal triple')
    const q = nq(rng, TOPIC, `The diagonal of a rectangle is ${z} cm and one of its sides is ${a} cm. What is its area (in cm²)?`, a * b, [a * z, (a * b) / 2, b * z, a * b + a], `Other side = √(${z}² − ${a}²) = ${b} cm.\nArea = ${a} × ${b} = ${a * b} cm².`, { post: ' cm²' })
    const other = Math.round(Math.sqrt(z * z - a * a))
    return withSc(q, a * other, `Other side from the right triangle: ${tripleText(a, other, z)}, so it is ${other} cm.`, `Area = ${a} × ${other} = ${f(a * other)} cm².`)
  }
  if (form === 2) {
    for (let tries = 0; tries < 100; tries++) {
      const s = rng.int(6, 40)
      const divs: number[] = []
      for (let i = 2; i < s * s; i++) if ((s * s) % i === 0 && i !== s && i <= 120 && (s * s) / i <= 120) divs.push(i)
      if (!divs.length) continue
      const L = rng.pick(divs)
      const B = (s * s) / L
      if (L < B) continue
      ensure(isSquare(L * B) && Math.sqrt(L * B) === s, 'equal-area mismatch')
      const q = nq(rng, TOPIC, `The area of a square is equal to the area of a rectangle of length ${L} cm and breadth ${B} cm. What is the perimeter of the square (in cm)?`, 4 * s, [2 * (L + B), s, 4 * s + 4, L + B], `Area of rectangle = ${L} × ${B} = ${L * B} cm².\nSide of square = √${L * B} = ${s} cm.\nPerimeter = 4 × ${s} = ${4 * s} cm.`, { post: ' cm' })
      const side = Math.round(Math.sqrt(L * B))
      return withSc(q, 4 * side, `Area = ${L} × ${B} = ${f(L * B)}.`, `Side = √${f(L * B)} = ${side} cm (${sqText(side)}).`, `Perimeter = 4 × ${side} = ${4 * side} cm.`)
    }
    throw new Error('diagonals: no equal-area pair')
  }
  const [x, y, z] = rng.pick(RIGHT)
  const P = 2 * (x + y)
  ensure(x * y === ((P / 2) ** 2 - z * z) / 2, 'perimeter-diagonal mismatch')
  const q = nq(rng, TOPIC, `The perimeter of a rectangle is ${P} cm and its diagonal is ${z} cm. What is its area (in cm²)?`, x * y, [(P / 2) ** 2 - z * z, x + y, (x * y) / 2, x * y + x], `l + b = ${P}/2 = ${P / 2}; l² + b² = ${z}² = ${z * z}.\n2lb = (l + b)² − (l² + b²) = ${(P / 2) ** 2} − ${z * z} = ${(P / 2) ** 2 - z * z}.\nArea = lb = ${x * y} cm².`, { post: ' cm²' })
  const semi = P / 2
  const area = (semi * semi - z * z) / 2
  return withSc(q, area, `l + b = ${P}/2 = ${semi} and l² + b² = diagonal² = ${z}² = ${z * z}.`, `2lb = (l + b)² − (l² + b²) = ${f(semi * semi)} − ${f(z * z)} = ${f(semi * semi - z * z)}.`, `Area = lb = ${f(semi * semi - z * z)}/2 = ${f(area)} cm².`)
}

// ------------------------------------------------------------------------------------------------------------------ circle ratios and wires
function circleMore(rng: Rng, d: MockDifficulty): Drafted {
  const form = rng.int(0, d === 'hard' ? 5 : 3)
  if (form === 0) {
    for (let tries = 0; tries < 100; tries++) {
      const p = rng.int(1, 8)
      const qn = rng.int(2, 9)
      if (p >= qn || gcd(p, qn) !== 1) continue
      const noun = rng.pick(['radii', 'diameters', 'circumferences'])
      const correct = `${p * p} : ${qn * qn}`
      const q = strQ(rng, { topic: TOPIC, stem: `The ${noun} of two circles are in the ratio ${p} : ${qn}. What is the ratio of their areas?`, correct, wrong: [`${p} : ${qn}`, `${qn * qn} : ${p * p}`, `${p * p} : ${qn}`, `${p} : ${qn * qn}`, `${p ** 3} : ${qn ** 3}`, ratioStr(p * 2, qn * 3)], why: `Area ∝ (radius)², and diameters and circumferences are in the same ratio as radii.\nAreas = ${p}² : ${qn}² = ${correct}.`, none: 0 })
      return withSc(q, correct, `Area depends on the radius squared; radii, diameters and circumferences all share the same ratio ${p} : ${qn}.`, `Ratio of areas = ${p}² : ${qn}² = ${p * p} : ${qn * qn}.`)
    }
    throw new Error('circle ratio: no pair')
  }
  if (form === 1) {
    const s = rng.pick([7, 14, 28, 42, 56, 70, 21, 35])
    const area = (11 * s * s) / 14
    ensure(Math.abs(area - (22 / 7) * (s / 2) ** 2) < 1e-9, 'inscribed circle mismatch')
    const q = nq(rng, TOPIC, `A circle is inscribed in a square of side ${s} cm. What is the area of the circle (in cm²)? ${PI_NOTE}`, area, [s * s, (22 / 7) * s * s, area * 2, (44 / 7) * (s / 2)], `Diameter of the circle = side of the square = ${s} cm, so r = ${s / 2} cm.\nArea = πr² = 22/7 × ${s / 2}² = ${area} cm².`, { post: ' cm²' })
    const r = s / 2
    const a = pi(r * r)
    return withSc(q, a.v, `The circle touches all four sides: diameter = side = ${s}, so r = ${f(r)} cm.`, `Area = πr² = 22/7 × ${f(r)} × ${f(r)} = ${a.t} cm².`)
  }
  if (form === 2) {
    const s = rng.pick([7, 14, 28, 42, 56, 21, 35])
    const left = (3 * s * s) / 14
    ensure(Math.abs(left - (s * s - (22 / 7) * (s / 2) ** 2)) < 1e-9, 'sheet left over mismatch')
    const q = nq(rng, TOPIC, `A circle of the largest possible size is cut out of a square sheet of side ${s} cm. What is the area of the sheet left over (in cm²)? ${PI_NOTE}`, left, [(11 * s * s) / 14, s * s, left * 2, s * s - (22 / 7) * s], `Largest circle has diameter ${s} cm, r = ${s / 2} cm.\nCircle = 22/7 × ${s / 2}² = ${(11 * s * s) / 14} cm².\nLeft over = ${s * s} − ${(11 * s * s) / 14} = ${left} cm².`, { post: ' cm²' })
    const r = s / 2
    const circle = (22 * r * r) / 7
    return withSc(q, s * s - circle, `Sheet = ${s}² = ${f(s * s)}. The largest circle has radius ${f(r)}: 22 × ${f(r / 7)} × ${f(r)} = ${f(circle)}.`, `Left over = ${f(s * s)} − ${f(circle)} = ${f(s * s - circle)} cm².`, `Shortcut: left over = (1 − 11/14) of the square = 3/14 × ${f(s * s)} = ${f((3 * s * s) / 14)}.`)
  }
  if (form === 3) {
    const r = rng.pick([3.5, 7, 10.5, 14, 17.5, 21, 28, 35, 42])
    const A = (22 * r * r) / 7
    const C = (44 * r) / 7
    ensure(Math.abs(C - 2 * (22 / 7) * r) < 1e-9, 'circumference mismatch')
    const q = nq(rng, TOPIC, `The area of a circle is ${f(A).replace(/,/g, '')} cm². What is its circumference (in cm)? ${PI_NOTE}`, C, [A / 2, 2 * A / 7, r * 2, C + 22], `πr² = ${A} ⇒ r² = ${A} × 7/22 = ${r * r} ⇒ r = ${r} cm.\nCircumference = 2πr = 44/7 × ${r} = ${C} cm.`, { post: ' cm' })
    const r2 = (A * 7) / 22
    const rad = Math.sqrt(r2)
    return withSc(q, (44 * rad) / 7, `πr² = ${f(A)}, so r² = ${f(A)} × 7/22 = ${f(r2)}.`, `r = √${f(r2)} = ${f(rad)} cm.`, `Circumference = 2πr = 44 × ${f(rad / 7)} = ${f((44 * rad) / 7)} cm.`)
  }
  if (form === 4) {
    const k = rng.int(1, 8)
    const r = 7 * k
    const side = 11 * k
    ensure(4 * side === (44 * r) / 7, 'wire mismatch')
    const q = nq(rng, TOPIC, `A wire in the shape of a circle of radius ${r} cm is bent into a square. What is the side of the square (in cm)? ${PI_NOTE}`, side, [r * 2, (22 * r) / 7, 44 * r / 7, side + 4], `Length of wire = 2πr = 44/7 × ${r} = ${(44 * r) / 7} cm.\nSide of square = ${(44 * r) / 7}/4 = ${side} cm.`, { post: ' cm' })
    const wire = (44 * r) / 7
    return withSc(q, wire / 4, `The wire's length is the circle's circumference: 2πr = 44 × ${r / 7} = ${f(wire)} cm.`, `Square's perimeter is the same, so side = ${f(wire)} ÷ 4 = ${f(wire / 4)} cm.`)
  }
  const k = rng.int(1, 8)
  const side = 11 * k
  const r = 7 * k
  const area = (22 * r * r) / 7
  ensure(Math.abs(2 * (22 / 7) * r - 4 * side) < 1e-9, 'wire to circle mismatch')
  const q = nq(rng, TOPIC, `A wire in the shape of a square of side ${side} cm is bent into a circle. What is the area of the circle (in cm²)? ${PI_NOTE}`, area, [side * side, r * r, 154 * k, area + 22], `Wire length = 4 × ${side} = ${4 * side} cm = 2πr ⇒ r = ${4 * side} × 7/44 = ${r} cm.\nArea = 22/7 × ${r}² = ${area} cm².`, { post: ' cm²' })
  const wire = 4 * side
  const rad = (wire * 7) / 44
  return withSc(q, (22 * rad * rad) / 7, `Wire = 4 × ${side} = ${wire} cm = circumference, so 2πr = ${wire}.`, `r = ${wire} × 7/44 = ${f(wire / 44)} × 7 = ${f(rad)} cm.`, `Area = πr² = 22 × ${f(rad / 7)} × ${f(rad)} = ${f((22 * rad * rad) / 7)} cm².`)
}

export const MENS_TEMPLATES: { name: string; gen: (rng: Rng, d: MockDifficulty) => Drafted }[] = [
  { name: 'mn2-cube', gen: (r) => cube(r) },
  { name: 'mn2-room', gen: (r) => room(r) },
  { name: 'mn2-wheel', gen: (r) => wheel(r) },
  { name: 'mn2-percentchange', gen: percentChange },
  { name: 'mn2-heron', gen: (r) => heron(r) },
  { name: 'mn2-diagonals', gen: diagonals },
  { name: 'mn2-circlemore', gen: circleMore },
]
