// Current affairs from a YouTube video (the leading underscore keeps this file from becoming a route).
//
// Gemini reads a public YouTube video directly (its audio and its on-screen slides), in Hindi, English or a mix of both, so
// no transcript download is needed. It is asked for every current-affairs topic the teacher covers, sorted into exam
// categories, each with key facts, the moment in the video where it starts, and a few exam-style MCQs. Everything it returns
// is checked and cleaned here before anyone sees it: a topic without a headline, or an MCQ whose answer is not one of its
// options, is dropped.
//
// A long class is read in 10-minute parts (Gemini can be pointed at one stretch of a YouTube video), a few at a time, and
// the parts are merged. Asked for a whole hour at once, the faster models skim: they return a handful of topics, or run
// on until their JSON breaks. Each answer must follow a JSON schema, and an answer cut off part-way still gives back the
// topics it completed.
//
// Used by api/_lib/currentAffairs.js via /api/qb?action=current-affairs (the "Add a video" box in the app) and
// scripts/current-affairs/add.ts (adds a day to the bundled data).

export const CATEGORIES = [
  'National',
  'International',
  'States',
  'Economy & Banking',
  'Business & Corporate',
  'Schemes & Policies',
  'Appointments & Resignations',
  'Awards & Honours',
  'Sports',
  'Science & Technology',
  'Defence',
  'Environment & Ecology',
  'Reports & Indices',
  'Summits & Agreements',
  'Important Days',
  'Books & Authors',
  'Obituaries',
  'Miscellaneous',
]

const DEFAULT_MODELS = ['gemini-3-flash-preview', 'gemini-3.1-flash-lite', 'gemini-3.5-flash-lite']
/**
 * Length of one part of a long video, and the shortest last part worth its own request (shorter ones join the one before).
 * Ten minutes: on a 78-minute class, 15-minute parts still let the fast models skip topics; 10-minute ones found them all.
 */
const SEGMENT_SEC = 600
const MIN_TAIL_SEC = 300
/** Parts read at the same time: more is faster but spends the per-minute token allowance faster. */
const CONCURRENCY = 3

/** The 11-character video id of a YouTube link (watch, youtu.be, shorts, live, embed), or null. */
export function youtubeId(url) {
  let u
  try {
    u = new URL(String(url ?? '').trim())
  } catch {
    return null
  }
  const host = u.hostname.replace(/^(www\.|m\.|music\.)/, '')
  let id = null
  if (host === 'youtu.be') id = u.pathname.slice(1).split('/')[0]
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    if (u.pathname === '/watch') id = u.searchParams.get('v')
    else {
      const m = u.pathname.match(/^\/(?:shorts|live|embed|v)\/([^/?#]+)/)
      if (m) id = m[1]
    }
  }
  return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null
}

const mmss = (sec) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`

function buildPrompt(date, segment) {
  const part = segment
    ? `You are given ONLY the part of the class from ${mmss(segment[0])} to ${mmss(segment[1])} (seconds ${segment[0]} to ${segment[1]} of the full video). Extract every news item whose teaching STARTS in this part; skip a news item that is only being finished from before ${mmss(segment[0])}. If this part has no news at all (only an intro, outro or advertisement), return an empty "items" list.`
    : 'Watch the WHOLE video from start to end.'
  return `You are an expert faculty member who prepares current affairs notes for Indian banking and government exams (SBI PO/Clerk, IBPS, RRB, RBI Grade B, SSC).

The attached YouTube video is a daily current affairs class${date ? ` for ${date}` : ''}. The teacher may speak Hindi, English or a mix of both (Hinglish), and may show slides.

${part}

Extract EVERY distinct current-affairs news item that is taught. A daily class usually covers 15-30 news items, so a 10-minute part typically has 2-6: do not skip any, do not merge unrelated news, and do not invent anything that is not in the video. Ignore greetings, promotions, course advertisements and channel requests.

Write everything in clear, simple ENGLISH (translate Hindi). Keep names, places, numbers, dates, ranks and amounts exactly as taught.

For each news item give:
- "category": exactly one of: ${CATEGORIES.map((c) => `"${c}"`).join(', ')}
- "headline": one short line (max 15 words) naming the news
- "summary": 2-4 sentences explaining what happened and why it matters for the exam
- "facts": 3-8 short exam-ready facts taught with it (who, what, where, when, numbers, static GK the teacher linked, e.g. "Headquarters of X: Y", "Current CEO: Z")
- "keywords": 2-5 key terms (names, places, schemes)
- "startSec": the second of the FULL video where the teacher STARTS this news item (integer, best estimate)
- "questions": 2-3 exam-style multiple-choice questions on this item. Each: "q" (the question), "options" (exactly 4 distinct, plausible options), "answer" (the 0-based index of the correct option), "explain" (one sentence on why it is correct). Questions must be answerable from what was taught; vary them (who / what / where / which number) rather than asking the same fact twice.

Also give "title": a short title for the whole class (e.g. "Daily Current Affairs – 21 December 2026"), and "videoDate": the date the news is FOR, as YYYY-MM-DD, if the video states it, otherwise "".`
}

// The shape every answer must follow (Gemini's structured output), so it cannot drift into prose or a different layout.
const RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    title: { type: 'STRING' },
    videoDate: { type: 'STRING' },
    items: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          category: { type: 'STRING', enum: CATEGORIES },
          headline: { type: 'STRING' },
          summary: { type: 'STRING' },
          facts: { type: 'ARRAY', items: { type: 'STRING' } },
          keywords: { type: 'ARRAY', items: { type: 'STRING' } },
          startSec: { type: 'INTEGER' },
          questions: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                q: { type: 'STRING' },
                options: { type: 'ARRAY', items: { type: 'STRING' } },
                answer: { type: 'INTEGER' },
                explain: { type: 'STRING' },
              },
              required: ['q', 'options', 'answer', 'explain'],
              propertyOrdering: ['q', 'options', 'answer', 'explain'],
            },
          },
        },
        required: ['category', 'headline', 'summary', 'facts', 'keywords', 'startSec', 'questions'],
        propertyOrdering: ['category', 'headline', 'summary', 'facts', 'keywords', 'startSec', 'questions'],
      },
    },
  },
  required: ['title', 'videoDate', 'items'],
  propertyOrdering: ['title', 'videoDate', 'items'],
}

/**
 * Parses the model's JSON. When the answer was cut off part-way through the list (it ran out of room, or the connection
 * dropped), keeps the topics it did finish: cuts back to the end of the last complete topic and closes the list there.
 */
export function parseAnswer(text) {
  try {
    return JSON.parse(text)
  } catch {
    /* try to salvage below */
  }
  const at = text.indexOf('"items"')
  if (at < 0) return null
  const open = text.indexOf('[', at)
  if (open < 0) return null
  // ends of the topics in the list: a "}" that brings the nesting back to the list itself
  const ends = []
  let depth = 0
  let inString = false
  for (let i = open; i < text.length; i++) {
    const ch = text[i]
    if (inString) {
      if (ch === '\\') i++
      else if (ch === '"') inString = false
      continue
    }
    if (ch === '"') inString = true
    else if (ch === '{' || ch === '[') depth++
    else if (ch === '}' || ch === ']') {
      depth--
      if (ch === '}' && depth === 1) ends.push(i)
      if (depth === 0) break
    }
  }
  for (let k = ends.length - 1; k >= 0; k--) {
    try {
      return JSON.parse(`${text.slice(0, ends[k] + 1)}]}`)
    } catch {
      /* an earlier cut, then */
    }
  }
  return null
}

const str = (v, max) =>
  String(v ?? '')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001f\u007f]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max)

const strList = (v, maxItems, maxLen) => (Array.isArray(v) ? v.map((s) => str(s, maxLen)).filter(Boolean).slice(0, maxItems) : [])

const slug = (s) =>
  String(s)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40)

/** Turns the model's JSON into a clean day, or null when nothing usable came back. */
export function normalizeDay(raw, { date, videoId, url }) {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.items)) return null
  const items = []
  const used = new Set()
  for (const it of raw.items) {
    if (!it || typeof it !== 'object') continue
    const headline = str(it.headline, 160)
    const summary = str(it.summary, 900)
    if (!headline || !summary) continue
    const category = CATEGORIES.includes(it.category) ? it.category : CATEGORIES.find((c) => c.toLowerCase() === str(it.category, 60).toLowerCase()) ?? 'Miscellaneous'
    const questions = []
    for (const q of Array.isArray(it.questions) ? it.questions : []) {
      const text = str(q?.q, 300)
      const options = strList(q?.options, 4, 160)
      const answer = Number(q?.answer)
      if (!text || options.length !== 4 || new Set(options.map((o) => o.toLowerCase())).size !== 4) continue
      if (!Number.isInteger(answer) || answer < 0 || answer > 3) continue
      questions.push({ q: text, options, answer, explain: str(q?.explain, 400) })
    }
    let id = slug(headline) || `item-${items.length + 1}`
    for (let n = 2; used.has(id); n++) id = `${slug(headline)}-${n}`
    used.add(id)
    const startSec = Math.max(0, Math.floor(Number(it.startSec) || 0))
    items.push({ id, category, headline, summary, facts: strList(it.facts, 10, 240), keywords: strList(it.keywords, 6, 60), startSec, questions })
  }
  if (!items.length) return null
  items.sort((a, b) => a.startSec - b.startSec)
  const videoDate = /^\d{4}-\d{2}-\d{2}$/.test(String(raw.videoDate)) ? raw.videoDate : ''
  return {
    date: date || videoDate,
    title: str(raw.title, 160) || `Current Affairs – ${date || videoDate}`,
    videoId,
    url: `https://www.youtube.com/watch?v=${videoId}`,
    sourceUrl: str(url, 300),
    addedAt: new Date().toISOString(),
    items,
  }
}

/** The video's length in seconds from its YouTube page, or null when it cannot be read (then the video is read in one go). */
export async function videoLength(videoId, signal) {
  const controller = new AbortController()
  signal?.addEventListener('abort', () => controller.abort(), { once: true })
  const timer = setTimeout(() => controller.abort(), 8000)
  try {
    const res = await fetch(`https://www.youtube.com/watch?v=${videoId}`, { headers: { 'Accept-Language': 'en' }, signal: controller.signal })
    if (!res.ok) return null
    const html = await res.text()
    const sec = Number(html.match(/"lengthSeconds":"(\d+)"/)?.[1] ?? NaN)
    if (Number.isFinite(sec) && sec > 0) return sec
    const ms = Number(html.match(/"approxDurationMs":"(\d+)"/)?.[1] ?? NaN)
    return Number.isFinite(ms) && ms > 0 ? Math.round(ms / 1000) : null
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

/** [start, end] seconds of each part; the last part takes in a short tail rather than reading it alone. */
export function segmentsOf(length) {
  const parts = []
  for (let s = 0; s < length; s += SEGMENT_SEC) parts.push([s, Math.min(length, s + SEGMENT_SEC)])
  if (parts.length > 1 && parts.at(-1)[1] - parts.at(-1)[0] < MIN_TAIL_SEC) parts.at(-2)[1] = parts.pop()[1]
  return parts
}

async function callModel(model, apiKey, videoId, date, { segment, timeoutMs, signal }) {
  const controller = new AbortController()
  signal?.addEventListener('abort', () => controller.abort(), { once: true })
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  const video = { fileData: { fileUri: `https://www.youtube.com/watch?v=${videoId}`, mimeType: 'video/*' } }
  if (segment) video.videoMetadata = { startOffset: `${segment[0]}s`, endOffset: `${segment[1]}s` }
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({
        contents: [{ parts: [video, { text: buildPrompt(date, segment) }] }],
        // low resolution: ~100 tokens a second instead of ~300, so an hour-long class fits; the slides stay readable enough
        generationConfig: {
          responseMimeType: 'application/json',
          responseSchema: RESPONSE_SCHEMA,
          temperature: 0.3,
          maxOutputTokens: 65536,
          mediaResolution: 'MEDIA_RESOLUTION_LOW',
        },
      }),
      signal: controller.signal,
    })
    if (!res.ok) {
      const detail = await res.text().catch(() => '')
      console.error(`[currentAffairs] ${model}${segment ? ` ${segment.join('-')}s` : ''} responded ${res.status}: ${detail.slice(0, 400)}`)
      const error =
        res.status === 429
          ? 'The AI quota is used up for now. Try again in a little while.'
          : res.status === 400 && /video|youtube|file/i.test(detail)
            ? 'The AI could not open that video. It must be public (not private, members-only or age-restricted).'
            : `The AI request failed (${res.status}).`
      return { ok: false, status: res.status === 429 ? 429 : 502, error }
    }
    const data = await res.json().catch(() => null)
    const candidate = data?.candidates?.[0]
    const text = (candidate?.content?.parts ?? []).map((p) => p.text ?? '').join('')
    if (!text) return { ok: false, status: 502, error: 'The AI returned nothing for this video.' }
    const raw = parseAnswer(text)
    if (!raw) {
      console.error(`[currentAffairs] ${model}${segment ? ` ${segment.join('-')}s` : ''}: unreadable answer (finish ${candidate?.finishReason}, ${text.length} chars)`)
      return { ok: false, status: 502, error: 'The AI answer was cut off or malformed. Try again.' }
    }
    return { ok: true, raw }
  } catch (err) {
    return { ok: false, status: 504, error: err?.name === 'AbortError' ? 'Reading the video took too long.' : 'Could not reach the AI service.' }
  } finally {
    clearTimeout(timer)
  }
}

/**
 * Tries each model in turn on one part (or the whole video); the first usable answer wins. A model that answers 429 (quota
 * used up) goes into `exhausted`, so the other parts don't ask it again.
 */
async function readPart(chain, apiKey, videoId, date, { segment, deadline, timeoutMs, signal, exhausted }) {
  let last = { ok: false, status: 502, error: 'No AI model could read this video.' }
  for (const model of chain) {
    if (exhausted.has(model)) {
      last = { ok: false, status: 429, error: 'The AI quota is used up for now. Try again in a little while.' }
      continue
    }
    const left = deadline - Date.now()
    if (left < 20_000) break
    let out = await callModel(model, apiKey, videoId, date, { segment, timeoutMs: Math.min(timeoutMs, left), signal })
    // 502/503/504 from Gemini mean "overloaded right now", not "can't do it": one more try after a short pause usually works
    if (!out.ok && out.status === 502 && /\((500|502|503|504)\)/.test(out.error) && deadline - Date.now() > 40_000) {
      await new Promise((r) => setTimeout(r, 3000))
      out = await callModel(model, apiKey, videoId, date, { segment, timeoutMs: Math.min(timeoutMs, deadline - Date.now()), signal })
    }
    if (out.ok) return { ...out, model }
    if (out.status === 429) exhausted.add(model)
    last = out
    if (out.status === 400 && /could not open/.test(out.error)) break // the video itself is the problem
  }
  return last
}

/** Runs `tasks` (functions returning promises) with at most `limit` running at once; results in the same order. */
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

const STOP = new Set(['the', 'a', 'an', 'of', 'in', 'on', 'for', 'to', 'and', 'by', 'with', 'at', 'from', 'as', 'its', 'is', 'india', 'indian', 'new', '2026', '2027'])
/** Crude stem so "short-sell" and "short-selling", "bank" and "banks" count as the same word. */
const stem = (w) => (w.length > 4 ? w.replace(/(ing|ed|es|s)$/, '') : w)
const words = (...parts) => new Set(parts.join(' ').toLowerCase().match(/[a-z0-9]+/g)?.filter((w) => w.length > 1 && !STOP.has(w)).map(stem) ?? [])
/** Share of the smaller word set found in the other. */
function overlap(wa, wb) {
  let common = 0
  for (const w of wa) if (wb.has(w)) common++
  return common / Math.max(1, Math.min(wa.size, wb.size))
}
const termsOf = (it) => words(it.headline, ...(Array.isArray(it.keywords) ? it.keywords : []))

/** Folds `extra` (the same news, as read from the next part) into `keep`: facts it adds, and questions up to three. */
function absorb(keep, extra) {
  const facts = Array.isArray(keep.facts) ? [...keep.facts] : []
  for (const f of Array.isArray(extra.facts) ? extra.facts : []) if (!facts.some((g) => overlap(words(g), words(f)) >= 0.8)) facts.push(f)
  const questions = Array.isArray(keep.questions) ? [...keep.questions] : []
  for (const q of Array.isArray(extra.questions) ? extra.questions : []) if (questions.length < 3 && !questions.some((p) => overlap(words(p.q), words(q?.q)) >= 0.8)) questions.push(q)
  Object.assign(keep, { facts, questions })
}

/**
 * Reads the video and returns { ok: true, day, model } or { ok: false, status, error }. A long video is read in parts, a
 * few at a time; a part that fails is skipped (the day is still kept, with a warning) unless every part fails.
 */
export async function extractCurrentAffairs({ url, date, apiKey, models, timeoutMs = 240_000, deadlineMs = 285_000, signal }) {
  const videoId = youtubeId(url)
  if (!videoId) return { ok: false, status: 400, error: 'That is not a YouTube video link.' }
  if (!apiKey) return { ok: false, status: 503, error: 'Video reading is not set up on this server (GEMINI_API_KEY is missing).' }
  const chain = [...new Set(models?.length ? models : process.env.GEMINI_MODEL ? [process.env.GEMINI_MODEL, ...DEFAULT_MODELS] : DEFAULT_MODELS)]
  const deadline = Date.now() + deadlineMs

  const length = await videoLength(videoId, signal)
  const parts = length && length > SEGMENT_SEC + MIN_TAIL_SEC ? segmentsOf(length) : [null]
  const exhausted = new Set()
  const outs = await pool(
    parts.map((segment) => () => readPart(chain, apiKey, videoId, date, { segment, deadline, timeoutMs, signal, exhausted })),
    CONCURRENCY,
  )

  const good = outs.filter((o) => o.ok)
  if (!good.length) return outs.find((o) => o.status === 400) ?? outs.find((o) => o.status === 429) ?? outs[0]

  const first = good[0].raw
  const items = []
  for (const [i, o] of outs.entries()) {
    if (!o.ok) continue
    const segment = parts[i]
    const earlier = items.length // topics kept from the parts before this one
    for (const it of Array.isArray(o.raw.items) ? o.raw.items : []) {
      if (!it || typeof it !== 'object') continue
      // the model sometimes counts seconds from the start of its part rather than of the video
      let at = Math.max(0, Math.floor(Number(it.startSec) || 0))
      if (segment && at < segment[0] - 60) at += segment[0]
      if (segment) at = Math.min(Math.max(at, segment[0]), segment[1])
      const item = { ...it, startSec: at }
      const terms = termsOf(item)
      // the same news twice: near-identical wording anywhere, or (at the start of a part) the same subject as one of the
      // last topics kept so far, which the teacher was still finishing (the part before may have found nothing new, so
      // these can come from an earlier part); an item placed right on the boundary is almost always such a continuation,
      // so a smaller shared subject is enough there
      const nearBoundary = segment && at <= segment[0] + 120
      const twin =
        items.find((x) => overlap(words(x.headline), words(item.headline)) >= 0.7) ??
        (nearBoundary ? items.slice(Math.max(0, earlier - 2), earlier).find((x) => overlap(termsOf(x), terms) >= (at <= segment[0] + 5 ? 0.2 : 0.4)) : undefined)
      if (twin) absorb(twin, item)
      else items.push(item)
    }
  }
  const day = normalizeDay({ title: good.map((o) => o.raw.title).find(Boolean) ?? first.title, videoDate: good.map((o) => o.raw.videoDate).find((d) => /^\d{4}-/.test(String(d))) ?? '', items }, { date, videoId, url })
  if (!day) return { ok: false, status: 502, error: 'No current affairs were found in this video.' }
  const missed = outs.length - good.length
  if (missed) day.warning = `${missed} of ${outs.length} parts of the video could not be read (${outs.find((o) => !o.ok)?.error ?? 'AI error'}), so some topics may be missing.`
  return { ok: true, day, model: [...new Set(good.map((o) => o.model))].join(', '), parts: outs.length }
}
