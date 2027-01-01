// A signed-in user's Daily Editorial Analysis days: the vocabulary, one-word substitutes, phrasal verbs and idioms their
// browser read from each day's PDF, and the pictures it cut out of the slides (the PDF itself is never uploaded).
// Private to the user: every key contains the uid taken from the verified sign-in token, never anything the request says.
//
// Storage
//   Redis, two hashes per user, so the history can be listed without loading every day:
//     edidx:<uid>   date -> { counts, images, savedAt, file }
//     ed:<uid>      date -> { vocab, oneword, phrasal, idiom }        about 6 KB a day
//   Pictures, about 300-450 KB a day. In Firestore when the server has its service account (the browser rules allow no
//   access), one document per user and day:
//     editorialImages/<uid>_<date>   { uid, date, images: { id: data URL } }
//   otherwise in Redis:
//     edimg:<uid>   date -> { id: data URL }
// One day per date: saving a day again replaces it.
//
// One request type, POST /api/qb?action=editorial with the sign-in token:
//   { op: 'list' }                              -> { days: [{ date, counts, images, savedAt, file }] }   newest first
//   { op: 'get', dates: [date, ...] }           -> { days: [{ date, vocab, oneword, phrasal, idiom }] } the ones that exist
//   { op: 'images', date, have? }               -> { images: { id: dataUrl }, savedAt } or { unchanged: true, savedAt } when `have` is that savedAt
//   { op: 'pictures', want: { date: [id] } }    -> { days: { date: { savedAt, images } } }  only those pictures (a game's); a day that could not be read is left out
//   { op: 'save', date, file, content, images } -> { day, replaced, imagesSaved }
//   { op: 'delete', date }                      -> { ok }
//   { op: 'story', date, again? }               -> { story }   a fairy tale with all of the day's words (editorialStory.js)

import { runStory } from './editorialStory.js'
import { AuthError, authenticate } from './firebaseAuth.js'
import { deleteDoc, firestoreConfigured, getDoc, setDoc } from './firestoreAdmin.js'
import { rateLimit } from './guard.js'
import { redisConfigured, redisPipeline, toMap } from './redis.js'

export const MAX_DAYS = 1500
export const MAX_DATES_PER_GET = 31
const MAX_CARDS = 30
const MAX_IMAGES = 60
const MAX_IMAGE_CHARS = 120_000
/** Firestore keeps at most 1 MiB in a document. */
const MAX_IMAGES_CHARS = 950_000
/** Pictures one 'pictures' request may ask for, so the reply stays well under the platform's limit. */
export const MAX_WANTED = 40
const IMAGES = 'editorialImages'
const IMAGE_ID = /^[vopi]\d{1,2}$/
const DATA_URL = /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/]+=*$/

export class BadRequest extends Error {}

const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)
const text = (v, max) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '')
const textList = (v, maxItems, max) => (Array.isArray(v) ? v.slice(0, maxItems) : []).map((s) => text(s, max)).filter(Boolean)
const imageId = (v) => (typeof v === 'string' && IMAGE_ID.test(v) ? v : '')

export function validDate(v) {
  if (typeof v !== 'string' || !/^20\d{2}-\d{2}-\d{2}$/.test(v)) return false
  const d = new Date(`${v}T00:00:00Z`)
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v
}

function cleanVocab(raw) {
  if (!isPlainObject(raw)) return null
  const word = text(raw.word, 80)
  const meaning = text(raw.meaning, 600)
  if (!word || !meaning) return null
  return {
    word,
    pron: text(raw.pron, 80),
    meaning,
    synonyms: textList(raw.synonyms, 8, 80),
    antonyms: textList(raw.antonyms, 8, 80),
    example: text(raw.example, 600),
    img: imageId(raw.img),
  }
}

function cleanPhrase(raw) {
  if (!isPlainObject(raw)) return null
  const term = text(raw.term, 160)
  const meaning = text(raw.meaning, 600)
  if (!term || !meaning) return null
  return { term, meaning, example: text(raw.example, 800), img: imageId(raw.img) }
}

const cards = (v, clean) => (Array.isArray(v) ? v.slice(0, MAX_CARDS) : []).map(clean).filter(Boolean)

/** Keeps exactly the known fields, at sensible lengths. */
export function cleanContent(raw) {
  if (!isPlainObject(raw)) throw new BadRequest('Invalid day.')
  return { vocab: cards(raw.vocab, cleanVocab), oneword: cards(raw.oneword, cleanPhrase), phrasal: cards(raw.phrasal, cleanPhrase), idiom: cards(raw.idiom, cleanPhrase) }
}

/** Only pictures a card points at, each a small data URL. */
export function cleanImages(raw, content) {
  if (raw === undefined || raw === null) return {}
  if (!isPlainObject(raw)) throw new BadRequest('Invalid pictures.')
  const wanted = new Set([...content.vocab, ...content.oneword, ...content.phrasal, ...content.idiom].map((c) => c.img).filter(Boolean))
  const out = {}
  let total = 0
  for (const [id, url] of Object.entries(raw).slice(0, MAX_IMAGES)) {
    if (!wanted.has(id) || typeof url !== 'string' || url.length > MAX_IMAGE_CHARS || !DATA_URL.test(url)) continue
    total += url.length
    if (total > MAX_IMAGES_CHARS) throw new BadRequest('The pictures are too large to save.')
    out[id] = url
  }
  return out
}

/** Reads and checks the request. Throws BadRequest when it cannot be used. */
export function parseEditorialBody(body) {
  if (!isPlainObject(body)) throw new BadRequest('Invalid request.')
  if (body.op === 'list') return { op: 'list' }
  if (body.op === 'get') {
    if (!Array.isArray(body.dates) || body.dates.length === 0 || body.dates.length > MAX_DATES_PER_GET || !body.dates.every(validDate)) throw new BadRequest('Invalid dates.')
    return { op: 'get', dates: [...new Set(body.dates)] }
  }
  if (body.op === 'pictures') {
    const entries = isPlainObject(body.want) ? Object.entries(body.want) : []
    const want = Object.fromEntries(entries.slice(0, MAX_DATES_PER_GET + 1).map(([date, ids]) => [date, [...new Set(Array.isArray(ids) ? ids : [])]]))
    const ids = Object.values(want).flat()
    if (!ids.length || ids.length > MAX_WANTED || entries.length > MAX_DATES_PER_GET || !Object.keys(want).every(validDate) || !ids.every(imageId)) throw new BadRequest('Invalid pictures.')
    return { op: 'pictures', want }
  }
  if (!validDate(body.date)) throw new BadRequest('Invalid date.')
  if (body.op === 'images') return { op: 'images', date: body.date, have: Number.isSafeInteger(body.have) && body.have > 0 ? body.have : 0 }
  if (body.op === 'story') return { op: 'story', date: body.date, again: body.again === true }
  if (body.op === 'delete') return { op: 'delete', date: body.date }
  if (body.op !== 'save') throw new BadRequest('Invalid request.')
  const content = cleanContent(body.content)
  if (content.vocab.length + content.oneword.length + content.phrasal.length + content.idiom.length === 0) throw new BadRequest('There are no words in this PDF.')
  return { op: 'save', date: body.date, file: text(body.file, 160), content, images: cleanImages(body.images, content) }
}

const parse = (json) => {
  try {
    return JSON.parse(json)
  } catch {
    return null
  }
}

/** Pictures in Firestore (1 GiB free), one document per user and day. */
export const firestoreImages = {
  configured: firestoreConfigured,
  get: async (uid, date) => (await getDoc(IMAGES, `${uid}_${date}`))?.images ?? {},
  /** Only these pictures of the day; the whole day is read if that gives nothing. */
  some: async (uid, date, ids) => {
    const part = await getDoc(IMAGES, `${uid}_${date}`, ids.map((id) => `images.${id}`)).catch(() => null)
    return part?.images ?? (await firestoreImages.get(uid, date))
  },
  set: (uid, date, images) => setDoc(IMAGES, `${uid}_${date}`, { uid, date, images }),
  remove: (uid, date) => deleteDoc(IMAGES, `${uid}_${date}`),
}

/** Pictures in Redis, for a server without the Firestore service account: one hash per user, date -> JSON. */
export const redisImages = {
  configured: redisConfigured,
  get: async (uid, date) => parse((await redisPipeline([['HGET', `edimg:${uid}`, date]], 10_000))[0] ?? '{}') ?? {},
  set: async (uid, date, images) => void (await redisPipeline([['HSET', `edimg:${uid}`, date, JSON.stringify(images)]], 15_000)),
  remove: async (uid, date) => void (await redisPipeline([['HDEL', `edimg:${uid}`, date]])),
}

/** Where the pictures live: Firestore when this server has its service account, else Redis. A stand-in is passed in tests. */
export const pictureStore = () => (firestoreConfigured() ? firestoreImages : redisImages)

/** Runs a checked request for one user. `run(commands)` sends Redis commands; `pictures` stores the images. */
export async function runEditorial(uid, request, run = redisPipeline, pictures = pictureStore(), now = Date.now()) {
  const index = `edidx:${uid}`
  const content = `ed:${uid}`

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

  if (request.op === 'images') {
    // `savedAt` says which version these are, so the browser can keep them and next time only ask whether they changed
    const [entry] = await run([['HGET', index, request.date]])
    const savedAt = parse(entry ?? 'null')?.savedAt
    const version = typeof savedAt === 'number' ? savedAt : 0
    if (!version || !pictures.configured()) return { status: 200, body: { images: {}, savedAt: 0 } }
    if (request.have === version) return { status: 200, body: { unchanged: true, savedAt: version } }
    const images = await pictures.get(uid, request.date)
    return { status: 200, body: { images: isPlainObject(images) ? images : {}, savedAt: version } }
  }

  if (request.op === 'pictures') {
    const dates = Object.keys(request.want)
    const [entries] = await run([['HMGET', index, ...dates]])
    const days = {}
    await Promise.all(
      dates.map(async (date, i) => {
        const savedAt = parse(entries?.[i] ?? 'null')?.savedAt
        if (typeof savedAt !== 'number' || !pictures.configured()) return void (days[date] = { savedAt: 0, images: {} })
        try {
          const ids = request.want[date]
          const got = pictures.some ? await pictures.some(uid, date, ids) : await pictures.get(uid, date)
          days[date] = { savedAt, images: Object.fromEntries(ids.filter((id) => typeof got?.[id] === 'string').map((id) => [id, got[id]])) }
        } catch {
          // this day is left out; the others are still useful
        }
      }),
    )
    return { status: 200, body: { days } }
  }

  if (request.op === 'delete') {
    await run([['HDEL', index, request.date], ['HDEL', content, request.date], ['HDEL', `edstory:${uid}`, request.date]])
    if (pictures.configured()) await pictures.remove(uid, request.date).catch(() => {})
    return { status: 200, body: { ok: true } }
  }

  const [exists, size] = await run([['HEXISTS', index, request.date], ['HLEN', index]])
  const replaced = Number(exists) === 1
  if (!replaced && Number(size) >= MAX_DAYS) return { status: 413, body: { error: 'You have saved too many days. Delete some old ones first.' } }

  // the pictures first: a day is only listed once everything behind it is stored
  let imagesSaved = 0
  const count = Object.keys(request.images).length
  if (count > 0 && pictures.configured()) {
    try {
      await pictures.set(uid, request.date, request.images)
      imagesSaved = count
    } catch {
      imagesSaved = 0 // the words are still worth keeping; the reply says the pictures were not saved
    }
  } else if (replaced && pictures.configured()) {
    await pictures.remove(uid, request.date).catch(() => {})
  }
  const c = request.content
  const counts = { vocab: c.vocab.length, oneword: c.oneword.length, phrasal: c.phrasal.length, idiom: c.idiom.length }
  const day = { counts, images: imagesSaved, savedAt: now, file: request.file }
  await run([['HSET', content, request.date, JSON.stringify(c)], ['HSET', index, request.date, JSON.stringify(day)]])
  return { status: 200, body: { day: { date: request.date, ...day }, replaced, imagesSaved: imagesSaved === count } }
}

export default async function handleEditorial(req, res) {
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
    res.status(503).json({ error: 'Saving editorial days is not set up on this server.' })
    return
  }
  if (!(await rateLimit(req, res, { name: `editorial-${user.uid}`, limit: 60 }))) return
  try {
    const request = parseEditorialBody(req.body)
    const mayWrite = () => rateLimit(req, res, { name: `editorialStory-${user.uid}`, limit: 5 })
    const out = request.op === 'story' ? await runStory(user.uid, request, redisPipeline, mayWrite) : await runEditorial(user.uid, request)
    if (out) res.status(out.status).json(out.body)
  } catch (err) {
    if (err instanceof BadRequest) res.status(400).json({ error: err.message })
    else res.status(502).json({ error: 'Your editorial days are temporarily unavailable. Please try again in a minute.' })
  }
}
