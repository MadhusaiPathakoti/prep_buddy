// Putting arithmetic practice questions into the shared Quant bank (the Arithmetic chapters' "Add to bank" and "Add to favourites").
//
// A browser does NOT send question text to store. It names a practice set, (chapter, level, count, seed), and which questions of it
// it wants; this file re-creates that set with the same deterministic generators (api/_lib/arithGen.generated.js, built from
// src/lib/arithmetic) and stores the server's own copy. So nothing a browser makes up can reach the bank, and the answer and
// shortcut are the generators' verified ones ('proven', like the launch questions). The question text the browser saw is sent only
// to notice a stale page (a newer deploy changed the generators): a mismatch is reported as 'outdated' and nothing is stored.
//   1. clean the input   2. re-create the set   3. for each wanted question: duplicate check (exact text, any option order; then
//   same numbers and mostly the same words), save to Firestore, add to the list

import { AuthError, authenticate } from './firebaseAuth.js'
import { firestoreConfigured, createDoc } from './firestoreAdmin.js'
import { rateLimit } from './guard.js'
import { CHAPTER_IDS, LEVELS, MAX_QUESTIONS, generatePractice } from './arithGen.generated.js'
import { MAX_USER_QUESTIONS, indexEntryFor, loadUserLookup, putIndexEntry } from './qbIndex.js'
import { questionKey } from './qbankKey.js'
import { loadSeed } from './qbSeed.js'
import { signatureOf } from './qbSimilar.js'
import { BadInput } from './qbValidate.js'
import { redisConfigured } from './redis.js'

const GENERATED_EXAM_NAME = 'Practice (generated)'
const STEM_MAX = 700

/** The request body as a clean {chapter, level, count, seed, picks:[{index, stem}]}, or BadInput. */
export function cleanPracticeInput(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new BadInput('Invalid request.')
  const { chapter, level, count, seed, picks } = body
  if (typeof chapter !== 'string' || !CHAPTER_IDS.includes(chapter)) throw new BadInput('Unknown chapter.')
  if (typeof level !== 'string' || !LEVELS.includes(level)) throw new BadInput('Unknown level.')
  if (!Number.isInteger(count) || count < 1 || count > MAX_QUESTIONS) throw new BadInput('Invalid number of questions.')
  if (!Number.isInteger(seed) || seed < 0 || seed > 4294967295) throw new BadInput('Invalid practice set.')
  if (!Array.isArray(picks) || picks.length < 1 || picks.length > MAX_QUESTIONS) throw new BadInput('Choose at least one question.')
  const seen = new Set()
  const clean = picks.map((p) => {
    if (!p || typeof p !== 'object' || !Number.isInteger(p.index) || p.index < 0 || p.index >= count) throw new BadInput('Invalid question number.')
    if (typeof p.stem !== 'string' || p.stem.length > STEM_MAX) throw new BadInput('Invalid question.')
    if (seen.has(p.index)) throw new BadInput('A question was chosen twice.')
    seen.add(p.index)
    return { index: p.index, stem: p.stem }
  })
  return { chapter, level, count, seed, picks: clean }
}

/**
 * The whole flow with its collaborators passed in, so it can be tested with fakes.
 * deps: { seed, loadUsers(), createQuestion(question), putIndex(entry), now() }
 * Returns { status, body }: 200 with one result per chosen question, or 503 when the bank is full.
 */
export async function addPractice(input, user, deps) {
  const set = generatePractice(input.chapter, input.level, input.count, input.seed)
  const users = await deps.loadUsers()
  const results = []
  let added = 0
  for (const pick of input.picks) {
    const q = set[pick.index]
    if (!q || q.stem !== pick.stem) {
      results.push({ index: pick.index, status: 'outdated' })
      continue
    }
    const id = questionKey(q.stem, q.options)
    if (deps.seed.has(id) || users.has(id)) {
      results.push({ index: pick.index, status: 'duplicate', id })
      continue
    }
    const sig = signatureOf(q.stem)
    const similarId = deps.seed.similar.find(sig) ?? users.similar.find(sig)
    if (similarId) {
      results.push({ index: pick.index, status: 'similar', id: similarId })
      continue
    }
    if (users.size + added >= MAX_USER_QUESTIONS) {
      results.push({ index: pick.index, status: 'full' })
      continue
    }
    const question = {
      id,
      stem: q.stem,
      options: q.options,
      answer: q.answer,
      solution: q.working,
      shortcut: q.shortcut.join('\n').slice(0, 900),
      topic: q.topic,
      difficulty: q.level,
      examName: GENERATED_EXAM_NAME,
      examType: q.level === 'hard' ? 'PO' : 'Clerk',
      year: null,
      source: 'user',
      // re-created by the verified generators on the server, so the key is as trustworthy as a launch question's
      trust: 'proven',
      createdAt: new Date(deps.now()).toISOString(),
      addedBy: user.uid,
    }
    if ((await deps.createQuestion(question)) === 'exists') {
      results.push({ index: pick.index, status: 'duplicate', id })
      continue
    }
    added++
    users.similar.add(id, sig)
    const entry = indexEntryFor(question, sig)
    let listed = true
    try {
      await deps.putIndex(entry)
    } catch (err) {
      // The question is saved; it just is not in the list yet. It can be restored from Firestore.
      listed = false
      console.error('[qb] saved a practice question but could not list it:', err?.message)
    }
    const { n: _n, w: _w, ...publicEntry } = entry
    const { addedBy: _addedBy, ...publicQuestion } = question
    results.push({ index: pick.index, status: 'added', id, entry: publicEntry, question: publicQuestion, listed })
  }
  return { status: 200, body: { results } }
}

export default async function handleAddPractice(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' })
    return
  }
  let user
  try {
    user = await authenticate(req)
  } catch (err) {
    if (err instanceof AuthError) res.status(401).json({ code: 'sign-in', message: 'Please sign in to add questions to the bank.' })
    else res.status(503).json({ message: 'Sign-in could not be checked right now.' })
    return
  }
  if (!user.emailVerified) {
    res.status(403).json({ code: 'verify-email', message: 'Verify your email address before adding questions. Open your account (top right) to resend the link.' })
    return
  }
  const seed = loadSeed()
  if (!redisConfigured() || !firestoreConfigured() || seed.size === 0) {
    res.status(503).json({ code: 'unavailable', message: 'Adding questions is not set up on this server yet.' })
    return
  }
  // no AI quota is spent, but one call can add up to 30 questions, so the number of calls is kept modest
  if (!(await rateLimit(req, res, { name: `qbaddpractice-${user.uid}`, limit: 15, windowMs: 3_600_000 }))) return

  let input
  try {
    input = cleanPracticeInput(req.body)
  } catch (err) {
    if (err instanceof BadInput) {
      res.status(400).json({ code: 'invalid', message: err.message })
      return
    }
    throw err
  }

  try {
    const result = await addPractice(input, user, {
      seed,
      loadUsers: loadUserLookup,
      createQuestion: (question) => createDoc('quantQuestions', question.id, question),
      putIndex: putIndexEntry,
      now: Date.now,
    })
    res.status(result.status).json(result.body)
  } catch (err) {
    console.error('[qb] add practice failed:', err?.message)
    res.status(502).json({ code: 'error', message: 'Something went wrong while adding the questions. Please try again.' })
  }
}
