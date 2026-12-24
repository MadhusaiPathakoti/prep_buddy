// A signed-in user's daily Current Affairs PDFs: the topics their browser read from each PDF (section, headline, bullet
// points in up to three levels) and the infographics it cut out of the pages (the PDF itself is never uploaded), plus the
// quiz questions written for them here. Private to the user: every key contains the uid from the verified sign-in token.
//
// Storage
//   Redis, two hashes per user, so the list of days loads without every day's notes:
//     caidx:<uid>   date -> { topics, questions, images: [id], savedAt, file, title }
//     ca:<uid>      date -> { title, file, topics: [...] }      about 15-40 KB a day with its questions
//   Pictures, 100-250 KB each, one per document/field (an infographic is too big to share a 1 MiB document with others):
//     Firestore caImages/<uid>_<date>_<id>  { uid, date, id, url }   when the server has its service account
//     otherwise Redis caimg:<uid>:<date>    id -> data URL
//
// One request type, POST /api/qb?action=ca-pdf with the sign-in token:
//   { op: 'list' }                          -> { days: [{ date, title, file, topics, questions, images, savedAt }] }  newest first
//   { op: 'get', dates: [date, ...] }       -> { days: [{ date, title, file, topics }] }   the ones that exist
//   { op: 'images', date }                  -> { images: { id: dataUrl }, savedAt }
//   { op: 'save', date, file, title, topics, images } -> { day }        replaces that date
//   { op: 'questions', date }               -> { questions: { topicId: [mcq] }, written, failed }   writes the quiz
//   { op: 'delete', date }                  -> { ok }

import { AuthError, authenticate } from './firebaseAuth.js'
import { deleteDoc, firestoreConfigured, getDoc, setDoc } from './firestoreAdmin.js'
import { callGeminiJson } from './gemini.js'
import { rateLimit } from './guard.js'
import { callJson, isEnabled } from './llm.js'
import { redisConfigured, redisPipeline, toMap } from './redis.js'

export const MAX_DAYS = 1500
const MAX_DATES_PER_GET = 31
const MAX_TOPICS = 80
const MAX_POINTS = 60
const MAX_IMAGES = 30
const MAX_IMAGE_CHARS = 600_000
const MAX_IMAGES_TOTAL = 3_500_000
const IMAGE_ID = /^p\d{1,3}i\d{1,2}$/
const TOPIC_ID = /^[a-z0-9-]{1,60}$/
const DATA_URL = /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/]+=*$/
const IMAGES = 'caImages'

export class BadRequest extends Error {}

const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)
const text = (v, max) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '')

export function validDate(v) {
  if (typeof v !== 'string' || !/^20\d{2}-\d{2}-\d{2}$/.test(v)) return false
  const d = new Date(`${v}T00:00:00Z`)
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v
}

function cleanPoints(raw, depth, budget) {
  if (!Array.isArray(raw)) return []
  const out = []
  for (const p of raw) {
    if (budget.left <= 0) break
    const t = text(p?.t, 700)
    if (!t) continue
    budget.left--
    const point = { t }
    if (depth < 3) {
      const sub = cleanPoints(p?.sub, depth + 1, budget)
      if (sub.length) point.sub = sub
    }
    out.push(point)
  }
  return out
}

function cleanQuestion(q) {
  const stem = text(q?.q, 400)
  const options = Array.isArray(q?.options) ? q.options.map((o) => text(o, 200)).filter(Boolean) : []
  const answer = Number(q?.answer)
  if (!stem || options.length !== 4 || new Set(options.map((o) => o.toLowerCase())).size !== 4) return null
  if (!Number.isInteger(answer) || answer < 0 || answer > 3) return null
  return { q: stem, options, answer, explain: text(q?.explain, 500) }
}

function cleanTopic(raw, imageIds) {
  if (!isPlainObject(raw)) return null
  const id = typeof raw.id === 'string' && TOPIC_ID.test(raw.id) ? raw.id : ''
  const headline = text(raw.headline, 300)
  if (!id || !headline) return null
  const topic = {
    id,
    category: text(raw.category, 60) || 'National',
    headline,
    points: cleanPoints(raw.points, 1, { left: MAX_POINTS }),
    images: Array.isArray(raw.images) ? raw.images.filter((x) => typeof x === 'string' && IMAGE_ID.test(x) && imageIds.has(x)).slice(0, 6) : [],
  }
  if (Array.isArray(raw.questions)) topic.questions = raw.questions.map(cleanQuestion).filter(Boolean).slice(0, 5)
  if (Array.isArray(raw.picFacts)) topic.picFacts = raw.picFacts.map((f) => text(f, 300)).filter(Boolean).slice(0, 15)
  return topic
}

export function cleanImages(raw) {
  if (raw === undefined || raw === null) return {}
  if (!isPlainObject(raw)) throw new BadRequest('Invalid pictures.')
  const out = {}
  let total = 0
  for (const [id, url] of Object.entries(raw).slice(0, MAX_IMAGES)) {
    if (!IMAGE_ID.test(id) || typeof url !== 'string' || url.length > MAX_IMAGE_CHARS || !DATA_URL.test(url)) continue
    total += url.length
    if (total > MAX_IMAGES_TOTAL) throw new BadRequest('The pictures in this PDF are too large to save.')
    out[id] = url
  }
  return out
}

export function parseCaBody(body) {
  if (!isPlainObject(body)) throw new BadRequest('Invalid request.')
  if (body.op === 'list') return { op: 'list' }
  if (body.op === 'get') {
    if (!Array.isArray(body.dates) || body.dates.length === 0 || body.dates.length > MAX_DATES_PER_GET || !body.dates.every(validDate)) throw new BadRequest('Invalid dates.')
    return { op: 'get', dates: [...new Set(body.dates)] }
  }
  if (!validDate(body.date)) throw new BadRequest('Invalid date.')
  if (body.op === 'images' || body.op === 'delete' || body.op === 'questions') return { op: body.op, date: body.date }
  if (body.op !== 'save') throw new BadRequest('Invalid request.')
  const images = cleanImages(body.images)
  const ids = new Set(Object.keys(images))
  const topics = (Array.isArray(body.topics) ? body.topics.slice(0, MAX_TOPICS) : []).map((t) => cleanTopic(t, ids)).filter(Boolean)
  if (!topics.length) throw new BadRequest('No current-affairs topics were found in this PDF.')
  const used = new Set(topics.flatMap((t) => t.images))
  for (const id of Object.keys(images)) if (!used.has(id)) delete images[id]
  return { op: 'save', date: body.date, file: text(body.file, 160), title: text(body.title, 160), topics, images }
}

const parse = (json) => {
  try {
    return JSON.parse(json)
  } catch {
    return null
  }
}

// ---- pictures ---------------------------------------------------------------------------------------------------------

export const firestorePictures = {
  configured: firestoreConfigured,
  get: async (uid, date, ids) => {
    const docs = await Promise.all(ids.map((id) => getDoc(IMAGES, `${uid}_${date}_${id}`).catch(() => null)))
    const out = {}
    ids.forEach((id, i) => {
      if (typeof docs[i]?.url === 'string') out[id] = docs[i].url
    })
    return out
  },
  set: async (uid, date, images) => {
    for (const [id, url] of Object.entries(images)) await setDoc(IMAGES, `${uid}_${date}_${id}`, { uid, date, id, url })
  },
  remove: async (uid, date, ids) => {
    await Promise.all(ids.map((id) => deleteDoc(IMAGES, `${uid}_${date}_${id}`).catch(() => {})))
  },
}

export const redisPictures = {
  configured: redisConfigured,
  get: async (uid, date, ids) => {
    if (!ids.length) return {}
    const [reply] = await redisPipeline([['HMGET', `caimg:${uid}:${date}`, ...ids]], 15_000)
    const out = {}
    ids.forEach((id, i) => {
      if (typeof reply?.[i] === 'string') out[id] = reply[i]
    })
    return out
  },
  set: async (uid, date, images) => {
    // one request per picture: Upstash refuses a request over 1 MB
    for (const [id, url] of Object.entries(images)) await redisPipeline([['HSET', `caimg:${uid}:${date}`, id, url]], 15_000)
  },
  remove: async (uid, date) => void (await redisPipeline([['DEL', `caimg:${uid}:${date}`]])),
}

export const pictureStore = () => (firestoreConfigured() ? firestorePictures : redisPictures)

// ---- quiz questions ---------------------------------------------------------------------------------------------------

const TEXT_CHAIN = ['groq/openai/gpt-oss-120b', 'gemini/gemini-3.1-flash-lite', 'gemini/gemini-3-flash-preview', 'mistral/mistral-small-latest', 'groq/openai/gpt-oss-20b', 'gemini/gemini-3.5-flash-lite']
const VISION_CHAIN = ['gemini-3-flash-preview', 'gemini-3.1-flash-lite', 'gemini-3.5-flash-lite']
const SYSTEM = 'You write exam questions for Indian banking and government exams (SBI, IBPS, RRB, RBI, SSC) from current-affairs notes. Reply with one JSON object and nothing else.'

function notesOf(topic) {
  const lines = []
  const walk = (points, depth) => {
    for (const p of points) {
      lines.push(`${'  '.repeat(depth)}- ${p.t}`)
      if (p.sub) walk(p.sub, depth + 1)
    }
  }
  walk(topic.points, 0)
  return lines.join('\n')
}

function buildPrompt(topics, withPictures) {
  const blocks = topics
    .map((t) => {
      const pics = withPictures && t.images.length ? `\n(Picture${t.images.length > 1 ? 's' : ''} ${t.images.map((id) => `[${id}]`).join(', ')} belong${t.images.length > 1 ? '' : 's'} to this topic.)` : ''
      return `TOPIC id="${t.id}"\nSection: ${t.category}\nHeadline: ${t.headline}\nNotes:\n${notesOf(t) || '(only the headline)'}${pics}`
    })
    .join('\n\n')
  return `Below are topics from today's current-affairs notes.${withPictures ? ' Some topics have infographic pictures, attached in the order they are named; read the facts in them too.' : ''}

For EVERY topic write exam-style multiple-choice questions: 3 for a topic with notes or a picture, 1-2 for a topic that is only a headline.
- Ask only what the notes${withPictures ? ' or pictures' : ''} state: names, numbers, places, dates, organisations, ranks, schemes, firsts, and the static GK given with them (headquarters, founded, full forms, articles).
- Each question has exactly 4 options of the same kind (4 people, 4 cities, 4 numbers...), all plausible, only one correct. Vary what is asked; never ask the same fact twice.
- "explain": one sentence giving the fact that makes the answer right.
${withPictures ? '- "picFacts": for a topic with a picture, the key facts the picture adds that the notes do not already say, as short lines ("Group 1: disorders curable by one-time treatment"). Empty list otherwise.\n' : ''}
${blocks}

Return JSON: {"topics": [{"id": "<topic id>", "questions": [{"q": "...", "options": ["...", "...", "...", "..."], "answer": 0, "explain": "..."}]${withPictures ? ', "picFacts": ["..."]' : ''}}]}`
}

/** The questions (and picture facts) in a model's answer, for the asked topic ids only. */
function readAnswer(json, ids) {
  const list = Array.isArray(json?.topics) ? json.topics : []
  const out = new Map()
  for (const t of list) {
    if (!ids.has(t?.id)) continue
    const questions = (Array.isArray(t.questions) ? t.questions : []).map(cleanQuestion).filter(Boolean).slice(0, 4)
    const picFacts = (Array.isArray(t.picFacts) ? t.picFacts : []).map((f) => text(f, 300)).filter(Boolean).slice(0, 15)
    if (questions.length || picFacts.length) out.set(t.id, { questions, picFacts })
  }
  return out.size ? out : null
}

function batchesOf(topics) {
  const withPics = topics.filter((t) => t.images.length)
  const plain = topics.filter((t) => !t.images.length)
  const out = []
  for (let i = 0; i < withPics.length; i += 2) out.push({ topics: withPics.slice(i, i + 2), pictures: true })
  for (let i = 0; i < plain.length; i += 5) out.push({ topics: plain.slice(i, i + 5), pictures: false })
  return out
}

async function writeBatch(batch, images, deadline) {
  const ids = new Set(batch.topics.map((t) => t.id))
  if (batch.pictures && process.env.GEMINI_API_KEY) {
    const parts = batch.topics.flatMap((t) => t.images).flatMap((id) => {
      const m = /^data:(image\/[a-z]+);base64,(.+)$/.exec(images[id] ?? '')
      return m ? [{ mimeType: m[1], data: m[2] }] : []
    })
    for (const model of VISION_CHAIN) {
      const left = deadline - Date.now()
      if (left < 15_000) break
      const out = await callGeminiJson(model, process.env.GEMINI_API_KEY, `${SYSTEM}\n\n${buildPrompt(batch.topics, true)}`, {
        extract: (json) => readAnswer(json, ids),
        timeoutMs: Math.min(90_000, left),
        temperature: 0.4,
        images: parts,
      })
      if (out.ok) return out.result
    }
  }
  // no picture reader left (or none needed): the notes alone
  for (const id of TEXT_CHAIN.filter(isEnabled)) {
    const left = deadline - Date.now()
    if (left < 15_000) break
    const out = await callJson(id, buildPrompt(batch.topics, false), { timeoutMs: Math.min(60_000, left), maxTokens: 6000, temperature: 0.4, system: SYSTEM })
    const got = out.ok ? readAnswer(out.json, ids) : null
    if (got) return got
  }
  return null
}

async function pool(tasks, limit) {
  const results = new Array(tasks.length)
  let next = 0
  const worker = async () => {
    while (next < tasks.length) {
      const i = next++
      results[i] = await tasks[i]()
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, tasks.length) }, worker))
  return results
}

/** Writes questions for every topic that has none yet. Returns the updated topics and how many topics got some. */
export async function writeQuestions(topics, images, { deadlineMs = 240_000, write = writeBatch } = {}) {
  const deadline = Date.now() + deadlineMs
  const todo = topics.filter((t) => !t.questions?.length)
  const batches = batchesOf(todo)
  const answers = await pool(
    batches.map((b) => () => write(b, images, deadline).catch(() => null)),
    3,
  )
  let written = 0
  const byId = new Map()
  for (const a of answers) if (a) for (const [id, v] of a) byId.set(id, v)
  const updated = topics.map((t) => {
    const got = byId.get(t.id)
    if (!got) return t
    if (got.questions.length) written++
    return { ...t, questions: got.questions.length ? got.questions : t.questions, ...(got.picFacts.length ? { picFacts: got.picFacts } : {}) }
  })
  return { topics: updated, written, failed: todo.length - written }
}

// ---- requests ---------------------------------------------------------------------------------------------------------

const summaryOf = (day, savedAt) => ({
  title: day.title,
  file: day.file,
  topics: day.topics.length,
  questions: day.topics.reduce((n, t) => n + (t.questions?.length ?? 0), 0),
  images: [...new Set(day.topics.flatMap((t) => t.images))],
  savedAt,
})

export async function runCa(uid, request, run = redisPipeline, pictures = pictureStore(), now = Date.now(), write = writeQuestions) {
  const index = `caidx:${uid}`
  const content = `ca:${uid}`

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
      const day = reply?.[i] ? parse(reply[i]) : null
      if (isPlainObject(day)) days.push({ date, ...day })
    })
    return { status: 200, body: { days } }
  }

  const [entryJson] = await run([['HGET', index, request.date]])
  const entry = parse(entryJson ?? 'null')

  if (request.op === 'images') {
    if (!entry || !pictures.configured()) return { status: 200, body: { images: {}, savedAt: 0 } }
    const images = await pictures.get(uid, request.date, Array.isArray(entry.images) ? entry.images : [])
    return { status: 200, body: { images, savedAt: entry.savedAt ?? 0 } }
  }

  if (request.op === 'delete') {
    await run([['HDEL', index, request.date], ['HDEL', content, request.date]])
    if (entry && pictures.configured()) await pictures.remove(uid, request.date, Array.isArray(entry.images) ? entry.images : []).catch(() => {})
    return { status: 200, body: { ok: true } }
  }

  if (request.op === 'questions') {
    const [dayJson] = await run([['HGET', content, request.date]])
    const day = parse(dayJson ?? 'null')
    if (!isPlainObject(day) || !Array.isArray(day.topics)) return { status: 404, body: { error: 'That day is not saved.' } }
    const needPictures = day.topics.some((t) => t.images?.length && !t.questions?.length)
    const images = needPictures && pictures.configured() ? await pictures.get(uid, request.date, [...new Set(day.topics.flatMap((t) => t.images ?? []))]).catch(() => ({})) : {}
    const { topics, written, failed } = await write(day.topics, images)
    const updated = { ...day, topics }
    const summary = summaryOf(updated, entry?.savedAt ?? now)
    await run([['HSET', content, request.date, JSON.stringify(updated)], ['HSET', index, request.date, JSON.stringify(summary)]])
    const questions = Object.fromEntries(topics.filter((t) => t.questions?.length).map((t) => [t.id, t.questions]))
    const picFacts = Object.fromEntries(topics.filter((t) => t.picFacts?.length).map((t) => [t.id, t.picFacts]))
    return { status: 200, body: { questions, picFacts, written, failed } }
  }

  // save
  const [exists, size] = await run([['HEXISTS', index, request.date], ['HLEN', index]])
  const replaced = Number(exists) === 1
  if (!replaced && Number(size) >= MAX_DAYS) return { status: 413, body: { error: 'You have saved too many days. Delete some old ones first.' } }
  if (replaced && entry && pictures.configured()) await pictures.remove(uid, request.date, Array.isArray(entry.images) ? entry.images : []).catch(() => {})
  let images = request.images
  if (Object.keys(images).length && pictures.configured()) {
    try {
      await pictures.set(uid, request.date, images)
    } catch {
      images = {} // the notes are still worth keeping; the topics then show no pictures
    }
  } else images = {}
  const kept = new Set(Object.keys(images))
  const topics = request.topics.map((t) => ({ ...t, images: t.images.filter((id) => kept.has(id)) }))
  const day = { title: request.title, file: request.file, topics }
  const summary = summaryOf(day, now)
  await run([['HSET', content, request.date, JSON.stringify(day)], ['HSET', index, request.date, JSON.stringify(summary)]])
  return { status: 200, body: { day: { date: request.date, ...summary }, replaced, imagesSaved: kept.size === Object.keys(request.images).length } }
}

export default async function handleCaPdf(req, res) {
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
    res.status(503).json({ error: 'Saving current affairs is not set up on this server.' })
    return
  }
  const op = req.body?.op
  if (!(await rateLimit(req, res, { name: op === 'questions' ? `ca-q-${user.uid}` : `ca-${user.uid}`, limit: op === 'questions' ? 20 : 90, windowMs: op === 'questions' ? 60 * 60_000 : 60_000 }))) return
  try {
    const { status, body } = await runCa(user.uid, parseCaBody(req.body))
    res.status(status).json(body)
  } catch (err) {
    if (err instanceof BadRequest) res.status(400).json({ error: err.message })
    else {
      console.error('[ca-pdf]', err)
      res.status(502).json({ error: 'Your current affairs are temporarily unavailable. Please try again in a minute.' })
    }
  }
}
