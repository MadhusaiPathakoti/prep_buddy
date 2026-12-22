// Current affairs from a YouTube video (the leading underscore keeps this file from becoming a route).
//
// Gemini reads a public YouTube video directly (its audio and its on-screen slides), in Hindi, English or a mix of both, so
// no transcript download is needed. It is asked for every current-affairs topic the teacher covers, sorted into exam
// categories, each with key facts, the moment in the video where it starts, and a few exam-style MCQs. Everything it returns
// is checked and cleaned here before anyone sees it: a topic without a headline, or an MCQ whose answer is not one of its
// options, is dropped.
//
// Used by api/_lib/currentAffairs.js via /api/qb?action=current-affairs (the "Add a video" box in the app) and scripts/current-affairs/add.ts (adds a day to the
// bundled data).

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

function buildPrompt(date) {
  return `You are an expert faculty member who prepares current affairs notes for Indian banking and government exams (SBI PO/Clerk, IBPS, RRB, RBI Grade B, SSC).

The attached YouTube video is a daily current affairs class${date ? ` for ${date}` : ''}. The teacher may speak Hindi, English or a mix of both (Hinglish), and may show slides.

Watch the WHOLE video from start to end and extract EVERY distinct current-affairs news item that is taught. Do not skip any, do not merge unrelated news, and do not invent anything that is not in the video. Ignore greetings, promotions, course advertisements and channel requests.

Write everything in clear, simple ENGLISH (translate Hindi). Keep names, places, numbers, dates, ranks and amounts exactly as taught.

For each news item give:
- "category": exactly one of: ${CATEGORIES.map((c) => `"${c}"`).join(', ')}
- "headline": one short line (max 15 words) naming the news
- "summary": 2-4 sentences explaining what happened and why it matters for the exam
- "facts": 3-8 short exam-ready facts taught with it (who, what, where, when, numbers, static GK the teacher linked, e.g. "Headquarters of X: Y", "Current CEO: Z")
- "keywords": 2-5 key terms (names, places, schemes)
- "startSec": the second in the video where the teacher STARTS this news item (integer, best estimate)
- "questions": 2-3 exam-style multiple-choice questions on this item. Each: "q" (the question), "options" (exactly 4 distinct, plausible options), "answer" (the 0-based index of the correct option), "explain" (one sentence on why it is correct). Questions must be answerable from what was taught; vary them (who / what / where / which number) rather than asking the same fact twice.

Also give "title": a short title for the whole class (e.g. "Daily Current Affairs – 21 December 2026"), and "videoDate": the date the news is FOR, as YYYY-MM-DD, if the video states it, otherwise "".

Return one JSON object only:
{"title": "...", "videoDate": "...", "items": [{"category": "...", "headline": "...", "summary": "...", "facts": ["..."], "keywords": ["..."], "startSec": 0, "questions": [{"q": "...", "options": ["...", "...", "...", "..."], "answer": 0, "explain": "..."}]}]}`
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

async function callModel(model, apiKey, videoId, date, { timeoutMs, signal }) {
  const controller = new AbortController()
  signal?.addEventListener('abort', () => controller.abort(), { once: true })
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({
        contents: [{ parts: [{ fileData: { fileUri: `https://www.youtube.com/watch?v=${videoId}`, mimeType: 'video/*' } }, { text: buildPrompt(date) }] }],
        // low resolution: ~100 tokens a second instead of ~300, so an hour-long class fits; the slides stay readable enough
        generationConfig: { responseMimeType: 'application/json', temperature: 0.3, maxOutputTokens: 65536, mediaResolution: 'MEDIA_RESOLUTION_LOW' },
      }),
      signal: controller.signal,
    })
    if (!res.ok) {
      const detail = await res.text().catch(() => '')
      console.error(`[currentAffairs] ${model} responded ${res.status}: ${detail.slice(0, 400)}`)
      const error =
        res.status === 429
          ? 'The AI quota is used up for now. Try again in a little while.'
          : res.status === 400 && /video|youtube|file/i.test(detail)
            ? 'The AI could not open that video. It must be public (not private, members-only or age-restricted).'
            : `The AI request failed (${res.status}).`
      return { ok: false, status: res.status === 429 ? 429 : 502, error }
    }
    const data = await res.json().catch(() => null)
    const text = (data?.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? '').join('')
    if (!text) return { ok: false, status: 502, error: 'The AI returned nothing for this video.' }
    try {
      return { ok: true, raw: JSON.parse(text) }
    } catch {
      return { ok: false, status: 502, error: 'The AI answer was cut off or malformed. Try again.' }
    }
  } catch (err) {
    return { ok: false, status: 504, error: err?.name === 'AbortError' ? 'Reading the video took too long.' : 'Could not reach the AI service.' }
  } finally {
    clearTimeout(timer)
  }
}

/**
 * Reads the video and returns { ok: true, day } or { ok: false, status, error }. Tries each model in turn (one at a time:
 * a video costs a lot of tokens, so they are never raced).
 */
export async function extractCurrentAffairs({ url, date, apiKey, models, timeoutMs = 240_000, deadlineMs = 285_000, signal }) {
  const videoId = youtubeId(url)
  if (!videoId) return { ok: false, status: 400, error: 'That is not a YouTube video link.' }
  if (!apiKey) return { ok: false, status: 503, error: 'Video reading is not set up on this server (GEMINI_API_KEY is missing).' }
  const chain = models?.length ? models : process.env.GEMINI_MODEL ? [process.env.GEMINI_MODEL, ...DEFAULT_MODELS] : DEFAULT_MODELS
  const started = Date.now()
  let last = { ok: false, status: 502, error: 'No AI model could read this video.' }
  for (const model of [...new Set(chain)]) {
    const left = deadlineMs - (Date.now() - started)
    if (left < 20_000) break
    const out = await callModel(model, apiKey, videoId, date, { timeoutMs: Math.min(timeoutMs, left), signal })
    if (out.ok) {
      const day = normalizeDay(out.raw, { date, videoId, url })
      if (day) return { ok: true, day, model }
      last = { ok: false, status: 502, error: 'No current affairs were found in this video.' }
      continue
    }
    last = out
    if (out.status === 400 && /could not open/.test(out.error)) break // the video itself is the problem
  }
  return last
}
