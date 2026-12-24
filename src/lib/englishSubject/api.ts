import type { Pair, Question } from '../../data/englishSubject/types'

const ENDPOINT = '/api/qb?action=english-learn'

async function ask<T>(body: object, timeoutMs: number): Promise<T> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: controller.signal })
    const data = (await res.json().catch(() => null)) as (T & { error?: string }) | null
    if (!res.ok || !data) throw new Error(data?.error ?? 'Could not get new material right now. Please try again.')
    return data
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw new Error('The AI took too long. Please try again.')
    if (err instanceof TypeError) throw new Error('You seem to be offline. Please check your connection.')
    throw err
  } finally {
    clearTimeout(timer)
  }
}

/** New exam-style questions, each already solved by a second AI model that agreed with the answer. */
export async function fetchPractice(topicId: string): Promise<Question[]> {
  const { questions } = await ask<{ questions: Question[] }>({ op: 'practice', topic: topicId }, 95_000)
  const stamp = Date.now().toString(36)
  return questions.map((q, i) => ({ ...q, id: `ai-${topicId}-${stamp}-${i}` }))
}

export async function fetchExamples(topicId: string, ruleId: string): Promise<Pair[]> {
  return (await ask<{ pairs: Pair[] }>({ op: 'examples', topic: topicId, rule: ruleId }, 55_000)).pairs
}
