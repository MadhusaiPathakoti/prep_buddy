// POST /api/qb?action=current-affairs (see api/qb.js — the Hobby plan caps the number of functions). Body { url, date? } with a public YouTube link to a daily current-affairs
// class (Hindi, English or both); answers { day } — every news item taught, sorted into categories, with key facts, the
// moment in the video it starts, and MCQs. The browser keeps the day (see src/lib/currentAffairs/store.ts). Uses
// GEMINI_API_KEY: Gemini reads YouTube videos directly. A video is expensive to read, so this is capped hard per visitor.

import { rateLimit } from './guard.js'
import { extractCurrentAffairs } from './caExtract.js'

export default async function handleCurrentAffairs(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Use POST.' })
  }
  if (!(await rateLimit(req, res, { name: 'current-affairs', limit: 6, windowMs: 60 * 60_000 }))) return

  const body = req.body && typeof req.body === 'object' ? req.body : {}
  const url = typeof body.url === 'string' ? body.url.slice(0, 300) : ''
  const date = typeof body.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.date) ? body.date : undefined

  const out = await extractCurrentAffairs({ url, date, apiKey: process.env.GEMINI_API_KEY })
  if (!out.ok) return res.status(out.status).json({ error: out.error })
  return res.status(200).json({ day: out.day })
}
