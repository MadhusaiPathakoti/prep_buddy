// Vercel serverless function (Node runtime). Generates "Single Filler" (?type=single, default) and "Double Filler" (?type=double) practice questions —
// a sentence with one blank and 3 candidate words, where the test-taker must judge which
// subset of the 3 genuinely fits. The fixed-template answer-option logic lives client-side in
// src/lib/fillers.ts. Reuses the same GEMINI_API_KEY as api/lookup.js and api/phraseRearrangement.js.

import { rateLimit } from './_lib/guard.js'

const GENRE_INSTRUCTIONS = {
  editorial:
    'a formal editorial/opinion-style sentence on education, personal growth, technology, the environment, or public policy (avoid politically divisive or controversial claims)',
  news: 'a news or current-affairs style sentence about a government scheme, policy update, institution, or public announcement (illustrative and plausible, not claimed as a real-time-verified fact)',
  generalKnowledge: 'a general-knowledge sentence (geography, history, economics, records, firsts, or culture)',
  scienceNature: 'a science or nature sentence (physics, biology, chemistry, geology, astronomy, or the human body)',
  biography: 'a biographical sentence about a well-known historical or contemporary figure and one of their achievements',
  fiction: 'a short narrative or descriptive sentence, as if drawn from a short story or novel (no need to name a book or author)',
  poetry: 'a single vivid, lightly figurative descriptive sentence in a poetic, literary register, but still one complete grammatical sentence',
}

const GENRES = Object.keys(GENRE_INSTRUCTIONS)

function buildPrompt(genre, difficulty, count, type) {
  const lengthHint =
    difficulty === 'hard'
      ? '20 to 32 words, using sophisticated vocabulary and testing fine distinctions between near-synonyms or commonly confused words/collocations'
      : '12 to 22 words, using everyday-to-moderate vocabulary for a competitive-exam aspirant at intermediate level'

  if (type === 'double') {
    return `You write English "Double Filler" practice questions for Indian competitive bank/government exams (like SBI PO/IBPS): a sentence has exactly two blanks, and three candidate PAIRS of words/phrases are given — each pair supplies one word for the first blank and one for the second. The test-taker must judge which of the three pairs actually fit the two blanks together, both grammatically and contextually (zero, one, two, or all three pairs can be correct).

Generate exactly ${count} DIFFERENT standalone questions. Each sentence must be ${GENRE_INSTRUCTIONS[genre]}.
Each sentence must be ${lengthHint}, grammatically complete apart from the blanks, and in formal written English. Avoid graphic violence, sexual content, or other distressing subject matter.

For each question:
- Write the sentence with each blank marked as exactly five underscores "_____", appearing exactly twice, in order (first blank, then second blank).
- Give exactly 3 candidate pairs. Each pair is an array of exactly 2 words/short phrases: [word for blank 1, word for blank 2].
- Judge which of the 3 pairs are genuinely correct (both words grammatically AND contextually/idiomatically correct, and consistent with each other, in that exact sentence) — this can be 0, 1, 2, or all 3. Vary this across the ${count} questions, weighted mostly toward exactly 1 or exactly 2 correct, with a couple where all 3 work.
- In most questions, at least one pair should be a close, plausible-looking distractor (e.g. one word fits but the other does not, or the words are individually fine but mismatch each other) that does NOT actually fit.

Respond with ONLY a JSON object (no markdown fences, no extra commentary) in exactly this shape:
{"questions": [{"topic": "a 2-4 word topic label", "sentence": "The _____ sentence has a second _____ blank.", "options": [["word1","word2"],["word1","word2"],["word1","word2"]], "correctIndices": [0]}]}
"correctIndices" holds the 0-based indices (into "options") of every pair that is genuinely correct — an empty array if none of the three fit.
The "questions" array must have exactly ${count} items, each "options" array must have exactly 3 distinct pairs, and no two questions should reuse the same sentence or topic.`
  }

  return `You write English "Single Filler" practice questions for Indian competitive bank/government exams (like SBI PO/IBPS): a sentence has exactly one blank, and three candidate words/phrases are given — the test-taker must judge which of the three actually fit the blank, both grammatically and contextually (zero, one, two, or all three can be correct).

Generate exactly ${count} DIFFERENT standalone questions. Each sentence must be ${GENRE_INSTRUCTIONS[genre]}.
Each sentence must be ${lengthHint}, grammatically complete apart from the blank, and in formal written English. Avoid graphic violence, sexual content, or other distressing subject matter.

For each question:
- Write the sentence with the blank marked as exactly five underscores "_____", appearing exactly once.
- Give exactly 3 candidate words or short phrases that could plausibly go in the blank.
- Judge which of the 3 are genuinely correct (grammatically AND contextually/idiomatically correct in that exact sentence) — this can be 0, 1, 2, or all 3. Vary this across the ${count} questions, weighted mostly toward exactly 1 or exactly 2 correct, with a couple where all 3 work.
- In most questions, at least one candidate should be a close, plausible-looking distractor (a near-synonym, a similar-sounding word, or a word with the wrong connotation/collocation) that does NOT actually fit, so the puzzle is genuinely challenging rather than obvious.

Respond with ONLY a JSON object (no markdown fences, no extra commentary) in exactly this shape:
{"questions": [{"topic": "a 2-4 word topic label", "sentence": "The sentence with _____ in it.", "options": ["word1", "word2", "word3"], "correctIndices": [0]}]}
"correctIndices" holds the 0-based indices (into "options") of every candidate that is genuinely correct — an empty array if none of the three fit.
The "questions" array must have exactly ${count} items, each "options" array must have exactly 3 distinct non-empty strings, and no two questions should reuse the same sentence or topic.`
}

// Without an explicit override, race both models at once (see api/lookup.js for why) rather
// than falling back sequentially after a failure/timeout.
const MODEL_CANDIDATES = process.env.GEMINI_MODEL ? [process.env.GEMINI_MODEL] : ['gemini-3.5-flash', 'gemini-3.5-flash-lite']

// Mirrors api/phraseRearrangement.js's reasoning: each request must land well inside Vercel's
// default serverless function limit, and the client (src/lib/fillersApi.ts) compensates for a
// large question count with several small, concurrency-capped batches rather than one slow call.
const GEMINI_TIMEOUT_MS = 7000

/** Calls one Gemini model. Returns {ok:true, questions} on a usable batch, or {ok:false, ...} otherwise. */
async function callGeminiModel(model, apiKey, prompt, count, type, parentSignal) {
  const controller = new AbortController()
  parentSignal?.addEventListener('abort', () => controller.abort(), { once: true })
  const timeoutId = setTimeout(() => controller.abort(), GEMINI_TIMEOUT_MS)

  let geminiRes
  try {
    geminiRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.9 },
      }),
      signal: controller.signal,
    })
  } catch (err) {
    const timedOut = err && err.name === 'AbortError'
    return { ok: false, status: 504, error: timedOut ? 'Gemini took too long to respond.' : 'Could not reach Gemini.' }
  } finally {
    clearTimeout(timeoutId)
  }

  if (!geminiRes.ok) {
    // upstream detail stays in the server log; the browser only gets a generic message
    const detail = await geminiRes.text().catch(() => '')
    console.error(`[gemini] ${model} responded ${geminiRes.status}: ${detail.slice(0, 300)}`)
    return { ok: false, status: 502, error: `Gemini request failed (${geminiRes.status}).` }
  }

  const data = await geminiRes.json()
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text
  if (!text) return { ok: false, status: 502, error: 'Gemini returned no content.' }

  let parsed
  try {
    parsed = JSON.parse(text)
  } catch {
    return { ok: false, status: 502, error: 'Gemini returned malformed JSON.' }
  }

  const double = type === 'double'
  const blanks = double ? 2 : 1
  const cleanOption = (o) => {
    if (!double) return typeof o === 'string' && o.trim().length > 0 ? o.trim().slice(0, 60) : null
    if (!Array.isArray(o) || o.length !== 2) return null
    if (!o.every((w) => typeof w === 'string' && w.trim().length > 0)) return null
    return o.map((w) => w.trim().slice(0, 40)).join(' / ')
  }

  const raw = Array.isArray(parsed.questions) ? parsed.questions : []
  const questions = raw
    .filter((q) => {
      if (!q || typeof q.topic !== 'string' || typeof q.sentence !== 'string') return false
      if ((q.sentence.match(/_+/g) || []).length !== blanks) return false
      if (!Array.isArray(q.options) || q.options.length !== 3) return false
      if (!q.options.every((o) => cleanOption(o) !== null)) return false
      if (!Array.isArray(q.correctIndices)) return false
      if (!q.correctIndices.every((i) => Number.isInteger(i) && i >= 0 && i <= 2)) return false
      return true
    })
    .slice(0, count)
    .map((q) => ({
      topic: q.topic.slice(0, 60),
      sentence: q.sentence.trim().slice(0, 500),
      options: q.options.map(cleanOption),
      correctIndices: [...new Set(q.correctIndices)].sort(),
    }))

  if (questions.length === 0) return { ok: false, status: 502, error: 'Gemini returned no usable questions.' }

  return { ok: true, questions }
}

/** Starts the first model; starts the next one only if the first has not answered within `hedgeMs` or has already failed. Resolves with the first usable answer (and cancels any request still running) — or, only once every model has failed, with the last failure. This keeps the speed of racing two models without paying for two calls every time. */
function firstSuccessful(starters, hedgeMs = 3000) {
  return new Promise((resolve) => {
    const race = new AbortController()
    let started = 0
    let failed = 0
    let done = false
    let lastFailure
    let timer
    const startNext = () => {
      if (done || started >= starters.length) return
      clearTimeout(timer)
      const run = starters[started++](race.signal)
      if (started < starters.length) timer = setTimeout(startNext, hedgeMs)
      run.then((outcome) => {
        if (done) return
        if (outcome.ok) {
          done = true
          clearTimeout(timer)
          race.abort()
          resolve(outcome)
          return
        }
        lastFailure = outcome
        failed += 1
        if (failed === starters.length) {
          done = true
          clearTimeout(timer)
          resolve(lastFailure)
        } else {
          startNext()
        }
      })
    }
    startNext()
  })
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' })
    return
  }
  if (!(await rateLimit(req, res, { name: 'fillers', limit: 20 }))) return

  const genre = typeof req.query.genre === 'string' ? req.query.genre : ''
  if (!GENRES.includes(genre)) {
    res.status(400).json({ error: `"genre" must be one of: ${GENRES.join(', ')}` })
    return
  }
  const difficulty = req.query.difficulty === 'hard' ? 'hard' : 'medium'
  const count = Math.min(Math.max(parseInt(req.query.count, 10) || 1, 1), 6)
  const type = req.query.type === 'double' ? 'double' : 'single'

  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    res.status(500).json({ error: 'This feature is not available right now.' })
    return
  }

  const prompt = buildPrompt(genre, difficulty, count, type)
  const outcome = await firstSuccessful(MODEL_CANDIDATES.map((model) => (signal) => callGeminiModel(model, apiKey, prompt, count, type, signal)))

  if (!outcome.ok) {
    const { status, error } = outcome
    res.status(status).json({ error })
    return
  }

  res.setHeader('Cache-Control', 'no-store')
  res.status(200).json({ questions: outcome.questions })
}
