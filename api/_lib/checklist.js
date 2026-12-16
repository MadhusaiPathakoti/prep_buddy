// A signed-in user's daily English checklists: the words, idioms, phrasal verbs and one-word substitutes their browser
// read from each day's PDF (the PDF itself is never uploaded). Private to the user: every key contains the uid taken from
// the verified sign-in token, never anything the request says.
//
// Storage (Redis), two hashes per user, so the history can be listed without loading every day's words:
//   chkidx:<uid>   date -> { counts, savedAt, file }
//   chk:<uid>      date -> [item, ...]           about 8 KB a day
// One checklist per day: saving a day again replaces it.
//
// One request type, POST /api/qb?action=checklist with the sign-in token:
//   { op: 'list' }                        -> { days: [{ date, counts, savedAt, file }] }   newest first
//   { op: 'get', dates: [date, ...] }     -> { checklists: [{ date, items }] }              the ones that exist
//   { op: 'save', date, items, file }     -> { day, replaced }
//   { op: 'delete', date }                -> { ok }

import { AuthError, authenticate } from './firebaseAuth.js'
import { rateLimit } from './guard.js'
import { redisConfigured, redisPipeline, toMap } from './redis.js'

export const MAX_DAYS = 1500
export const MAX_DATES_PER_GET = 31
const MAX_ITEMS = 80
const KINDS = ['vocab', 'idiom', 'phrasal', 'oneword']

export class BadRequest extends Error {}

const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)
const text = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

export function validDate(v) {
  if (typeof v !== 'string' || !/^20\d{2}-\d{2}-\d{2}$/.test(v)) return false
  const d = new Date(`${v}T00:00:00Z`)
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v
}

const noteList = (v) =>
  (Array.isArray(v) ? v.slice(0, 12) : [])
    .map((n) => (isPlainObject(n) ? { word: text(n.word, 80), meaning: text(n.meaning, 400) } : null))
    .filter((n) => n && n.word && n.meaning)

/** Keeps exactly the known fields, at sensible lengths. Null when the item has nothing to learn in it. */
function cleanItem(raw) {
  if (!isPlainObject(raw) || !KINDS.includes(raw.kind)) return null
  const term = text(raw.term, 120)
  const meaning = text(raw.meaning, 500)
  if (!term || !meaning) return null
  const options = (Array.isArray(raw.options) ? raw.options.slice(0, 6) : []).map((o) => text(o, 300)).filter(Boolean)
  const base = { kind: raw.kind, term, meaning, options, answer: text(raw.answer, 300) }
  if (raw.kind === 'vocab') return { ...base, asks: raw.asks === 'synonym' ? 'synonym' : 'antonym', synonyms: noteList(raw.synonyms), antonyms: noteList(raw.antonyms) }
  const sentence = text(raw.sentence, 800)
  return raw.kind === 'oneword' ? { ...base, sentence, others: noteList(raw.others) } : { ...base, sentence }
}

/** Reads and checks the request. Throws BadRequest when it cannot be used. */
export function parseChecklistBody(body) {
  if (!isPlainObject(body)) throw new BadRequest('Invalid request.')
  if (body.op === 'list') return { op: 'list' }
  if (body.op === 'get') {
    if (!Array.isArray(body.dates) || body.dates.length === 0 || body.dates.length > MAX_DATES_PER_GET || !body.dates.every(validDate)) throw new BadRequest('Invalid dates.')
    return { op: 'get', dates: [...new Set(body.dates)] }
  }
  if (!validDate(body.date)) throw new BadRequest('Invalid date.')
  if (body.op === 'delete') return { op: 'delete', date: body.date }
  if (body.op !== 'save') throw new BadRequest('Invalid request.')
  if (!Array.isArray(body.items) || body.items.length > MAX_ITEMS) throw new BadRequest('Invalid checklist.')
  const items = body.items.map(cleanItem).filter(Boolean)
  if (items.length === 0) throw new BadRequest('There are no words in this checklist.')
  return { op: 'save', date: body.date, items, file: text(body.file, 160) }
}

const parse = (json) => {
  try {
    return JSON.parse(json)
  } catch {
    return null
  }
}

/** Runs a checked request for one user. `run(commands)` sends Redis commands (a stand-in in tests). */
export async function runChecklist(uid, request, run = redisPipeline, now = Date.now()) {
  const index = `chkidx:${uid}`
  const content = `chk:${uid}`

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
    const checklists = []
    request.dates.forEach((date, i) => {
      const items = reply?.[i] ? parse(reply[i]) : null
      if (Array.isArray(items)) checklists.push({ date, items })
    })
    return { status: 200, body: { checklists } }
  }

  if (request.op === 'delete') {
    await run([['HDEL', index, request.date], ['HDEL', content, request.date]])
    return { status: 200, body: { ok: true } }
  }

  const [exists, size] = await run([['HEXISTS', index, request.date], ['HLEN', index]])
  const replaced = Number(exists) === 1
  if (!replaced && Number(size) >= MAX_DAYS) return { status: 413, body: { error: 'You have saved too many checklists. Delete some old ones first.' } }
  const counts = Object.fromEntries(KINDS.map((k) => [k, request.items.filter((i) => i.kind === k).length]))
  const day = { counts, savedAt: now, file: request.file }
  // the words first: if the second write were lost, the history would not list a day that has nothing behind it
  await run([['HSET', content, request.date, JSON.stringify(request.items)], ['HSET', index, request.date, JSON.stringify(day)]])
  return { status: 200, body: { day: { date: request.date, ...day }, replaced } }
}

export default async function handleChecklist(req, res) {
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
    res.status(503).json({ error: 'Saving checklists is not set up on this server.' })
    return
  }
  if (!(await rateLimit(req, res, { name: `checklist-${user.uid}`, limit: 60 }))) return
  try {
    const { status, body } = await runChecklist(user.uid, parseChecklistBody(req.body))
    res.status(status).json(body)
  } catch (err) {
    if (err instanceof BadRequest) res.status(400).json({ error: err.message })
    else res.status(502).json({ error: 'Your checklists are temporarily unavailable. Please try again in a minute.' })
  }
}
