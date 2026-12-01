// The same duplicate-detection key the server gives a question (api/_lib/qbankKey.js: questionKey), computed in the browser,
// so the practice screen can tell, without asking the server, that a question is already in the bank (and favourite it,
// even when signed out). Uses the very same text normalisation file, and Web Crypto's SHA-256 for the hash.
import { normalizeText } from '../../../api/_lib/qbankText.js'

export async function questionKeyOf(stem: string, options: readonly string[]): Promise<string> {
  const opts = options.map((o) => normalizeText(o)).sort()
  const bytes = new TextEncoder().encode(JSON.stringify([normalizeText(stem), opts]))
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  const hex = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('')
  return `q-${hex.slice(0, 20)}`
}
