import { FINGER_SHORT, HOME_KEYS, KEYBOARD_ROWS, fingerFor, keyFor, shiftSide, type Finger } from '../../lib/typing/keyboard'
import Hands, { type HandTarget } from './Hands'
import type { KeyStat } from '../../lib/typing/metrics'

/** Mirrored finger colours: little = rose, ring = amber, middle = emerald, index = sky, thumbs = slate. */
const FINGER_BG: Record<Finger, string> = {
  L5: 'bg-rose-100 dark:bg-rose-500/20',
  R5: 'bg-rose-100 dark:bg-rose-500/20',
  L4: 'bg-amber-100 dark:bg-amber-500/20',
  R4: 'bg-amber-100 dark:bg-amber-500/20',
  L3: 'bg-emerald-100 dark:bg-emerald-500/20',
  R3: 'bg-emerald-100 dark:bg-emerald-500/20',
  L2: 'bg-sky-100 dark:bg-sky-500/20',
  R2: 'bg-violet-100 dark:bg-violet-500/20',
  T: 'bg-slate-100 dark:bg-slate-700',
}

const LEGEND: { f: Finger[]; label: string }[] = [
  { f: ['L5', 'R5'], label: 'Little' },
  { f: ['L4', 'R4'], label: 'Ring' },
  { f: ['L3', 'R3'], label: 'Middle' },
  { f: ['L2'], label: 'L index' },
  { f: ['R2'], label: 'R index' },
  { f: ['T'], label: 'Thumbs' },
]

/** Error-rate heat steps (one hue, light → dark). */
function heatClass(s: KeyStat | undefined): string {
  if (!s || s.n === 0) return 'bg-slate-50 text-slate-300 dark:bg-slate-800 dark:text-slate-600'
  const r = s.err / s.n
  if (r === 0) return 'bg-white text-slate-700 dark:bg-slate-700 dark:text-slate-200'
  if (r < 0.05) return 'bg-rose-100 text-rose-900 dark:bg-rose-900/40 dark:text-rose-100'
  if (r < 0.12) return 'bg-rose-200 text-rose-900 dark:bg-rose-800/60 dark:text-rose-50'
  if (r < 0.25) return 'bg-rose-400 text-white dark:bg-rose-600'
  return 'bg-rose-600 text-white dark:bg-rose-500'
}

interface Props {
  /** The character to type next: its key (and Shift) are outlined. */
  next?: string
  /** Keys a lesson introduces, marked with a dot. */
  focus?: string
  /** Flash a key red (the last wrong key pressed). */
  wrong?: string | null
  /** Heat-map mode: colour keys by error rate instead of by finger. */
  heat?: Record<string, KeyStat>
  /** Draw the guiding hands over the keyboard (undefined: no hands at all; false: fade them out). */
  hands?: boolean
}

export default function Keyboard({ next, focus = '', wrong, heat, hands }: Props) {
  const target = next !== undefined ? keyFor(next) : null
  const side = next !== undefined ? shiftSide(next) : null
  const wrongKey = wrong ? keyFor(wrong).key : null
  const focusSet = new Set([...focus.toLowerCase()].map((c) => keyFor(c).key))
  const handTargets: HandTarget[] = []
  if (next !== undefined && target) {
    const f = fingerFor(next)
    if (f) handTargets.push({ finger: f, keyId: target.key })
    if (side) handTargets.push({ finger: side === 'left' ? 'L5' : 'R5', keyId: side === 'left' ? 'ShiftL' : 'ShiftR' })
  }

  return (
    <div className="select-none">
      <div className={`relative mx-auto flex w-full max-w-[640px] flex-col gap-1 transition-[padding] duration-500 ${hands !== undefined ? 'pb-36 sm:pb-40' : ''}`}>
        {KEYBOARD_ROWS.map((row, ri) => (
          <div key={ri} className={`flex gap-1 ${ri === 4 ? 'justify-center' : ''}`}>
            {row.map((k) => {
              const isTarget = (target && target.key === k.key) || (side === 'left' && k.key === 'ShiftL') || (side === 'right' && k.key === 'ShiftR')
              const isWrong = wrongKey === k.key
              const tooltip = heat && heat[k.key] ? `${k.label || 'Space'}: ${heat[k.key].err} error${heat[k.key].err === 1 ? '' : 's'} in ${heat[k.key].n} presses` : k.finger ? FINGER_SHORT[k.finger] : undefined
              const base = heat
                ? k.special || k.key.startsWith('Shift') ? 'bg-slate-50 text-slate-300 dark:bg-slate-800 dark:text-slate-600' : heatClass(heat[k.key])
                : k.special
                  ? 'bg-slate-50 text-slate-400 dark:bg-slate-800 dark:text-slate-500'
                  : `${k.finger ? FINGER_BG[k.finger] : ''} text-slate-700 dark:text-slate-200`
              return (
                <div
                  key={k.key}
                  data-k={k.key}
                  title={tooltip}
                  style={{ flex: `${k.width} 1 0` }}
                  className={`relative flex h-9 items-center justify-center rounded-md text-xs font-semibold ring-1 ring-slate-200 transition-colors sm:h-10 sm:text-sm dark:ring-slate-700 ${base} ${
                    isTarget ? '!ring-2 !ring-indigo-600 scale-105 !bg-indigo-600 !text-white dark:!ring-indigo-400' : ''
                  } ${isWrong ? '!bg-rose-500 !text-white' : ''}`}
                >
                  {k.label}
                  {HOME_KEYS.has(k.key) && (k.key === 'f' || k.key === 'j') && <span className="absolute bottom-1 h-0.5 w-2 rounded bg-current opacity-60" />}
                  {focusSet.has(k.key) && !isTarget && <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-indigo-500" />}
                </div>
              )
            })}
          </div>
        ))}
        {hands !== undefined && <Hands targets={handTargets} visible={hands} />}
      </div>
      {!heat && (
        <div className="mt-3 flex flex-wrap justify-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
          {LEGEND.map((l) => (
            <span key={l.label} className="flex items-center gap-1">
              <span className={`inline-block h-3 w-3 rounded ring-1 ring-slate-200 dark:ring-slate-700 ${FINGER_BG[l.f[0]]}`} />
              {l.label}
            </span>
          ))}
        </div>
      )}
      {heat && (
        <div className="mt-3 flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>Error rate:</span>
          <span className="inline-block h-3 w-5 rounded bg-white ring-1 ring-slate-200 dark:bg-slate-700 dark:ring-slate-600" /> 0%
          <span className="inline-block h-3 w-5 rounded bg-rose-100 dark:bg-rose-900/40" />
          <span className="inline-block h-3 w-5 rounded bg-rose-200 dark:bg-rose-800/60" />
          <span className="inline-block h-3 w-5 rounded bg-rose-400 dark:bg-rose-600" />
          <span className="inline-block h-3 w-5 rounded bg-rose-600 dark:bg-rose-500" /> 25%+
          <span className="ml-2 inline-block h-3 w-5 rounded bg-slate-50 ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700" /> not typed
        </div>
      )}
    </div>
  )
}
