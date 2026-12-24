// A signed-in user's Perfection Vocab days: the word list their browser read from each day's "Vocab of Perfection" PDF
// (the PDF itself is never uploaded). Private to the user: every key contains the uid taken from the verified sign-in
// token, never anything the request says.
//
// Storage (Redis), two hashes per user, so the history can be listed without loading every day's words:
//   pvidx:<uid>   date -> { words: how many, savedAt, file }
//   pv:<uid>      date -> [{ word, meaning, example, synonyms, antonyms }, ...]      about 20 KB a day
// One list per day: saving a day again replaces it.
//
// One request type, POST /api/qb?action=perfection with the sign-in token:
//   { op: 'list' }                        -> { days: [{ date, words, savedAt, file }] }   newest first
//   { op: 'get', dates: [date, ...] }     -> { days: [{ date, words: [...] }] }            the ones that exist
//   { op: 'save', date, words, file }     -> { day, replaced }
//   { op: 'delete', date }                -> { ok }

import { BadRequest, validDate } from './checklist.js'
import { AuthError, authenticate } from './firebaseAuth.js'
import { rateLimit } from './guard.js'
import { redisConfigured, redisPipeline, toMap } from './redis.js'

export { BadRequest }
export const MAX_DAYS = 1500
export const MAX_DATES_PER_GET = 31
export const MAX_WORDS = 200

const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)
const text = (v, max) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '')
const textList = (v) => (Array.isArray(v) ? v.slice(0, 8) : []).map((s) => text(s, 80)).filter(Boolean)

/** Keeps exactly the known fields, at sensible lengths. Null when there is no word or no meaning. */
function cleanWord(raw) {
  if (!isPlainObject(raw)) return null
  const word = text(raw.word, 80)
  const meaning = text(raw.meaning, 800)
  if (!word || !meaning) return null
  return { word, meaning, example: text(raw.example, 500), synonyms: textList(raw.synonyms), antonyms: textList(raw.antonyms) }
}

/** Reads and checks the request. Throws BadRequest when it cannot be used. */
export function parsePerfectionBody(body) {
  if (!isPlainObject(body)) throw new BadRequest('Invalid request.')
  if (body.op === 'list') return { op: 'list' }
  if (body.op === 'get') {
    if (!Array.isArray(body.dates) || body.dates.length === 0 || body.dates.length > MAX_DATES_PER_GET || !body.dates.every(validDate)) throw new BadRequest('Invalid dates.')
    return { op: 'get', dates: [...new Set(body.dates)] }
  }
  if (!validDate(body.date)) throw new BadRequest('Invalid date.')
  if (body.op === 'delete') return { op: 'delete', date: body.date }
  if (body.op !== 'save') throw new BadRequest('Invalid request.')
  if (!Array.isArray(body.words) || body.words.length > MAX_WORDS) throw new BadRequest('Invalid word list.')
  const words = body.words.map(cleanWord).filter(Boolean)
  if (words.length === 0) throw new BadRequest('There are no words in this PDF.')
  return { op: 'save', date: body.date, words, file: text(body.file, 160) }
}

const parse = (json) => {
  try {
    return JSON.parse(json)
  } catch {
    return null
  }
}

/** Runs a checked request for one user. `run(commands)` sends Redis commands (a stand-in in tests). */
export async function runPerfection(uid, request, run = redisPipeline, now = Date.now()) {
  const index = `pvidx:${uid}`
  const content = `pv:${uid}`

  if (request.op === 'list') {
    const [reply] = await run([['HGETALL', index]])
    const days = []
    for (const [date, json] of toMap(reply)) {
      const day = parse(json)
      if (day) days.push({ date, ...day })
    }
    days.sort((a, b) => b.date.localeCompare(a.date))
    return { status: 200, body: { days } }
  }

  if (request.op === 'get') {
    const [reply] = await run([['HMGET', content, ...request.dates]])
    const days = []
    request.dates.forEach((date, i) => {
      const words = reply?.[i] ? parse(reply[i]) : null
      if (Array.isArray(words)) days.push({ date, words })
    })
    return { status: 200, body: { days } }
  }

  if (request.op === 'delete') {
    await run([['HDEL', index, request.date], ['HDEL', content, request.date]])
    return { status: 200, body: { ok: true } }
  }

  const [exists, size] = await run([['HEXISTS', index, request.date], ['HLEN', index]])
  const replaced = Number(exists) === 1
  if (!replaced && Number(size) >= MAX_DAYS) return { status: 413, body: { error: 'You have saved too many days. Delete some old ones first.' } }
  const day = { words: request.words.length, savedAt: now, file: request.file }
  // the words first: if the second write were lost, the history would not list a day that has nothing behind it
  await run([['HSET', content, request.date, JSON.stringify(request.words)], ['HSET', index, request.date, JSON.stringify(day)]])
  return { status: 200, body: { day: { date: request.date, ...day }, replaced } }
}

export default async function handlePerfection(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' })
    return
  }
  let user
  try {
    user = await authenticate(req)
  } catch (err) {
    if (err instanceof AuthError) res.status(401).json({ error: 'Please sign in again.' })
    else res.status(503).json({ error: 'Sign-in could not be checked right now.' })
    return
  }
  if (!redisConfigured()) {
    res.status(503).json({ error: 'Saving Perfection Vocab is not set up on this server.' })
    return
  }
  if (!(await rateLimit(req, res, { name: `perfection-${user.uid}`, limit: 60 }))) return
  try {
    const { status, body } = await runPerfection(user.uid, parsePerfectionBody(req.body))
    res.status(status).json(body)
  } catch (err) {
    if (err instanceof BadRequest) res.status(400).json({ error: err.message })
    else res.status(502).json({ error: 'Your Perfection Vocab days are temporarily unavailable. Please try again in a minute.' })
  }
}
