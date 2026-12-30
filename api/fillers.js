// Vercel serverless function: GET /api/fillers?type=single|double&genre=&difficulty=&count= -> { questions: [...] } for the Fillers
// game. The questions are written by one AI model and checked by others in api/_lib/fillers.js. The time limit comes from the
// `functions` entry for this file in vercel.json.

import { rateLimit } from './_lib/guard.js'
import { GENRES, makeQuestions } from './_lib/fillers.js'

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

  const questions = await makeQuestions(genre, difficulty, count, type)
  res.setHeader('Cache-Control', 'no-store')
  if (!questions.length) {
    res.status(503).json({ error: 'The AI is busy right now. Please try again in a minute.' })
    return
  }
  res.status(200).json({ questions })
}
