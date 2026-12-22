// Checks the GA Previous Year Questions logic (src/lib/gaPyq/filters.ts) and the built data (src/data/gaPyq/*.json).
//   npx tsx scripts/verify-ga-pyq.ts
import { existsSync, readFileSync } from 'node:fs'
import type { EntryStat } from '../src/lib/bankStudy'
import { filterGa, isRight, orderRound, revisePool, withinDays, yearsOf, type GaMarks } from '../src/lib/gaPyq/filters'
import { GA_EXAM_IDS, GA_TOPIC_IDS, type GaQuestion } from '../src/lib/gaPyq/types'

let failed = 0
let passed = 0
function check(name: string, ok: boolean) {
  if (ok) passed++
  else {
    failed++
    console.log('✕ ' + name)
  }
}

const now = new Date(2026, 11, 22, 10, 0, 0)
const daysAgo = (d: number, h = 9) => new Date(2026, 11, 22 - d, h, 0, 0).toISOString()

// withinDays: calendar days, today included
check('today in Today', withinDays(daysAgo(0), 1, now))
check('yesterday not in Today', !withinDays(daysAgo(1, 23), 1, now))
check('4 days ago in Last 5 days', withinDays(daysAgo(4, 0), 5, now))
check('5 days ago not in Last 5 days', !withinDays(daysAgo(5, 23), 5, now))
check('any time matches undated', withinDays(null, null, now))
check('undated never in a window', !withinDays(null, 5, now))
check('bad date not in a window', !withinDays('nope', 5, now))
check('future date not in a window', !withinDays(new Date(2026, 11, 25).toISOString(), 5, now))

const mk = (id: string, exam: GaQuestion['exam'], year: number, topic: string, answer = 0): GaQuestion => ({
  id, exam, stage: 'mains', year, topic, q: `Question ${id}?`, options: ['a', 'b', 'c', 'd', 'e'], answer, explain: 'Because.',
})
const bank = [mk('1', 'sbi-po', 2019, 'rbi'), mk('2', 'sbi-po', 2023, 'sports'), mk('3', 'rrb-po', 2023, 'static'), mk('4', 'ibps-clerk', 2021, 'banks', 3)]
const stat = (last: 'right' | 'wrong', right = 1): EntryStat => ({ right, wrong: last === 'wrong' ? 1 : 0, last, at: daysAgo(0) })
const marks: GaMarks = {
  favorites: new Map<string, string | null>([['1', daysAgo(0)], ['2', daysAgo(10)], ['3', null]]),
  learned: { '2': daysAgo(1), '4': daysAgo(20) },
  stats: { '1': stat('right', 3), '4': stat('wrong') },
}
const f = { exam: '', year: '', topic: '', show: '' as const, search: '', days: null }
const ids = (l: GaQuestion[]) => l.map((q) => q.id).join(',')

check('exam filter', ids(filterGa(bank, { ...f, exam: 'sbi-po' }, marks, now)) === '1,2')
check('year filter', ids(filterGa(bank, { ...f, year: '2023' }, marks, now)) === '2,3')
check('exam + year', ids(filterGa(bank, { ...f, exam: 'sbi-po', year: '2023' }, marks, now)) === '2')
check('topic group filter', ids(filterGa(bank, { ...f, topic: 'banking' }, marks, now)) === '1,4')
check('static group', ids(filterGa(bank, { ...f, topic: 'static' }, marks, now)) === '3')
check('favourites, any time, newest first', ids(filterGa(bank, { ...f, show: 'fav' }, marks, now)) === '1,2,3')
check('favourites last 5 days', ids(filterGa(bank, { ...f, show: 'fav', days: 5 }, marks, now)) === '1')
check('learnt last 2 days', ids(filterGa(bank, { ...f, show: 'learnt', days: 2 }, marks, now)) === '2')
check('not learnt', ids(filterGa(bank, { ...f, show: 'unlearnt' }, marks, now)) === '1,3')
check('wrong last time', ids(filterGa(bank, { ...f, show: 'wrong' }, marks, now)) === '4')
check('search', ids(filterGa(bank, { ...f, search: 'question 3' }, marks, now)) === '3')
check('years newest first', yearsOf(bank).join(',') === '2023,2021,2019')
check('years of one exam', yearsOf(bank, 'rrb-po').join(',') === '2023')

const s = { pool: 'fav' as const, days: null, exam: '', year: '', topic: '' }
check('revise favourites', ids(revisePool(bank, s, marks, now)) === '1,2,3')
check('revise favourites last 5 days', ids(revisePool(bank, { ...s, days: 5 }, marks, now)) === '1')
check('revise both last 5 days', ids(revisePool(bank, { ...s, pool: 'both', days: 5 }, marks, now)) === '1,2')
check('revise learnt any time', ids(revisePool(bank, { ...s, pool: 'learnt' }, marks, now)) === '2,4')
check('revise wrong', ids(revisePool(bank, { ...s, pool: 'wrong' }, marks, now)) === '4')
check('revise with exam filter', ids(revisePool(bank, { ...s, exam: 'sbi-po', days: 30 }, marks, now)) === '1,2')

const order = orderRound(bank, marks.stats, 0, () => 0.5)
check('round: wrong first, then unanswered, then by right count', ids(order) === '4,2,3,1')
check('round count', orderRound(bank, marks.stats, 2).length === 2)

check('right pick judged right', isRight(bank[3], 3))
check('wrong pick judged wrong', !isRight(bank[3], 0))
check('no pick judged wrong', !isRight(bank[3], null) && !isRight(bank[3], -1) && !isRight(bank[3], 9))

// Built data
let total = 0
for (const exam of GA_EXAM_IDS) {
  const path = `src/data/gaPyq/${exam}.json`
  if (!existsSync(path)) continue
  const list: GaQuestion[] = JSON.parse(readFileSync(path, 'utf8'))
  total += list.length
  const seen = new Set<string>()
  for (const q of list) {
    const ok =
      q.exam === exam && !seen.has(q.id) && GA_TOPIC_IDS.includes(q.topic) && q.options.length >= 4 && q.options.length <= 5 &&
      Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length && q.explain.length > 0
    seen.add(q.id)
    check(`data ${exam} ${q.id}`, ok)
  }
}

console.log(`${passed} passed, ${failed} failed (${total} questions in the built data)`)
if (failed) process.exitCode = 1
