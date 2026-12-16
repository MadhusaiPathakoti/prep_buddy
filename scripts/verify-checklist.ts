// Verifies the Daily Checklist (src/lib/checklist/*, api/_lib/checklist.js): reading the sheet's two layouts, the file-name
// date, the server's validation, that every user only ever reaches their own data, that saving a day again replaces it, and
// the games built from the words. No network, Redis or Firebase: the server code runs against a small in-memory Redis.
// Run: npx tsx scripts/verify-checklist.ts ["folder with real checklist PDFs"]

/* eslint-disable @typescript-eslint/no-explicit-any */
import { readdirSync, readFileSync } from 'node:fs'
import { basename, join } from 'node:path'
import handleChecklist, { BadRequest, parseChecklistBody, runChecklist } from '../api/_lib/checklist.js'
import { dateFromFileName, parseChecklist } from '../src/lib/checklist/parse'
import { documentLines, type PdfDocument } from '../src/lib/checklist/pdfText'
import { BANKS, bankWords, withoutRepeats } from '../src/lib/checklist/banks'
import { availableTopics, buildGame, itemKey, TOPICS } from '../src/lib/checklist/questions'
import { nextResult } from '../src/lib/checklist/results'
import { countKinds, type Checklist, type OneWordItem, type PhraseItem, type VocabItem } from '../src/lib/checklist/types'

let failures = 0
let passed = 0
const check = (name: string, ok: boolean, detail = '') => {
  if (ok) passed++
  else {
    failures++
    console.error(`  FAIL ${name}${detail ? ` — ${detail}` : ''}`)
  }
}
const section = (name: string) => console.log(`== ${name}`)

const vocab = (n: number, word: string, options: string[], letter: string, meaning: string, syn: [string, string][], ant: [string, string]) => ({
  q: [`Q${n}. Select the most appropriate antonym of the given word`, word, ...options.map((o, i) => `${'ABCD'[i]}. ${o}`), 'E. None of the above'],
  s: [`Q${n} – ${letter}`, `• Word: ${word}`, `• Meaning: ${meaning}`, '• Synonyms:', ...syn.map(([w, m]) => `• ${w} – ${m}`), '• Antonyms:', `• ${ant[0]} – ${ant[1]}`],
})
const V1 = vocab(1, 'RAPID', ['Quick', 'Swift', 'Slow', 'Hasty'], 'C', 'Happening in a short time.', [['Quick', 'Done with speed.'], ['Swift', 'Moving very fast.'], ['Hasty', 'Done in too much of a hurry.']], ['Slow', 'Taking a long time.'])
const V2 = vocab(2, 'FRIGID', ['Icy', 'Torrid', 'Wintry', 'Chilly'], 'B', 'Extremely cold.', [['Icy', 'Covered with ice.'], ['Wintry', 'Typical of winter weather.'], ['Chilly', 'Unpleasantly cool.']], ['Torrid', 'Extremely hot and dry.'])

/** The November layout: "VOCABULARY SOLUTIONS", "Explanation:" lines, "Option A: Word – meaning → correct." */
const NEW_LAYOUT = [
  '5 QUESTIONS - VOCABULARY QUIZ', '3 QUESTIONS - IDIOMS', 'ENGLISH WITH NIMISHA BANSAL', '2', 'ERROR DETECTION', 'Q1. Not a vocabulary question', 'A. A', 'Q1 – A',
  'ENGLISH WITH NIMISHA BANSAL  ', '28', ' VOCABULARY ', 'Directions (1–2): select the opposite.', ...V1.q, 'ENGLISH WITH NIMISHA BANSAL', '29', ...V2.q, 'VOCABULARY SOLUTIONS', ...V1.s,
  ...V2.s.slice(0, 2), '• Meaning: Extremely', 'ENGLISH WITH NIMISHA BANSAL', '30', 'cold.', ...V2.s.slice(3),
  'IDIOMS', 'Directions (1-2): ...', 'Q1. After the long meeting everybody was keen to', 'call it a day.', 'A. Begin again', 'B. Stop working', 'C. Complain', 'D. Change the plan', 'E. None of these',
  'Q2. The old car finally bit the dust.', 'A. Was painted', 'B. Was sold', 'C. Was cleaned', 'D. Was admired', 'E. None of these',
  'IDIOMS & PHRASES SOLUTIONS', 'Q1 – B', '• Explanation:', '• Call it a day – To stop working on something.', 'Q2 – E', '• Explanation:', '• Bite the dust – To stop', 'working for good.',
  'PHRASAL VERBS', 'Q1. They had to put off the match.', 'A. Watch', 'B. Win', 'C. Postpone', 'D. Enjoy', 'E. None of these', 'PHRASAL VERBS SOLUTIONS', 'Q1 – C', '• Explanation:', '• Put off – To postpone something.',
  'ONE WORD SUBSTITUTES', 'Q1. She is a person who studies the stars.', 'A. Astronomer', 'B. Geologist', 'C. Botanist', 'D. Chemist', 'E. None of these', 'ONE-WORD SUBSTITUTIONS SOLUTIONS',
  'Q1 – A', '• Explanation:', '• Option A: Astronomer – A person who studies the stars. → correct.', '• Option B: Geologist – A person who studies', 'rocks and well-known minerals.', '• Option C: Botanist – A person who studies plants.', '• Option D: Chemist – A person who studies substances.',
  '1. TELEGRAM', 'Q1 – B', '• Join – our channel',
]
/** The October layout: "Solutions" alone, no "Explanation:", "Option A – Word: meaning ✓ Correct" */
const OLD_LAYOUT = [
  'VOCABULARY', ...V1.q, 'SOLUTIONS', ...V1.s, 'IDIOMS', 'Q1. Let us call it a day.', 'A. Begin again', 'B. Stop working', 'C. Complain', 'D. Rest', 'E. None of these', 'Solutions', 'Q1 – B', '• Call it a day – To stop working.',
  'PHRASAL VERBS', 'Q1. Put off the match.', 'A. Watch', 'B. Win', 'C. Postpone', 'D. Enjoy', 'E. None of these', 'Solutions', 'Q1 – C', '• Put off – To postpone something.',
  'ONE WORD SUBSTITUTES', 'Q1. A person who studies the stars.', 'A. Geologist', 'B. Astronomer', 'C. Botanist', 'D. Chemist', 'E. None of these', 'Solutions', 'Q1 – B', '• Option A – Geologist: A person who studies rocks.', '• Option B – Astronomer: A person who studies the stars. ✓ Correct', '• Option C – Botanist: A person who studies plants.', '• Option D – Chemist: A person who studies substances.',
]

section('reading the sheet')
const parsed = parseChecklist(NEW_LAYOUT)
{
  const { items, skipped } = parsed
  check('every item is read, nothing from other sections', JSON.stringify(countKinds(items)) === JSON.stringify({ vocab: 2, idiom: 2, phrasal: 1, oneword: 1 }) && skipped === 0, JSON.stringify(countKinds(items)))
  const rapid = items[0] as VocabItem
  check('vocabulary word', rapid.term === 'Rapid' && rapid.synonyms.length === 3 && rapid.antonyms[0].word === 'Slow' && rapid.asks === 'antonym' && rapid.answer === 'Slow')
  check('a meaning that runs over a page break', items[1].meaning === 'Extremely cold.', items[1].meaning)
  const day = items.find((i) => i.term === 'Call it a day') as PhraseItem
  check('idiom sentence over two lines', day?.sentence === 'After the long meeting everybody was keen to call it a day.' && day.answer === 'Stop working')
  const dust = items.find((i) => i.term === 'Bite the dust') as PhraseItem
  check('"None of these" as the answer', dust?.answer === '' && dust.options.length === 4 && dust.meaning === 'To stop working for good.')
  const one = items.find((i) => i.kind === 'oneword') as OneWordItem
  check('the "correct" mark is removed', one.meaning === 'A person who studies the stars.', one.meaning)
  check('a hyphen inside a word is not a separator', one.others[0].meaning === 'A person who studies rocks and well-known minerals.')
  const old = parseChecklist(OLD_LAYOUT)
  check('the older layout', old.items.length === 4 && old.skipped === 0 && old.items[3].term === 'Astronomer' && old.items[3].meaning === 'A person who studies the stars.', JSON.stringify(old.items[3]))
  check('a question without a solution is counted as skipped', parseChecklist(['IDIOMS', ...NEW_LAYOUT.slice(NEW_LAYOUT.indexOf('Q2. The old car finally bit the dust.'), NEW_LAYOUT.indexOf('IDIOMS & PHRASES SOLUTIONS'))]).skipped === 1)
  check('some other document gives nothing', parseChecklist(['Invoice', 'Q1 – A', 'Total 20']).items.length === 0)
}

section('the date in the file name')
for (const [name, want] of [
  ['DAILY CHECKLIST PRELIMS + MAINS (17th November, 2026)..pdf', '2026-11-17'],
  ['DAILY CHECKLIST PRELIMS + MAINS (6th October, 2026). (1).pdf', '2026-10-06'],
  ['DAILY_CHECKLIST_(1st_Dec,_2026).pdf', '2026-12-01'],
  ['checklist 17-11-2026.pdf', '2026-11-17'],
  ['Checklist November 3, 2026.pdf', '2026-11-03'],
  ['checklist.pdf', null],
  ['checklist 31st February 2026.pdf', null],
] as const)
  check(name, dateFromFileName(name) === want, String(dateFromFileName(name)))

/** Just the commands the server uses. */
function fakeRedis() {
  const db = new Map<string, Map<string, string>>()
  const run = async (commands: any[][]) =>
    commands.map(([cmd, key, ...args]) => {
      const h = db.get(key) ?? new Map<string, string>()
      db.set(key, h)
      switch (cmd) {
        case 'HSET': h.set(args[0], args[1]); return 1
        case 'HGETALL': return [...h].flat()
        case 'HMGET': return args.map((f) => h.get(f) ?? null)
        case 'HEXISTS': return h.has(args[0]) ? 1 : 0
        case 'HLEN': return h.size
        case 'HDEL': return h.delete(args[0]) ? 1 : 0
        default: throw new Error(`unexpected ${cmd}`)
      }
    })
  return { db, run }
}

section('saving, per user')
{
  const { db, run } = fakeRedis()
  const call = async (uid: string, body: any) => (await runChecklist(uid, parseChecklistBody(body), run as any, 1000)) as any
  const first = await call('alice', { op: 'save', date: '2026-11-17', items: parsed.items, file: 'a.pdf' })
  check('saved', first.status === 200 && first.body.replaced === false && first.body.day.counts.vocab === 2)
  const again = await call('alice', { op: 'save', date: '2026-11-17', items: parsed.items.slice(0, 3), file: 'a.pdf' })
  const list = await call('alice', { op: 'list' })
  const got = await call('alice', { op: 'get', dates: ['2026-11-17', '2026-11-18'] })
  check('the same day again replaces it', again.body.replaced === true && list.body.days.length === 1 && got.body.checklists.length === 1 && got.body.checklists[0].items.length === 3)
  check('what comes back is what was saved', JSON.stringify(Object.entries(got.body.checklists[0].items[0]).sort()) === JSON.stringify(Object.entries(parsed.items[0]).sort()))
  check('another user sees nothing', (await call('bob', { op: 'list' })).body.days.length === 0 && (await call('bob', { op: 'get', dates: ['2026-11-17'] })).body.checklists.length === 0)
  await call('bob', { op: 'save', date: '2026-11-17', items: parsed.items, uid: 'alice' })
  await call('bob', { op: 'delete', date: '2026-11-17' })
  check('another user can neither change nor delete it', (await call('alice', { op: 'get', dates: ['2026-11-17'] })).body.checklists[0].items.length === 3)
  await call('alice', { op: 'save', date: '2026-11-19', items: parsed.items })
  check('history is newest first', (await call('alice', { op: 'list' })).body.days.map((d: any) => d.date).join() === '2026-11-19,2026-11-17')
  await call('alice', { op: 'delete', date: '2026-11-17' })
  check('deleted', (await call('alice', { op: 'list' })).body.days.length === 1 && !db.get('chk:alice')?.has('2026-11-17'))

  const rejected = (body: unknown) => {
    try {
      parseChecklistBody(body)
      return false
    } catch (err) {
      return err instanceof BadRequest
    }
  }
  check('bad requests are refused', [null, [], {}, { op: 'save', date: '2026-02-31', items: parsed.items }, { op: 'save', date: '2026-11-17', items: [] }, { op: 'save', date: '2026-11-17', items: [{ kind: 'x', term: 'a', meaning: 'b' }] }, { op: 'get', dates: [] }, { op: 'get', dates: ['*'] }, { op: 'delete' }].every(rejected))
  const clean = parseChecklistBody({ op: 'save', date: '2026-11-17', items: [{ ...parsed.items[0], evil: 'x', term: 'y'.repeat(5000) }] }) as any
  check('unknown fields dropped, long text cut', !('evil' in clean.items[0]) && clean.items[0].term.length === 120)

  let status = 0
  const res: any = { setHeader() {}, status(s: number) { status = s; return res }, json() {} }
  await handleChecklist({ method: 'POST', headers: {}, body: { op: 'list' } } as any, res)
  check('nobody gets in without signing in', status === 401, String(status))
}

section('scores')
{
  const a = nextResult(undefined, [{ date: 'd', itemKey: 'x', right: true }, { date: 'd', itemKey: 'y', right: false }], 't')
  check('first game', a.plays === 1 && a.best === 50 && a.missed.join() === 'y')
  const b = nextResult(a, [{ date: 'd', itemKey: 'y', right: true }, { date: 'd', itemKey: 'z', right: false }, { date: 'd', itemKey: 'z', right: true }, { date: 'd', itemKey: 'w', right: false }], 't')
  check('a word got right leaves the missed list; best is kept', b.plays === 2 && b.best === 50 && b.last === 50 && b.missed.sort().join() === 'w,z')
  const mixed = nextResult(b, [{ date: 'd', itemKey: 'w', right: true }], 't2', false)
  check('a mixed game updates the missed list but not the score', mixed.plays === 2 && mixed.best === 50 && mixed.last === 50 && mixed.missed.join() === 'z' && mixed.at === 't2')
  const many = nextResult(undefined, Array.from({ length: 80 }, (_, i) => ({ date: 'd', itemKey: `oneword:${'q'.repeat(33)}${i}`, right: false })), new Date().toISOString())
  check('fits in one synced entry', JSON.stringify(many).length < 1480, String(JSON.stringify(many).length))
}

function checkGames(name: string, lists: Checklist[]) {
  const asked = new Set<string>()
  const total = lists.reduce((n, l) => n + l.items.length, 0)
  for (const { id: topic } of TOPICS.filter((t) => availableTopics(lists).has(t.id))) {
    for (let round = 0; round < 40; round++) {
      const game = buildGame(lists, { topic, count: round % 2 ? 15 : 500 })
      if (game.length === 0) check(`${name} ${topic}: has questions`, false)
      if (new Set(game.map((q) => q.id)).size !== game.length) check(`${name} ${topic}: unique ids`, false)
      for (const q of game) {
        asked.add(q.itemKey)
        const problem =
          !q.options.includes(q.correctMeaning) ? 'right answer missing'
          : new Set(q.options.map((o) => o.toLowerCase())).size !== q.options.length ? 'repeated option'
          : q.options.length < 3 ? 'too few options'
          : !q.term || !q.hint ? 'empty text'
          : q.options.some((o) => /[→✓✔]/.test(o)) ? 'answer mark'
          : ''
        if (problem) check(`${name} ${topic} ${q.id}`, false, `${problem}: ${JSON.stringify(q.options)}`)
        // a synonym question must not offer a second synonym, nor an antonym question a second antonym
        const item = lists.find((l) => l.date === q.date)?.items.find((i) => itemKey(i) === q.itemKey)
        if (item?.kind === 'vocab' && /\|(syn|ant)\d/.test(q.id)) {
          const right = q.id.includes('|syn') ? item.synonyms : item.antonyms
          const n = q.options.filter((o) => right.some((r) => r.word === o)).length
          if (n !== 1) check(`${name} ${topic} ${q.id}: one right answer`, false, q.options.join())
        }
      }
    }
  }
  const full = buildGame(lists, { topic: 'all', count: total })
  check(`${name}: every item comes up before any repeats`, new Set(full.map((q) => `${q.date}|${q.itemKey}`)).size === total, `${full.length}/${total}`)
}

section('games')
{
  const list: Checklist = { date: '2026-11-17', items: parsed.items }
  const only = new Set(['2026-11-17|vocab:rapid'])
  check('only the missed words', buildGame([list], { topic: 'all', count: 50, only }).every((q) => q.itemKey === 'vocab:rapid'))
  const paper = buildGame([list], { topic: 'paper', count: 50 })
  check('the sheet\'s own questions', paper.length === 6 && paper.find((q) => q.itemKey === 'idiom:bite-the-dust')?.correctMeaning === 'None of these')
}

section('word banks')
{
  const newer: Checklist = { date: '2026-11-18', items: [parsed.items[0]] }
  const lists = [newer, { date: '2026-11-17', items: parsed.items }]
  const count = (id: (typeof BANKS)[number]['id']) => bankWords(lists, id).length
  check('each word goes into its bank, once', [count('vocab'), count('synonyms'), count('antonyms'), count('idiom'), count('phrasal'), count('oneword')].join() === '10,2,2,2,1,4', BANKS.map((b) => count(b.id)).join())
  check('a repeated word keeps its newest day', bankWords(lists, 'vocab').find((w) => w.term === 'Rapid')?.date === '2026-11-18')
  check('synonyms come with their word', bankWords(lists, 'synonyms').find((w) => w.term === 'Rapid')?.pairs?.map((p) => p.word).join() === 'Quick,Swift,Hasty')
  check('nothing learnt, empty banks', BANKS.every((b) => bankWords([], b.id).length === 0))
  const unique = withoutRepeats(lists)
  check('a bank game asks about a repeated word only once', unique[0].items.length === 1 && unique[1].items.length === parsed.items.length - 1)
  const year = Array.from({ length: 365 }, (_, i) => ({ date: `d${i}`, items: parsed.items.map((item) => ({ ...item, term: `${item.term} ${i}` })) }))
  const t = performance.now()
  const game = buildGame(withoutRepeats(year), { topic: 'all', count: 40 })
  const ms = performance.now() - t
  check('a year of checklists still deals a game quickly', game.length === 40 && ms < 1500, `${Math.round(ms)} ms`)
}

const folder = process.argv[2]
if (folder) {
  section(`real checklists in ${folder}`)
  const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs')
  const lists: Checklist[] = []
  for (const file of (readdirSync(folder, { recursive: true }) as string[]).filter((f) => /\.pdf$/i.test(f))) {
    const doc = await getDocument({ data: new Uint8Array(readFileSync(join(folder, file))), verbosity: 0 }).promise
    const { items, skipped } = parseChecklist(await documentLines(doc as unknown as PdfDocument))
    const date = dateFromFileName(basename(file))
    console.log(`   ${date}: ${JSON.stringify(countKinds(items))}, skipped ${skipped}`)
    check(`${file}: read in full`, !!date && items.length > 0 && skipped === 0)
    const list = { date: date ?? file, items }
    checkGames(list.date, [list])
    lists.push(list)
  }
  if (lists.length > 1) checkGames('all days together', lists)
}

console.log(failures ? `\n${failures} FAILED, ${passed} passed` : `\nAll ${passed} checks passed`)
process.exit(failures ? 1 : 0)
