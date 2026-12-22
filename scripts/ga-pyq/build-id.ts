// Question ids of the GA PYQ bank (shared by build.ts and one-off fix scripts).
import { createHash } from 'node:crypto'

export const normText = (s: string) =>
  s
    .normalize('NFC')
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[^\p{L}\p{N}%₹.]+/gu, ' ')
    .trim()

/** Id from the exam, question and options (so an edit to any of them needs a fresh check). */
export const gaId = (exam: string, q: string, options: string[]) =>
  `ga-${exam}-${createHash('sha1').update(`${normText(q)}|${options.map(normText).join('|')}`).digest('hex').slice(0, 10)}`
