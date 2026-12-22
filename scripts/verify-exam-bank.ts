// Verifies the Banking Awareness exam question bank: the imported data (src/data/awareness-bank/banking) and the logic
// behind the daily quiz, streak and practice game (src/lib/awareness/examBank.ts).
// Run: npx tsx scripts/verify-exam-bank.ts

import { readdirSync, readFileSync } from 'node:fs'

// minimal in-memory localStorage
const mem = new Map<string, string>()
;(globalThis as { localStorage?: unknown }).localStorage = {
  getItem: (k: string) => mem.get(k) ?? null,
  setItem: (k: string, v: string) => void mem.set(k, String(v)),
  removeItem: (k: string) => void mem.delete(k),
}

const B = await import('../src/lib/awareness/examBank')
const { collectionForKey } = await import('../src/lib/sync/collections')
type Q = import('../src/lib/awareness/examBank').ExamQuestion

let failures = 0
const check = (name: string, ok: boolean, detail = '') => {
  if (!ok) failures++
  console[ok ? 'log' : 'error'](`  ${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ` ${detail}`}`)
}
const bad = (list: Q[]) => list.slice(0, 5).map((q) => `${q.src} ${q.exam ?? q.page} ${q.q.slice(0, 60)}`).join(' | ')

console.log('== data')
const dirs = ['banking', 'past-papers'].map((d) => new URL(`../src/data/awareness-bank/${d}/`, import.meta.url))
const bank: Q[] = dirs.flatMap((dir) => readdirSync(dir).flatMap((f) => (JSON.parse(readFileSync(new URL(f, dir), 'utf8')) as Omit<Q, 'topic'>[]).map((q) => ({ ...q, topic: f.replace('.json', '') }))))
const all = (name: string, ok: (q: Q) => boolean) => {
  const wrong = bank.filter((q) => !ok(q))
  check(name, wrong.length === 0, `${wrong.length}: ${bad(wrong)}`)
}
check(`${bank.length} questions`, bank.length > 1500)
check('ids are unique', new Set(bank.map((q) => q.id)).size === bank.length)
all('ids can be synced', (q) => /^[A-Za-z0-9._:-]{1,128}$/.test(q.id))
all('every topic is known', (q) => B.EXAM_TOPICS.some((t) => t.id === q.topic))
check('no question appears twice', new Set(bank.map((q) => `${q.q}|${q.options[q.answer]}`.toLowerCase())).size === bank.length)
check('every topic has questions', B.EXAM_TOPICS.every((t) => bank.some((q) => q.topic === t.id)))
all('every source is known', (q) => q.src in B.SOURCE_LABEL && (q.src === 'pyq' ? /^(SBI|IBPS|IBPS RRB) (PO|Clerk) Mains .*20\d\d$/.test(q.exam ?? '') : (q.page ?? 0) > 0))
all('4 or 5 distinct, non-empty options', (q) => (q.options.length === 4 || q.options.length === 5) && new Set(q.options.map((o) => o.trim().toLowerCase())).size === q.options.length && q.options.every((o) => o.trim() !== ''))
all('answer points at an option', (q) => Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length)
all('question text is present and sane', (q) => q.q.length >= 20 && q.q.length <= 1300)
all('no leftovers from the PDFs (phone number, page furniture, Hindi, answer lines)', (q) => !/\d{10}|QS COMPILATIONS|Page \||[ऀ-ॿ]|Answer ?:|\d\. ?Question/.test(JSON.stringify([q.q, q.options, q.explain])))
all('no explanation runs on into another question', (q) => (q.explain.match(/^\(?[A-E][.)] /gm) ?? []).length < 2)
all('options that name statements have those statements in the question', (q) => {
  const o = q.options.join(' ')
  const roman = /\b(only|all|both|neither)\b/i.test(o) ? ['V', 'IV', 'III', 'II'].find((r) => new RegExp(`\\b${r}\\b(?!S)`).test(o)) : undefined
  return !roman || new RegExp(`\\b${roman}\\b`).test(q.q)
})
const unexplained = bank.filter((q) => !q.explain).length
check(`nearly all have an explanation (${unexplained} do not)`, unexplained < 25)

console.log('== daily quiz')
const ids = (qs: Q[]) => qs.map((q) => q.id).join()
const day = '2026-12-15'
check('same set all day, whatever order the files load in', ids(B.dailyQuestions(bank, day, 'banking')) === ids(B.dailyQuestions([...bank].reverse(), day, 'banking')))
check(`${B.DAILY_COUNT} distinct questions`, new Set(B.dailyQuestions(bank, day, 'banking').map((q) => q.id)).size === B.DAILY_COUNT)
check('banking scope has only banking topics', B.dailyQuestions(bank, day, 'banking').every((q) => B.inScope(q, 'banking')))
for (const scope of ['banking', 'all'] as const) {
  const size = bank.filter((q) => B.inScope(q, scope)).length
  const days = Math.floor(size / B.DAILY_COUNT)
  const seen = new Set<string>()
  for (let i = 0; i < days; i++) for (const q of B.dailyQuestions(bank, B.shiftDate('2026-12-01', i), scope)) seen.add(q.id)
  check(`${scope}: ${days} days without a repeat`, seen.size === days * B.DAILY_COUNT, String(seen.size))
  check(`${scope}: the next round is in a new order`, ids(B.dailyQuestions(bank, B.shiftDate('2026-12-01', days), scope)) !== ids(B.dailyQuestions(bank, '2026-12-01', scope)))
}
check('dates before the first round work too', B.dailyQuestions(bank, '2026-11-20', 'banking').length === B.DAILY_COUNT)
check('dates step over a year end', B.shiftDate('2026-12-31', 1) === '2027-01-01' && B.shiftDate('2027-03-01', -1) === '2027-02-28')
{
  const { record, questions } = B.openDaily(bank, day, 'banking')
  B.saveDaily(day, 'banking', { ...record, picks: { [questions[0].id]: 1 } })
  const again = B.openDaily(bank.filter((q) => q.topic !== 'terms'), day, 'banking')
  check('a quiz in progress keeps its answers', again.record.picks[questions[0].id] === 1)
  check('and its questions, even if the bank changes', again.questions.every((q) => record.ids.includes(q.id)))
  check('the other scope is a separate quiz', B.getDaily(day, 'all') === null)
}

console.log('== streak')
const at = (d: string) => `${d}T12:00:00`
check('counts back from today', B.dailyStreak([at('2026-12-15'), at('2026-12-14'), at('2026-12-13'), at('2026-12-11')], day) === 3)
check('not played yet today keeps it', B.dailyStreak([at('2026-12-14'), at('2026-12-13')], day) === 2)
check('a missed day ends it', B.dailyStreak([at('2026-12-13')], day) === 0)
check('two quizzes in a day count once', B.dailyStreak([at('2026-12-15'), at('2026-12-15')], day) === 1)

console.log('== practice mix')
const ago = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString()
const pool = bank.slice(0, 100)
const favorites = new Map<string, string | null>(pool.slice(0, 5).map((q) => [q.id, ago(40)]))
const learned: Record<string, string> = {}
pool.slice(4, 10).forEach((q) => (learned[q.id] = ago(1))) // the first of these is also a favourite
pool.slice(10, 15).forEach((q) => (learned[q.id] = ago(20)))
const stats = { [pool[20].id]: { right: 1, wrong: 0, last: 'right' as const, at: ago(1) } }
const buckets = B.practiceBuckets(pool, { favorites, learned, stats }, 7)
check('all favourites, however old', buckets.fav.length === 5)
check('recently learnt includes the starred ones', buckets.learnt.length === 6)
check('so playing only the learnt ones does too', B.buildPractice(buckets, ['learnt'], 20).length === 6)
check('the size shown is the size played', [0, 12, 50].every((c) => B.practiceSize(buckets, B.PRACTICE_SOURCES, c) === B.buildPractice(buckets, B.PRACTICE_SOURCES, c).length))
check('any time includes the older ones', B.practiceBuckets(pool, { favorites, learned, stats }, null).learnt.length === 11)
check('new = never starred, learnt or answered', buckets.new.length === 100 - 15 - 1)
const tally = (items: { from?: string }[]) => ['fav', 'learnt', 'new'].map((s) => items.filter((i) => i.from === s).length).join('/')
check('an even split', tally(B.buildPractice(buckets, B.PRACTICE_SOURCES, 12)) === '4/4/4')
check('short sources are topped up from the rest', tally(B.buildPractice(buckets, B.PRACTICE_SOURCES, 30)) === '5/5/20')
check('only the chosen sources', tally(B.buildPractice(buckets, ['fav'], 20)) === '5/0/0')
check('"all" = everything saved plus a few new', tally(B.buildPractice(buckets, B.PRACTICE_SOURCES, 0)) === `5/5/${B.NEW_WITH_ALL}`)
check('no question twice', new Set(B.buildPractice(buckets, B.PRACTICE_SOURCES, 50).map((i) => i.q.id)).size === 50)
check('nothing chosen -> nothing', B.buildPractice(buckets, [], 20).length === 0)
check('streak bonus grows, then caps', [0, 1, 5, 9].map(B.pointsFor).join() === '10,12,20,20')

console.log('== sync')
check('favourites, learnt, stats and history follow the account', [`favorites:${B.EXAM_BANK_KEY}`, `${B.EXAM_BANK_KEY}:learn`, `${B.EXAM_BANK_KEY}:stats`, `${B.DAILY_GAME_ID}:history`].every((k) => collectionForKey(`prepbuddy:${k}`) !== null))

console.log(failures ? `\n${failures} check(s) failed` : '\nAll checks passed')
process.exit(failures ? 1 : 0)
