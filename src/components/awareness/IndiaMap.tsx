import { useState, type KeyboardEvent } from 'react'
import { INDIA_MAP_CREDIT, INDIA_MAP_REGIONS, INDIA_MAP_VIEWBOX } from '../../lib/awareness/indiaMapPaths'
import { STATE_NAMES } from '../../lib/awareness/indiaMapTopics'

/** Two-letter codes for the "show names" labels, where full names would not fit. */
const CODES: Record<string, string> = {
  'andaman-nicobar': 'A&N', 'andhra-pradesh': 'AP', 'arunachal-pradesh': 'AR', assam: 'AS', bihar: 'BR', chandigarh: 'CH', chhattisgarh: 'CG',
  'dadra-nagar-haveli-daman-diu': 'DNHDD', delhi: 'DL', goa: 'GA', gujarat: 'GJ', haryana: 'HR', 'himachal-pradesh': 'HP', 'jammu-kashmir': 'J&K',
  jharkhand: 'JH', karnataka: 'KA', keralam: 'KL', ladakh: 'LA', lakshadweep: 'LD', 'madhya-pradesh': 'MP', maharashtra: 'MH', manipur: 'MN',
  meghalaya: 'ML', mizoram: 'MZ', nagaland: 'NL', odisha: 'OD', puducherry: 'PY', punjab: 'PB', rajasthan: 'RJ', sikkim: 'SK', 'tamil-nadu': 'TN',
  telangana: 'TG', tripura: 'TR', 'uttar-pradesh': 'UP', uttarakhand: 'UK', 'west-bengal': 'WB',
}

export type RegionTone = 'none' | 'dim' | 'heat1' | 'heat2' | 'heat3' | 'heat4' | 'selected' | 'correct' | 'wrong' | 'reveal'

const FILL: Record<RegionTone, string> = {
  none: 'fill-slate-200 dark:fill-slate-600',
  dim: 'fill-slate-100 dark:fill-slate-700/70',
  heat1: 'fill-teal-100 dark:fill-teal-900',
  heat2: 'fill-teal-200 dark:fill-teal-800',
  heat3: 'fill-teal-300 dark:fill-teal-700',
  heat4: 'fill-teal-500 dark:fill-teal-500',
  selected: 'fill-indigo-500 dark:fill-indigo-400',
  correct: 'fill-emerald-500 dark:fill-emerald-500',
  wrong: 'fill-rose-400 dark:fill-rose-500',
  reveal: 'fill-amber-400 dark:fill-amber-400',
}

interface Props {
  /** Colour of each region; regions left out are drawn neutral. */
  tone?: (id: string) => RegionTone
  onPick?: (id: string) => void
  /** Show a state's name while the pointer is over it. */
  hoverNames?: boolean
  /** Label every region with its short code. */
  codes?: boolean
  /** Regions that should not respond to clicks (already answered, say). */
  disabled?: boolean
  className?: string
}

export default function IndiaMap({ tone, onPick, hoverNames = true, codes = false, disabled = false, className = '' }: Props) {
  const [hover, setHover] = useState<string | null>(null)
  const hovered = hover ? INDIA_MAP_REGIONS.find((r) => r.id === hover) : undefined

  function key(e: KeyboardEvent, id: string) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onPick?.(id)
    }
  }

  const interactive = !!onPick && !disabled
  return (
    <figure className={className}>
      <svg viewBox={INDIA_MAP_VIEWBOX} className="h-auto w-full select-none" role="group" aria-label="Political map of India: states and union territories">
        {INDIA_MAP_REGIONS.map((r) => {
          const t = tone?.(r.id) ?? 'none'
          const isHover = hover === r.id
          const cls = `${FILL[t]} stroke-white dark:stroke-slate-900 transition-[fill] duration-150 ${interactive ? 'cursor-pointer' : ''} ${isHover && interactive ? 'brightness-90 dark:brightness-125' : ''} outline-none focus-visible:stroke-indigo-600`
          const common = {
            onMouseEnter: () => setHover(r.id),
            onMouseLeave: () => setHover((h) => (h === r.id ? null : h)),
            onClick: interactive ? () => onPick?.(r.id) : undefined,
          }
          return (
            <g key={r.id}>
              <path
                d={r.d}
                className={cls}
                strokeWidth={1.2}
                strokeLinejoin="round"
                role={interactive ? 'button' : undefined}
                tabIndex={interactive ? 0 : undefined}
                aria-label={hoverNames ? STATE_NAMES[r.id] : 'A state or union territory'}
                onKeyDown={interactive ? (e) => key(e, r.id) : undefined}
                {...common}
              />
              {/* Small UTs get a round tap target so they can be hit on a phone. */}
              {r.small && <circle cx={r.cx} cy={r.cy} r={12} className={`${cls} stroke-slate-500 dark:stroke-slate-300`} strokeWidth={2.5} {...common} aria-hidden="true" />}
            </g>
          )
        })}
        {codes &&
          INDIA_MAP_REGIONS.map((r) => (
            <text
              key={r.id}
              x={r.small ? r.cx + 14 : r.cx}
              y={r.cy}
              textAnchor={r.small ? 'start' : 'middle'}
              dominantBaseline="middle"
              className="pointer-events-none fill-slate-700 text-[15px] font-bold dark:fill-slate-200"
            >
              {CODES[r.id]}
            </text>
          ))}
        {hoverNames && hovered && (
          <g className="pointer-events-none">
            <text
              x={Math.min(Math.max(hovered.cx, 120), 880)}
              y={hovered.cy - (hovered.small ? 22 : 0)}
              textAnchor="middle"
              dominantBaseline="middle"
              className="fill-slate-900 text-[24px] font-extrabold"
              stroke="white"
              strokeWidth={5}
              strokeLinejoin="round"
              style={{ paintOrder: 'stroke' }}
            >
              {STATE_NAMES[hovered.id]}
            </text>
          </g>
        )}
      </svg>
      <figcaption className="mt-1 text-right text-[10px] text-slate-400 dark:text-slate-500">{INDIA_MAP_CREDIT} Not to scale.</figcaption>
    </figure>
  )
}
