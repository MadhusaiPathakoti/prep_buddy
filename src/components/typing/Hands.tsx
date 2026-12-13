import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { Finger } from '../../lib/typing/keyboard'

/**
 * Two translucent hands drawn over the on-screen keyboard. Every finger rests on its home key (A S D F · J K L ; and thumbs on Space);
 * the finger that must press the next key glides to it and taps. Key positions are measured from the keyboard's own key elements
 * (`data-k` attributes), so the hands follow any screen width.
 */

type HandFinger = Exclude<Finger, 'T'> | 'LT' | 'RT'

const HOME: Record<HandFinger, string> = { L5: 'a', L4: 's', L3: 'd', L2: 'f', R2: 'j', R3: 'k', R4: 'l', R5: ';', LT: ' ', RT: ' ' }
const ORDER: HandFinger[] = ['L5', 'L4', 'L3', 'L2', 'LT', 'RT', 'R2', 'R3', 'R4', 'R5']

export interface HandTarget {
  finger: Finger
  /** data-k of the key to press: a character key, ' ', 'ShiftL' or 'ShiftR'. */
  keyId: string
}

interface Pt { x: number; y: number }

interface Layout {
  w: number
  h: number
  rowH: number
  keyW: number
  home: Record<HandFinger, Pt>
  keys: Record<string, Pt>
}

function measure(box: HTMLElement): Layout | null {
  const b = box.getBoundingClientRect()
  const keys: Record<string, Pt> = {}
  let rowH = 40
  let keyW = 40
  for (const el of box.querySelectorAll<HTMLElement>('[data-k]')) {
    const r = el.getBoundingClientRect()
    const k = el.dataset.k!
    keys[k] = { x: r.left - b.left + r.width / 2, y: r.top - b.top + r.height / 2 }
    if (k === 'f') { rowH = r.height + 4; keyW = r.width }
    if (k === ' ') {
      keys['space-L'] = { x: r.left - b.left + r.width * 0.4, y: keys[k].y }
      keys['space-R'] = { x: r.left - b.left + r.width * 0.6, y: keys[k].y }
    }
  }
  if (!keys.f || !keys[' ']) return null
  const home = Object.fromEntries(ORDER.map((f) => [f, f === 'LT' ? keys['space-L'] : f === 'RT' ? keys['space-R'] : keys[HOME[f]]])) as Record<HandFinger, Pt>
  return { w: b.width, h: b.height, rowH, keyW, home, keys }
}

/** Which hand finger presses a target (Space goes to the right thumb). */
const handFinger = (t: HandTarget): HandFinger => (t.finger === 'T' ? 'RT' : t.finger)

export default function Hands({ targets, visible }: { targets: HandTarget[]; visible: boolean }) {
  const [layout, setLayout] = useState<Layout | null>(null)
  const svgRef = useRef<SVGSVGElement>(null)

  // Measure the keyboard this overlay sits in (its parent element), and again whenever it resizes.
  useLayoutEffect(() => {
    const box = svgRef.current?.parentElement
    if (!box) return
    const update = () => setLayout(measure(box))
    update()
    const ro = new ResizeObserver(update)
    ro.observe(box)
    return () => ro.disconnect()
  }, [])

  // Where each fingertip should be: on its home key, or on the target key for the active fingers.
  const goal: Partial<Record<HandFinger, Pt>> = {}
  const active = new Set<HandFinger>()
  if (layout) {
    for (const f of ORDER) goal[f] = layout.home[f]
    for (const t of targets) {
      const f = handFinger(t)
      const p = t.keyId === ' ' ? layout.keys[f === 'LT' ? 'space-L' : 'space-R'] : layout.keys[t.keyId]
      if (p) { goal[f] = p; active.add(f) }
    }
  }

  // Glide the fingertips towards their goals.
  const [tips, setTips] = useState(goal)
  const tipsRef = useRef(goal)
  const goalKey = JSON.stringify(goal)
  useEffect(() => {
    const to = JSON.parse(goalKey) as typeof goal
    const from = tipsRef.current
    const t0 = performance.now()
    let raf = 0
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / 220)
      const e = 1 - (1 - k) ** 3
      const cur: typeof goal = {}
      for (const f of ORDER) {
        const a = from[f] ?? to[f]
        const b = to[f]
        if (a && b) cur[f] = { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e }
      }
      tipsRef.current = cur
      setTips(cur)
      if (k < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [goalKey])

  if (!layout) return <svg ref={svgRef} aria-hidden className="pointer-events-none absolute left-0 top-0" width={0} height={0} />
  const { rowH, keyW, home } = layout
  const fw = keyW * 0.55 // finger thickness

  const hand = (side: 'L' | 'R') => {
    const fingers = ORDER.filter((f) => f.startsWith(side))
    const long = fingers.filter((f) => !f.endsWith('T'))
    const xs = long.map((f) => home[f].x)
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2
    const baseY = home[long[0]].y + rowH * 2.75
    const palm = { x: cx + (side === 'L' ? keyW * 0.35 : -keyW * 0.35), y: baseY + rowH * 0.8 }
    const base = (f: HandFinger): Pt => {
      if (f.endsWith('T')) return { x: palm.x + (side === 'L' ? keyW * 0.9 : -keyW * 0.9), y: palm.y - rowH * 0.1 }
      const h = home[f]
      const lift = f.endsWith('5') ? rowH * 0.35 : f.endsWith('3') ? -rowH * 0.1 : 0
      return { x: h.x + (cx - h.x) * 0.3, y: baseY + lift }
    }
    return (
      <g key={side}>
        <ellipse cx={palm.x} cy={palm.y} rx={(Math.max(...xs) - Math.min(...xs)) / 2 + keyW * 0.75} ry={rowH * 0.95} className="fill-amber-200/70 stroke-amber-400/70 dark:fill-amber-200/30 dark:stroke-amber-300/40" strokeWidth={1.5} />
        {fingers.map((f) => {
          const tip = tips[f] ?? home[f]
          const b = base(f)
          const on = active.has(f)
          return (
            <g key={f}>
              <line x1={b.x} y1={b.y} x2={tip.x} y2={tip.y + rowH * 0.12} strokeLinecap="round" strokeWidth={fw}
                className={on ? 'stroke-indigo-500/80 dark:stroke-indigo-400/80' : 'stroke-amber-200/75 dark:stroke-amber-200/35'} />
              <line x1={b.x} y1={b.y} x2={tip.x} y2={tip.y + rowH * 0.12} strokeLinecap="round" strokeWidth={fw - 3}
                className={on ? 'stroke-indigo-400/40' : 'stroke-amber-100/60 dark:stroke-amber-100/20'} />
              {on && (
                <circle cx={tip.x} cy={tip.y} r={keyW * 0.42} className="hand-tap fill-none stroke-indigo-600 dark:stroke-indigo-300" strokeWidth={2.5} />
              )}
            </g>
          )
        })}
      </g>
    )
  }

  return (
    <svg
      ref={svgRef}
      aria-hidden
      width={layout.w}
      height={layout.h + rowH}
      className={`pointer-events-none absolute left-0 top-0 overflow-visible transition-opacity duration-500 ${visible ? 'opacity-100' : 'opacity-0'}`}
    >
      <style>{`.hand-tap{transform-box:fill-box;transform-origin:center;animation:hand-tap 0.9s ease-out infinite}@keyframes hand-tap{0%{transform:scale(0.5);opacity:1}100%{transform:scale(1.35);opacity:0}}`}</style>
      {hand('L')}
      {hand('R')}
    </svg>
  )
}
