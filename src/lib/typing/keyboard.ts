// The touch-typing finger map for a US QWERTY keyboard: which finger owns each key, and which key (plus Shift) types a character.

export type Finger = 'L5' | 'L4' | 'L3' | 'L2' | 'R2' | 'R3' | 'R4' | 'R5' | 'T'

export const FINGER_NAME: Record<Finger, string> = {
  L5: 'Left little finger',
  L4: 'Left ring finger',
  L3: 'Left middle finger',
  L2: 'Left index finger',
  R2: 'Right index finger',
  R3: 'Right middle finger',
  R4: 'Right ring finger',
  R5: 'Right little finger',
  T: 'Thumb',
}

export const FINGER_SHORT: Record<Finger, string> = {
  L5: 'L little', L4: 'L ring', L3: 'L middle', L2: 'L index', R2: 'R index', R3: 'R middle', R4: 'R ring', R5: 'R little', T: 'Thumb',
}

export const FINGERS: Finger[] = ['L5', 'L4', 'L3', 'L2', 'R2', 'R3', 'R4', 'R5', 'T']

/** Base (unshifted) key → finger. */
const FINGER_OF: Record<string, Finger> = {}
const assign = (keys: string, f: Finger) => { for (const k of keys) FINGER_OF[k] = f }
assign('`1qaz', 'L5')
assign('2wsx', 'L4')
assign('3edc', 'L3')
assign('45rtfgvb', 'L2')
assign('67yuhjnm', 'R2')
assign('8ik,', 'R3')
assign('9ol.', 'R4')
assign("0-=p[]\\;'/", 'R5')
assign(' ', 'T')

const SHIFTED: Record<string, string> = {
  '~': '`', '!': '1', '@': '2', '#': '3', '$': '4', '%': '5', '^': '6', '&': '7', '*': '8', '(': '9', ')': '0', _: '-', '+': '=',
  '{': '[', '}': ']', '|': '\\', ':': ';', '"': "'", '<': ',', '>': '.', '?': '/',
}

/** The physical key a character is typed with, and whether Shift is needed. */
export function keyFor(ch: string): { key: string; shift: boolean } {
  if (ch >= 'A' && ch <= 'Z') return { key: ch.toLowerCase(), shift: true }
  if (SHIFTED[ch]) return { key: SHIFTED[ch], shift: true }
  return { key: ch, shift: false }
}

export function fingerFor(ch: string): Finger | null {
  return FINGER_OF[keyFor(ch).key] ?? null
}

/** Which Shift to hold: the one on the opposite hand from the key. */
export function shiftSide(ch: string): 'left' | 'right' | null {
  const { key, shift } = keyFor(ch)
  if (!shift) return null
  const f = FINGER_OF[key]
  return f && f.startsWith('L') ? 'right' : 'left'
}

/** A plain-language hint for the next character: "k — right middle finger", with Shift advice for capitals and symbols. */
export function fingerHint(ch: string): string {
  if (ch === ' ') return 'Space — either thumb'
  const f = fingerFor(ch)
  if (!f) return `“${ch}”`
  const side = shiftSide(ch)
  const shiftTxt = side ? ` + ${side === 'left' ? 'Left' : 'Right'} Shift (${side === 'left' ? 'left' : 'right'} little finger)` : ''
  return `“${ch}” — ${FINGER_NAME[f].toLowerCase()}${shiftTxt}`
}

export interface KeyCap {
  key: string // base character, or a name for special keys
  label: string
  width: number // in key units
  finger?: Finger
  special?: boolean
}

const row = (keys: string, labelsUpper = true): KeyCap[] =>
  [...keys].map((k) => ({ key: k, label: labelsUpper && k >= 'a' && k <= 'z' ? k.toUpperCase() : k, width: 1, finger: FINGER_OF[k] }))

export const KEYBOARD_ROWS: KeyCap[][] = [
  [...row('`1234567890-='), { key: 'Backspace', label: '⌫', width: 2, special: true }],
  [{ key: 'Tab', label: 'Tab', width: 1.5, special: true }, ...row('qwertyuiop[]'), { key: '\\', label: '\\', width: 1.5, finger: 'R5' }],
  [{ key: 'Caps', label: 'Caps', width: 1.75, special: true }, ...row("asdfghjkl;'"), { key: 'Enter', label: 'Enter', width: 2.25, special: true }],
  [{ key: 'ShiftL', label: 'Shift', width: 2.25, finger: 'L5' }, ...row('zxcvbnm,./'), { key: 'ShiftR', label: 'Shift', width: 2.75, finger: 'R5' }],
  [{ key: ' ', label: '', width: 6.5, finger: 'T' }],
]

/** Keys a beginner places their fingers on. */
export const HOME_KEYS = new Set([...'asdfjkl;'])
