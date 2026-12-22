// Adds one day of current affairs to the bundled data (src/data/currentAffairs/<date>.json) from a YouTube class.
//
//   npm run ca:add -- <youtube-url> [YYYY-MM-DD]
//
// The date defaults to the one the video states, else today. Needs GEMINI_API_KEY (read from .env.local by the npm script).
// Bundled days are shipped to every visitor; a day added from the app's "Add a video" box is kept in that browser only.

import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
// @ts-expect-error plain JS module shared with the serverless function
import { extractCurrentAffairs } from '../../api/_lib/caExtract.js'

const [url, dateArg] = process.argv.slice(2)
if (!url) {
  console.error('Usage: npm run ca:add -- <youtube-url> [YYYY-MM-DD]')
  process.exit(1)
}
if (dateArg && !/^\d{4}-\d{2}-\d{2}$/.test(dateArg)) {
  console.error('The date must look like 2026-12-22.')
  process.exit(1)
}

const started = Date.now()
console.log('Reading the video with Gemini (a long class can take a few minutes)...')
const out = await extractCurrentAffairs({ url, date: dateArg, apiKey: process.env.GEMINI_API_KEY, timeoutMs: 600_000, deadlineMs: 1_200_000 })
if (!out.ok) {
  console.error(`Failed: ${out.error}`)
  process.exit(1)
}
const day = out.day
if (!day.date) day.date = new Date().toISOString().slice(0, 10)
const dir = join(dirname(fileURLToPath(import.meta.url)), '../../src/data/currentAffairs')
mkdirSync(dir, { recursive: true })
const file = join(dir, `${day.date}.json`)
writeFileSync(file, JSON.stringify(day, null, 2) + '\n')
const qs = day.items.reduce((n: number, it: { questions: unknown[] }) => n + it.questions.length, 0)
console.log(`${out.model}: ${day.items.length} topics, ${qs} questions in ${Math.round((Date.now() - started) / 1000)} s -> ${file}`)
