// Vercel serverless function: GET /api/clozeTest?genre=&difficulty= -> { passage: {...} } for the Cloze Test
// game. Each passage is written by one AI model and checked by others in api/_lib/clozeTest.js. The time limit comes from the
// `functions` entry for this file in vercel.json.

import { rateLimit } from './_lib/guard.js'
import { GENRES, makePassage } from './_lib/clozeTest.js'

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' })
    return
  }
  if (!(await rateLimit(req, res, { name: 'clozeTest', limit: 20 }))) return

  const genre = typeof req.query.genre === 'string' ? req.query.genre : ''
  if (!GENRES.includes(genre)) {
    res.status(400).json({ error: `"genre" must be one of: ${GENRES.join(', ')}` })
    return
  }
  const difficulty = req.query.difficulty === 'hard' ? 'hard' : 'medium'

  const passage = await makePassage(genre, difficulty)
  res.setHeader('Cache-Control', 'no-store')
  if (!passage) {
    res.status(503).json({ error: 'The AI is busy right now. Please try again in a minute.' })
    return
  }
  res.status(200).json({ passage })
}
