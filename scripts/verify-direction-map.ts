// Verification for the Direction Sense maps.  Run:  npx tsx scripts/verify-direction-map.ts   (RUNS=n for more rounds)
//
// Each map is checked against the question TEXT, not against what the generator computed: the story is read again sentence by
// sentence and the walk is re-simulated here with its own turning rules, then compared with the points, leg lengths, final facing
// and the straight line drawn on the map (whose label must equal the distance in the answer). For "points" questions every
// "X is d m to the north of Y" sentence must hold between the positions on the map.
import { generateDirectionSenseQuestions, type DirectionDifficulty, type DirectionType } from '../src/lib/directionSense'
import type { MapPath } from '../src/lib/directionMap'

const RUNS = Number(process.env.RUNS ?? 80)
let failures = 0
let checked = 0
const kinds = { single: 0, two: 0, points: 0 }
const fail = (msg: string) => {
  failures++
  if (failures <= 30) console.error('FAIL', msg)
}

const HEADING: Record<string, number> = { north: 0, east: 90, south: 180, west: 270 }
const STEP: Record<number, [number, number]> = { 0: [0, 1], 90: [1, 0], 180: [0, -1], 270: [-1, 0] }
const mod = (n: number) => ((n % 360) + 360) % 360

/** read "walks 7 m", "turns left", "turns 45° to the right", "takes a U-turn" in one sentence, in order */
function readSentence(s: string): ({ walk: number } | { turn: number } | { start: number })[] {
  const out: ({ walk: number } | { turn: number } | { start: number })[] = []
  const st = s.match(/walks (\d+) \w+ towards the ([a-z]+)/)
  if (st) {
    out.push({ start: HEADING[st[2]] })
    out.push({ walk: Number(st[1]) })
    return out
  }
  const turns = [...s.matchAll(/turns right|turns left|takes a U-turn|turns (\d+)° to the (right|left)/g)]
  for (const t of turns) {
    if (t[0] === 'turns right') out.push({ turn: 90 })
    else if (t[0] === 'turns left') out.push({ turn: -90 })
    else if (t[0] === 'takes a U-turn') out.push({ turn: 180 })
    else out.push({ turn: (t[2] === 'right' ? 1 : -1) * Number(t[1]) })
  }
  const w = s.match(/walks (\d+) \w+/)
  if (w) out.push({ walk: Number(w[1]) })
  return out
}

interface Walked {
  pts: [number, number][]
  legs: number[]
  heading: number
}

function walkFrom(sentences: string[]): Walked | null {
  const pts: [number, number][] = [[0, 0]]
  const legs: number[] = []
  let heading = 0
  let x = 0
  let y = 0
  for (const s of sentences) {
    for (const e of readSentence(s)) {
      if ('start' in e) heading = e.start
      else if ('turn' in e) heading = mod(heading + e.turn)
      else {
        const v = STEP[heading]
        if (!v) return null // a walk on a diagonal: never expected
        x += v[0] * e.walk
        y += v[1] * e.walk
        pts.push([x, y])
        legs.push(e.walk)
      }
    }
  }
  return { pts, legs, heading }
}

const samePts = (a: [number, number][], b: [number, number][]) => a.length === b.length && a.every((p, i) => p[0] === b[i][0] && p[1] === b[i][1])
const distText = (dx: number, dy: number, unit: string): string | null => {
  const ax = Math.abs(dx)
  const ay = Math.abs(dy)
  if (ax === 0 || ay === 0) return `${ax + ay} ${unit}`
  const h = Math.round(Math.sqrt(ax * ax + ay * ay))
  if (h * h === ax * ax + ay * ay) return `${h} ${unit}`
  if (ax === ay) return `${ax}√2 ${unit}`
  return null
}

function checkPath(tag: string, path: MapPath, w: Walked, unit: string) {
  if (!samePts(path.pts, w.pts)) fail(`${tag}: points ${JSON.stringify(path.pts)} but the story gives ${JSON.stringify(w.pts)}`)
  if (path.legs.join('|') !== w.legs.map((d) => `${d} ${unit}`).join('|')) fail(`${tag}: leg labels ${path.legs.join(',')} vs story ${w.legs.join(',')}`)
  if (path.labels.length !== path.pts.length || new Set(path.labels).size !== path.labels.length) fail(`${tag}: labels ${path.labels.join('')}`)
  path.pts.slice(0, -1).forEach((a, i) => {
    const b = path.pts[i + 1]
    if (a[0] !== b[0] && a[1] !== b[1]) fail(`${tag}: leg ${i + 1} is not straight`)
  })
}

const LEVELS: DirectionDifficulty[] = ['easy', 'medium', 'hard', 'mixed']
const TYPES: DirectionType[] = ['mixed', 'walk', 'relative']

for (let r = 0; r < RUNS; r++) {
  const level = LEVELS[r % 4]
  const type = TYPES[(r >> 2) % 3]
  for (const q of generateDirectionSenseQuestions(level, type, 10)) {
    checked++
    const m = q.map
    const tag = `[${level}/${type}] ${q.term}`
    if (!m) {
      fail(`${tag}: no map`)
      continue
    }
    const story = q.context ?? ''
    const unit = (story.match(/walks \d+ (m|km)/) ?? story.match(/is \d+ (m|km) to the/) ?? [])[1] ?? 'm'

    if (m.kind === 'points') {
      kinds.points++
      const at = new Map<string, [number, number]>()
      for (const p of m.paths) p.labels.forEach((l, i) => at.set(l, p.pts[i]))
      let n = 0
      for (const s of story.split(/(?<=\.)\s+/)) {
        const f = s.match(/^([A-Z]) is (\d+) (?:m|km) to the (north|south|east|west) of ([A-Z])\.$/)
        if (!f) {
          fail(`${tag}: could not read "${s}"`)
          continue
        }
        n++
        const [a, d, dir, b] = [f[1], Number(f[2]), f[3], f[4]]
        const A = at.get(a)
        const B = at.get(b)
        if (!A || !B) {
          fail(`${tag}: ${a} or ${b} missing on the map`)
          continue
        }
        const v = STEP[HEADING[dir]]
        if (A[0] !== B[0] + v[0] * d || A[1] !== B[1] + v[1] * d) fail(`${tag}: "${s}" does not hold on the map`)
      }
      if (n !== m.paths.length) fail(`${tag}: ${n} statements but ${m.paths.length} legs on the map`)
      const ask = q.term.match(/(?:between|is) ([A-Z]) (?:and|with respect to) ([A-Z])/)
      if (!ask || !m.link) fail(`${tag}: no line for the asked pair`)
      else {
        const P = at.get(ask[1])
        const Q = at.get(ask[2])
        if (!P || !Q || m.link.to[0] !== P[0] || m.link.to[1] !== P[1] || m.link.from[0] !== Q[0] || m.link.from[1] !== Q[1]) fail(`${tag}: the dashed line joins the wrong points`)
        else if (q.term.startsWith('What is the distance') && m.link.label !== q.correctMeaning) fail(`${tag}: line says ${m.link.label}, answer ${q.correctMeaning}`)
      }
      continue
    }

    const sentences = story.split(/(?<=\.)\s+/)
    if (m.paths.length === 1) {
      kinds.single++
      const w = walkFrom(sentences)
      if (!w) {
        fail(`${tag}: could not walk the story`)
        continue
      }
      checkPath(tag, m.paths[0], w, unit)
      const end = w.pts[w.pts.length - 1]
      if (m.facing !== w.heading) fail(`${tag}: facing ${m.facing}° on the map, ${w.heading}° from the story`)
      if (q.term.startsWith('Which direction is')) {
        if (m.link) fail(`${tag}: a facing question should not draw a straight line`)
      } else {
        if (!m.link || m.link.from[0] !== 0 || m.link.from[1] !== 0 || m.link.to[0] !== end[0] || m.link.to[1] !== end[1]) fail(`${tag}: dashed line does not join start and end`)
        const want = distText(end[0], end[1], unit)
        if (q.term.startsWith('How far')) {
          if (m.link?.label !== want || !q.correctMeaning.startsWith(want ?? '?')) fail(`${tag}: line says ${m.link?.label}, the walk gives ${want}, answer ${q.correctMeaning}`)
        } else if (m.link?.label) fail(`${tag}: a direction question should not carry a distance`)
      }
    } else {
      kinds.two++
      const names = m.paths.map((p) => p.name ?? '')
      const per: string[][] = [[], []]
      for (const s of sentences.slice(1)) {
        const who = names.findIndex((nm) => s.includes(nm))
        if (who >= 0) per[who].push(s)
      }
      const ends: [number, number][] = []
      m.paths.forEach((p, k) => {
        const w = walkFrom(per[k])
        if (!w) return fail(`${tag}: could not walk ${names[k]}`)
        checkPath(`${tag} (${names[k]})`, p, w, unit)
        ends.push(w.pts[w.pts.length - 1])
      })
      if (ends.length === 2 && m.link) {
        if (m.link.from[0] !== ends[1][0] || m.link.from[1] !== ends[1][1] || m.link.to[0] !== ends[0][0] || m.link.to[1] !== ends[0][1]) fail(`${tag}: dashed line does not join the two end points`)
        if (q.term.startsWith('How far')) {
          const want = distText(ends[0][0] - ends[1][0], ends[0][1] - ends[1][1], unit)
          if (m.link.label !== want || q.correctMeaning !== want) fail(`${tag}: line says ${m.link.label}, walks give ${want}, answer ${q.correctMeaning}`)
        }
      } else fail(`${tag}: no dashed line`)
    }
  }
}

console.log(`${checked} questions with maps checked over ${RUNS} rounds (${kinds.single} single walks, ${kinds.two} two-person, ${kinds.points} points).`)
if (failures) {
  console.error(`${failures} failure(s)`)
  process.exit(1)
}
console.log('OK')
