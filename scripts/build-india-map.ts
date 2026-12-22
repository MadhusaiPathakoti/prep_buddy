// Builds src/lib/awareness/indiaMapPaths.ts — SVG outlines of the 36 states and union territories — from the
// DataMeet India state boundaries (States/Admin2 shapefile, https://github.com/datameet/maps, CC BY 4.0).
//
// The 17 MB source is not kept in the repo. To rebuild, download Admin2.shp and Admin2.dbf from
// https://github.com/datameet/maps/tree/master/States into one folder, then:
//   npx tsx scripts/build-india-map.ts <folder>
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const dir = process.argv[2]
if (!dir) {
  console.error('usage: tsx scripts/build-india-map.ts <folder with Admin2.shp and Admin2.dbf>')
  process.exit(1)
}

// Shapefile names → chapter ids of the Learn India book.
const IDS: Record<string, string> = {
  'Arunachal Pradesh': 'arunachal-pradesh',
  Assam: 'assam',
  Chandigarh: 'chandigarh',
  Karnataka: 'karnataka',
  Manipur: 'manipur',
  Meghalaya: 'meghalaya',
  Mizoram: 'mizoram',
  Nagaland: 'nagaland',
  Punjab: 'punjab',
  Rajasthan: 'rajasthan',
  Sikkim: 'sikkim',
  Tripura: 'tripura',
  Uttarakhand: 'uttarakhand',
  Telangana: 'telangana',
  Bihar: 'bihar',
  Kerala: 'keralam',
  'Madhya Pradesh': 'madhya-pradesh',
  'Andaman & Nicobar': 'andaman-nicobar',
  Gujarat: 'gujarat',
  Lakshadweep: 'lakshadweep',
  Odisha: 'odisha',
  'Dadra and Nagar Haveli and Daman and Diu': 'dadra-nagar-haveli-daman-diu',
  'Jammu & Kashmir': 'jammu-kashmir',
  Chhattisgarh: 'chhattisgarh',
  Delhi: 'delhi',
  Goa: 'goa',
  Haryana: 'haryana',
  'Himachal Pradesh': 'himachal-pradesh',
  Jharkhand: 'jharkhand',
  'Tamil Nadu': 'tamil-nadu',
  'Uttar Pradesh': 'uttar-pradesh',
  'West Bengal': 'west-bengal',
  'Andhra Pradesh': 'andhra-pradesh',
  Puducherry: 'puducherry',
  Maharashtra: 'maharashtra',
  Ladakh: 'ladakh',
}

// --- read the attribute table ---
const dbf = readFileSync(join(dir, 'Admin2.dbf'))
const nRec = dbf.readUInt32LE(4)
const headerLen = dbf.readUInt16LE(8)
const recLen = dbf.readUInt16LE(10)
const fieldLen = dbf[32 + 16]
const names: string[] = []
for (let i = 0; i < nRec; i++) {
  const o = headerLen + i * recLen + 1
  names.push(dbf.subarray(o, o + fieldLen).toString('latin1').trim())
}

// --- read the polygons ---
type Pt = [number, number]
const shp = readFileSync(join(dir, 'Admin2.shp'))
const shapes: Pt[][][] = []
let off = 100
while (off < shp.length) {
  const len = shp.readInt32BE(off + 4) * 2
  const c = off + 8
  const type = shp.readInt32LE(c)
  const rings: Pt[][] = []
  if (type === 5) {
    const numParts = shp.readInt32LE(c + 36)
    const numPoints = shp.readInt32LE(c + 40)
    const parts: number[] = []
    for (let p = 0; p < numParts; p++) parts.push(shp.readInt32LE(c + 44 + p * 4))
    const ptsAt = c + 44 + numParts * 4
    for (let p = 0; p < numParts; p++) {
      const end = p + 1 < numParts ? parts[p + 1] : numPoints
      const ring: Pt[] = []
      for (let k = parts[p]; k < end; k++) ring.push([shp.readDoubleLE(ptsAt + k * 16), shp.readDoubleLE(ptsAt + k * 16 + 8)])
      rings.push(ring)
    }
  }
  shapes.push(rings)
  off = c + len
}
if (shapes.length !== names.length) throw new Error(`${shapes.length} shapes but ${names.length} names`)

// --- project: equirectangular, scaled for the latitude of central India ---
const W = 1000
let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity
const k = Math.cos((23 * Math.PI) / 180)
for (const rings of shapes) for (const r of rings) for (const [x, y] of r) {
  minX = Math.min(minX, x * k); maxX = Math.max(maxX, x * k)
  minY = Math.min(minY, -y); maxY = Math.max(maxY, -y)
}
const PAD = 10
const scale = (W - 2 * PAD) / (maxX - minX)
const H = Math.ceil((maxY - minY) * scale + 2 * PAD)
const proj = ([x, y]: Pt): Pt => [(x * k - minX) * scale + PAD, (-y - minY) * scale + PAD]

// --- simplify (Douglas–Peucker) ---
function simplify(pts: Pt[], tol: number): Pt[] {
  if (pts.length < 4) return pts
  const keep = new Uint8Array(pts.length)
  keep[0] = keep[pts.length - 1] = 1
  const stack: [number, number][] = [[0, pts.length - 1]]
  while (stack.length) {
    const [a, b] = stack.pop()!
    const [ax, ay] = pts[a], [bx, by] = pts[b]
    const dx = bx - ax, dy = by - ay
    const L = Math.hypot(dx, dy)
    let best = -1, bi = -1
    for (let i = a + 1; i < b; i++) {
      // A closed ring starts and ends on the same point: measure from that point instead of from a line.
      const d = L ? Math.abs(dy * pts[i][0] - dx * pts[i][1] + bx * ay - by * ax) / L : Math.hypot(pts[i][0] - ax, pts[i][1] - ay)
      if (d > best) { best = d; bi = i }
    }
    if (best > tol) { keep[bi] = 1; stack.push([a, bi], [bi, b]) }
  }
  return pts.filter((_, i) => keep[i])
}

const area = (r: Pt[]) => Math.abs(r.reduce((s, [x, y], i) => { const [nx, ny] = r[(i + 1) % r.length]; return s + x * ny - nx * y }, 0) / 2)
const f = (n: number) => (Math.round(n * 10) / 10).toString()

interface Out { id: string; name: string; d: string; cx: number; cy: number; small: boolean }
const out: Out[] = []
for (let i = 0; i < shapes.length; i++) {
  const id = IDS[names[i]]
  if (!id) throw new Error(`no id for ${names[i]}`)
  const projected = shapes[i].map((r) => r.map(proj))
  const total = projected.reduce((s, r) => s + area(r), 0)
  const small = total < 400 || id === 'andaman-nicobar'
  const tol = total < 400 ? 0.15 : 0.6
  // Drop specks, except for island and enclave UTs where the specks are the territory.
  const minArea = small || id === 'andaman-nicobar' ? 0 : Math.max(2, total * 0.0005)
  let d = ''
  let bx0 = Infinity, bx1 = -Infinity, by0 = Infinity, by1 = -Infinity
  // Label point: centre of the largest ring's bounding box.
  let big = projected[0], bigA = 0
  for (const r of projected) {
    const a = area(r)
    if (a > bigA) { bigA = a; big = r }
    if (a < minArea) continue
    const s = simplify(r, tol)
    if (s.length < 3) continue
    d += 'M' + s.map(([x, y]) => `${f(x)} ${f(y)}`).join('L') + 'Z'
    for (const [x, y] of r) { bx0 = Math.min(bx0, x); bx1 = Math.max(bx1, x); by0 = Math.min(by0, y); by1 = Math.max(by1, y) }
  }
  // For scattered island groups use the whole group's box; otherwise the largest piece.
  let cx: number, cy: number
  if (id === 'lakshadweep' || id === 'andaman-nicobar') {
    cx = (bx0 + bx1) / 2; cy = (by0 + by1) / 2
  } else {
    const xs = big.map((p) => p[0]), ys = big.map((p) => p[1])
    cx = (Math.min(...xs) + Math.max(...xs)) / 2; cy = (Math.min(...ys) + Math.max(...ys)) / 2
  }
  out.push({ id, name: names[i], d, cx: Math.round(cx), cy: Math.round(cy), small })
}
out.sort((a, b) => a.id.localeCompare(b.id))

const body = `// Generated by scripts/build-india-map.ts — do not edit by hand.
// Boundaries: DataMeet India community, https://github.com/datameet/maps (States/Admin2), CC BY 4.0. Simplified.

export interface MapRegion {
  /** Chapter id in the Learn India book. */
  id: string
  /** SVG path in the map's viewBox. */
  d: string
  /** A point to place a marker or label. */
  cx: number
  cy: number
  /** Too small to click comfortably: the map draws a tap target over it. */
  small: boolean
}

export const INDIA_MAP_VIEWBOX = '0 0 ${W} ${H}'

export const INDIA_MAP_CREDIT = 'Boundaries: DataMeet India community (CC BY 4.0), simplified.'

export const INDIA_MAP_REGIONS: MapRegion[] = ${JSON.stringify(out.map(({ name: _n, ...r }) => r), null, 0).replace(/\},\{/g, '},\n  {')}
`
writeFileSync('src/lib/awareness/indiaMapPaths.ts', body)
console.log(`wrote ${out.length} regions, viewBox 0 0 ${W} ${H}, ${(body.length / 1024).toFixed(0)} KB`)
for (const o of out) console.log(o.id.padEnd(30), o.small ? 'small' : '', o.d.length)
