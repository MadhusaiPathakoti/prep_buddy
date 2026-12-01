import type { DirectionMapSpec } from '../lib/directionMap'

const PAD = 36
const MAX_W = 300
const MAX_H = 240
const MIN_GAP = 34
const COLORS = ['#4f46e5', '#ea580c']

/**
 * Position of each distinct coordinate along one axis: the same order as the real values and roughly their proportions, but never
 * closer than MIN_GAP, so a 2 m leg stays readable next to a 15 m one (a sketch, like the maps in the exam).
 */
function axis(values: number[], maxSpan: number): Map<number, number> {
  const v = [...new Set(values)].sort((a, b) => a - b)
  const span = v[v.length - 1] - v[0] || 1
  const out = new Map<number, number>([[v[0], 0]])
  let at = 0
  for (let i = 1; i < v.length; i++) {
    at += Math.max(MIN_GAP, ((v[i] - v[i - 1]) * maxSpan) / span)
    out.set(v[i], at)
  }
  return out
}

/** A sketch of a walk (or of described points): points with letters, every leg with its length, arrows for the direction walked. */
export default function DirectionMap({ spec }: { spec: DirectionMapSpec }) {
  const all = spec.paths.flatMap((p) => p.pts)
  if (spec.link) all.push(spec.link.from, spec.link.to)
  const X = axis(all.map((p) => p[0]), MAX_W)
  const Y = axis(all.map((p) => p[1]), MAX_H)
  const totalX = Math.max(...X.values())
  const totalY = Math.max(...Y.values())
  const width = Math.max(PAD * 2 + totalX, 210)
  const height = PAD * 2 + totalY + 8
  const shiftX = (width - (PAD * 2 + totalX)) / 2
  const px = (x: number) => PAD + shiftX + (X.get(x) as number)
  const py = (y: number) => PAD + 8 + (totalY - (Y.get(y) as number))
  const P = (p: [number, number]): [number, number] => [px(p[0]), py(p[1])]
  const walk = spec.kind === 'walk'

  // legs that run along the same line as an earlier one (a walk that doubles back) are drawn a little to the side, so every leg and its length stays visible
  const nudge = new Map<string, number>()
  const used: { horizontal: boolean; fixed: number; lo: number; hi: number }[] = []
  spec.paths.forEach((path, k) =>
    path.pts.slice(0, -1).forEach((a, i) => {
      const [x1, y1] = P(a)
      const [x2, y2] = P(path.pts[i + 1])
      const horizontal = y1 === y2
      const fixed = horizontal ? y1 : x1
      const lo = Math.min(horizontal ? x1 : y1, horizontal ? x2 : y2)
      const hi = Math.max(horizontal ? x1 : y1, horizontal ? x2 : y2)
      const n = used.filter((u) => u.horizontal === horizontal && u.fixed === fixed && Math.min(u.hi, hi) - Math.max(u.lo, lo) > 1).length
      used.push({ horizontal, fixed, lo, hi })
      nudge.set(`${k}:${i}`, n === 0 ? 0 : (n % 2 ? 1 : -1) * Math.ceil(n / 2) * 8)
    }),
  )

  // a point may be shared by several legs: label it once
  const labelled = new Map<string, { x: number; y: number; text: string; color: string }>()
  spec.paths.forEach((path, k) =>
    path.pts.forEach((pt, i) => {
      const key = `${pt[0]},${pt[1]}`
      const [x, y] = P(pt)
      const text = path.labels[i]
      if (!labelled.has(key)) labelled.set(key, { x, y, text, color: COLORS[k % COLORS.length] })
    }),
  )

  const first = spec.paths[0]
  const lastOf = (k: number) => spec.paths[k].pts[spec.paths[k].pts.length - 1]
  const heading = spec.facing
  const named = spec.paths.filter((p) => p.name)

  return (
    <div className="mt-2">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Map of the walk" className="block h-auto w-full rounded-xl bg-white ring-1 ring-slate-200 dark:ring-slate-600" style={{ maxWidth: Math.max(width, 240) }}>
        <defs>
          {COLORS.map((c, k) => (
            <marker key={c} id={`dm-arrow-${k}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill={c} />
            </marker>
          ))}
        </defs>

        {/* north */}
        <g transform={`translate(${width - 20} 12)`}>
          <path d="M 0 22 L 0 2 M -4 8 L 0 2 L 4 8" stroke="#475569" strokeWidth="1.6" fill="none" />
          <text x="0" y="34" textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569">
            N
          </text>
        </g>

        {/* the straight line the question asks about */}
        {spec.link &&
          (() => {
            const [x1, y1] = P(spec.link.from)
            const [x2, y2] = P(spec.link.to)
            return (
              <g>
                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#64748b" strokeWidth="1.8" strokeDasharray="5 4" />
                {spec.link.label && (
                  <text x={(x1 + x2) / 2 + 6} y={(y1 + y2) / 2 - 5} fontSize="11" fontWeight="700" fill="#334155" stroke="white" strokeWidth="3" paintOrder="stroke">
                    {spec.link.label}
                  </text>
                )}
              </g>
            )
          })()}

        {spec.paths.map((path, k) => {
          const color = COLORS[k % COLORS.length]
          return (
            <g key={k}>
              {path.pts.slice(0, -1).map((a, i) => {
                const b = path.pts[i + 1]
                const off = nudge.get(`${k}:${i}`) ?? 0
                const horizontal = P(a)[1] === P(b)[1]
                const [x1, y1] = [P(a)[0] + (horizontal ? 0 : off), P(a)[1] + (horizontal ? off : 0)]
                const [x2, y2] = [P(b)[0] + (horizontal ? 0 : off), P(b)[1] + (horizontal ? off : 0)]
                // the label sits beside the middle of the leg: above a horizontal one, to the right of a vertical one
                const lx = horizontal ? (x1 + x2) / 2 : x1 + 7
                const ly = horizontal ? y1 - 7 : (y1 + y2) / 2 + 4
                return (
                  <g key={i}>
                    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth="2.4" strokeDasharray={k === 1 ? '7 4' : undefined} markerEnd={walk ? `url(#dm-arrow-${k % COLORS.length})` : undefined} />
                    <text x={lx} y={ly} textAnchor={horizontal ? 'middle' : 'start'} fontSize="11" fontWeight="700" fill="#0f172a" stroke="white" strokeWidth="3" paintOrder="stroke">
                      {path.legs[i]}
                    </text>
                  </g>
                )
              })}
            </g>
          )
        })}

        {/* how the first walker faces at the end */}
        {walk && heading !== undefined && first && (() => {
          const [x, y] = P(lastOf(0))
          const r = (heading * Math.PI) / 180
          const len = 30
          return (
            <g>
              <line x1={x} y1={y} x2={x + Math.sin(r) * len} y2={y - Math.cos(r) * len} stroke="#16a34a" strokeWidth="2.6" markerEnd="url(#dm-face)" />
              <text x={x + Math.sin(r) * (len + 12)} y={y - Math.cos(r) * (len + 12) + 3} textAnchor="middle" fontSize="9" fontWeight="700" fill="#15803d" stroke="white" strokeWidth="3" paintOrder="stroke">
                facing
              </text>
              <defs>
                <marker id="dm-face" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="#16a34a" />
                </marker>
              </defs>
            </g>
          )
        })()}

        {/* points */}
        {[...labelled.entries()].map(([key, p]) => (
          <g key={key}>
            <circle cx={p.x} cy={p.y} r="4.5" fill="#0f172a" />
            <text x={p.x - 9} y={p.y - 8} textAnchor="end" fontSize="13" fontWeight="800" fill="#0f172a" stroke="white" strokeWidth="3" paintOrder="stroke">
              {p.text}
            </text>
          </g>
        ))}

        {/* start and end of a walk */}
        {walk && first && (
          <>
            <circle cx={P(first.pts[0])[0]} cy={P(first.pts[0])[1]} r="8" fill="none" stroke="#16a34a" strokeWidth="2.4" />
            {spec.paths.map((_, k) => (
              <circle key={k} cx={P(lastOf(k))[0]} cy={P(lastOf(k))[1]} r="8" fill="none" stroke={COLORS[k % COLORS.length]} strokeWidth="2.4" strokeDasharray="3 2" />
            ))}
          </>
        )}
      </svg>
      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-slate-500 dark:text-slate-400">
        {walk && (
          <span>
            <span className="mr-1 inline-block h-2.5 w-2.5 rounded-full align-middle ring-2 ring-green-600" />
            start
          </span>
        )}
        {named.map((p, k) => (
          <span key={p.name}>
            <span className="mr-1 inline-block h-0 w-4 align-middle" style={{ borderTop: `3px ${k === 1 ? 'dashed' : 'solid'} ${COLORS[k % COLORS.length]}` }} />
            {p.name}
          </span>
        ))}
        {walk && <span>○ end</span>}
        {spec.link && <span>- - straight line asked about</span>}
        <span>(a sketch, not to scale)</span>
      </div>
    </div>
  )
}
