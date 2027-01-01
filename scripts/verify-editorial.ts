// Checks Daily Editorial Analysis: the server's request checks and storage (with stand-ins for Redis and Firestore), the
// date and usage helpers, the game builder, and, when PDF paths are given, that each PDF parses into full cards.
//   npx tsx scripts/verify-editorial.ts ["path/to/Editorial 19th Dec, 2026.pdf" ...]

import fs from 'node:fs'
import { BadRequest, parseEditorialBody, runEditorial } from '../api/_lib/editorial.js'
import { cardsOf as storyWords, isFormOf, readChapter, readPlan, runStory } from '../api/_lib/editorialStory.js'
import { storyCards, storyParts } from '../src/lib/editorial/story'
import { readPageData, type PdfOps } from '../src/lib/editorial/pageData'
import { findDate, parseEditorial, usageFor } from '../src/lib/editorial/parse'
import { wantedBatches } from '../src/lib/editorial/api'
import { blankOut, buildGame, buildGameWithPictures, cardsOf } from '../src/lib/editorial/questions'
import type { EditorialDay } from '../src/lib/editorial/types'
import { bankEntries, checklistAsDay, filterQuery, inPeriod, missedKeys, readFilters, recordBankGame, sortDays, withoutRepeats } from '../src/lib/editorial/banks'
import { getResults } from '../src/lib/checklist/results'
import { getEdResults } from '../src/lib/editorial/results'
import { blankFor, blankRounds, checkTyped, chosenDays, dayOptions, gameEntries, letterMask, oddRounds, pairRounds, pictureRounds, playable, readSelection, selectionQuery } from '../src/lib/editorial/games'

let failed = 0
function check(name: string, ok: boolean, detail = '') {
  if (!ok) failed++
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok || !detail ? '' : `: ${detail}`}`)
}
const throws = (fn: () => unknown) => {
  try {
    fn()
    return false
  } catch (e) {
    return e instanceof BadRequest
  }
}

// ---- helpers ----
check('date from title', findDate('19th December, 2026') === '2026-12-19')
check('date from file name', findDate('Editorial No Annotation 22nd Dec, 2026..pdf') === '2026-12-22')
check('impossible date', findDate('31st Feb, 2026') === null)
const story = ['One student admitted that he had been sitting on the fence because he feared upsetting either group.', "She wrote, 'Out of public view; in secret', beside a plan."]
check('usage found', usageFor('Sitting on the fence', story).startsWith('One student'))
check('usage with quotes', usageFor('Out of public view; in secret', story).startsWith('She wrote'))
check('no usage', usageFor('lend an ear', story) === '')

const day: EditorialDay = {
  date: '2026-12-19',
  vocab: ['Virtuosity', 'Erratic', 'Thud', 'Eulogise', 'Bifurcate'].map((w, i) => ({
    word: w,
    pron: '',
    meaning: `meaning number ${i} of ${w}`,
    synonyms: [`syn${i}a`, `syn${i}b`],
    antonyms: [`ant${i}a`, `ant${i}b`],
    example: i === 4 ? 'The main road bifurcates into two smaller roads.' : `An example about ${w.toLowerCase()} here.`,
    img: `v${i + 1}`,
  })),
  oneword: [{ term: 'Sobriquet', meaning: 'A nickname.', example: 'They gave her the sobriquet Sunshine.', img: 'o1' }],
  phrasal: [{ term: 'Run into', meaning: 'To meet by chance.', example: 'I ran into my teacher.', img: '' }],
  idiom: [{ term: 'Break a leg', meaning: 'Good luck.', example: 'Her brother whispered, “Break a leg!”', img: 'i1' }],
}
const cards = cardsOf(day)
check('blank: inflected word', blankOut(cards.find((c) => c.term === 'Bifurcate')!) === 'The main road _____ into two smaller roads.')
check('blank: phrase', blankOut(cards.find((c) => c.term === 'Break a leg')!).includes('_____'))
check('blank: not recognisable', blankOut(cards.find((c) => c.term === 'Run into')!) === '')
const pictures = { '2026-12-19': { v1: 'data:image/webp;base64,AAAA', o1: 'data:image/webp;base64,AAAA' } }
const pics = buildGame([day], pictures, { topic: 'picture', count: 10 })
check('picture questions only for loaded pictures', pics.length === 2 && pics.every((q) => q.image && q.options.includes(q.correctMeaning) && q.options.length >= 3))
const all = buildGame([day], pictures, { topic: 'all', count: 40 })
check('mixed game', all.length === 40 && new Set(all.map((q) => q.id)).size === 40 && all.every((q) => new Set(q.options).size === q.options.length))
const syn = buildGame([day], {}, { topic: 'synonyms', count: 40 })
const synOf = (key: string) => cards.find((c) => c.key === key)!.synonyms
check('synonym questions never offer a second synonym', syn.length === 10 && syn.every((q) => q.options.filter((o) => synOf(q.itemKey).includes(o)).length === 1))

// ---- story ----
check('story: both sides number the words alike', JSON.stringify(storyCards(day).map((c) => c.term)) === JSON.stringify(storyWords(day).map((c) => c.term)))
for (const [term, form, want] of [['Run into', 'ran into', true], ['Bifurcate', 'bifurcating', true], ['Eulogise', 'eulogised', true], ['Break a leg', 'break a leg', true], ["Burn one's boats", 'burnt her boats', true], ['Mitigate', 'rain', false], ['Erratic', 'strange', false]] as const)
  check(`story: ${term} / ${form}`, isFormOf(term, form) === want)
const words = storyWords(day)
const chapter = readChapter({ paragraphs: ['A [1|virtuosity] and [2|strange] thing [x].', 'They [7|ran into] it and [7|ran into] it, [9|no].'] }, words, [1, 2, 7])
check('story: only true marks count', chapter.paragraphs.join(' ') === 'A [1|virtuosity] and strange thing x. They [7|ran into] it and ran into it, no.' && chapter.missing.join() === '2', JSON.stringify(chapter))
const doubled = readChapter({ paragraphs: ['The erratic [2|erratic] clock ran into [7|ran into] a big erratic cat.'] }, words, [2, 7]).paragraphs[0]
check('story: a word written again before its mark is dropped', doubled === 'The [2|erratic] clock [7|ran into] a big erratic cat.', doubled)
const plan = readPlan({ title: 'T', chapters: [{ event: 'a', words: [1, 2, 2, 99] }, { event: 'b', words: [2, 3] }, { event: 'c', words: [] }] }, 8)
check('story: the plan holds every word once', plan?.chapters.flatMap((c) => c.words).sort().join() === '1,2,3,4,5,6,7,8')
check('story: parts', JSON.stringify(storyParts('She [7|ran into] him.')) === '[{"text":"She "},{"text":"ran into","n":7},{"text":" him."}]')
{
  const kept: Record<string, string> = {}
  let content = day
  let written = 0
  const run = async (commands: string[][]) => commands.map(([op, key, , value]) => (op === 'HSET' ? ((kept.s = value), 1) : key.startsWith('ed:') ? JSON.stringify(content) : (kept.s ?? null)))
  const write = async () => ({ title: `T${++written}`, paragraphs: ['p'], moral: '', missing: [] })
  const ask = async (again = false) => ((await runStory('u', { date: '2026-12-19', again }, run, undefined, write)) as { body: { story: { title: string } } }).body.story.title
  const titles = [await ask(), await ask(), await ask(true)]
  content = { ...day, idiom: [] }
  titles.push(await ask(), await ask())
  check('story: kept until asked again or the words change', titles.join() === 'T1,T1,T2,T3,T3', titles.join())
}

// ---- server ----
check('rejects bad date', throws(() => parseEditorialBody({ op: 'save', date: '2026-02-31', content: {} })))
check('rejects empty day', throws(() => parseEditorialBody({ op: 'save', date: '2026-12-19', content: { vocab: [] } })))
const body = parseEditorialBody({
  op: 'save',
  date: '2026-12-19',
  file: 'x.pdf',
  content: { ...day, extra: 1, vocab: day.vocab.map((v) => ({ ...v, junk: 'x' })) },
  images: { v1: 'data:image/webp;base64,AAAA', v99: 'data:image/webp;base64,AAAA', o1: 'javascript:alert(1)' },
})
check('keeps only pictures a card points at', JSON.stringify(Object.keys(body.images)) === '["v1"]')
check('drops unknown fields', !('junk' in body.content.vocab[0]) && !('extra' in body.content))

const hashes = new Map<string, Map<string, string>>()
const hash = (k: string) => hashes.get(k) ?? hashes.set(k, new Map()).get(k)!
const redis = async (cmds: string[][]) =>
  cmds.map(([op, key, ...rest]) => {
    const h = hash(key)
    if (op === 'HGETALL') return [...h].flat()
    if (op === 'HMGET') return rest.map((f) => h.get(f) ?? null)
    if (op === 'HGET') return h.get(rest[0]) ?? null
    if (op === 'HSET') return h.set(rest[0], rest[1]) && 1
    if (op === 'HDEL') return Number(h.delete(rest[0]))
    if (op === 'HEXISTS') return Number(h.has(rest[0]))
    if (op === 'HLEN') return h.size
    throw new Error(op)
  })
const store = new Map<string, unknown>()
const firestore = { configured: () => true, get: async (u: string, d: string) => store.get(`${u}_${d}`) ?? {}, set: async (u: string, d: string, i: unknown) => void store.set(`${u}_${d}`, i), remove: async (u: string, d: string) => void store.delete(`${u}_${d}`) }

const saved = await runEditorial('alice', body, redis as never, firestore as never, 1)
check('save', saved.status === 200 && (saved.body as { imagesSaved: boolean }).imagesSaved === true)
const listed = await runEditorial('alice', { op: 'list' }, redis as never, firestore as never)
check('list', JSON.stringify((listed.body as { days: { date: string; images: number }[] }).days.map((d) => [d.date, d.images])) === '[["2026-12-19",1]]')
const other = await runEditorial('bob', { op: 'list' }, redis as never, firestore as never)
check('another user sees nothing', (other.body as { days: unknown[] }).days.length === 0)
const got = await runEditorial('alice', { op: 'get', dates: ['2026-12-19', '2026-12-20'] }, redis as never, firestore as never)
check('get', (got.body as { days: EditorialDay[] }).days.length === 1 && (got.body as { days: EditorialDay[] }).days[0].vocab.length === 5)
const imgs = await runEditorial('alice', { op: 'images', date: '2026-12-19' }, redis as never, firestore as never)
check('images', Object.keys((imgs.body as { images: object }).images).length === 1 && (imgs.body as { savedAt: number }).savedAt === 1)
const same = await runEditorial('alice', parseEditorialBody({ op: 'images', date: '2026-12-19', have: 1 }), redis as never, firestore as never)
check('images unchanged: nothing sent again', (same.body as { unchanged?: boolean; images?: object }).unchanged === true && !('images' in same.body))
const stale = await runEditorial('alice', parseEditorialBody({ op: 'images', date: '2026-12-19', have: 7 }), redis as never, firestore as never)
check('images changed: sent again', Object.keys((stale.body as { images: object }).images).length === 1)
const none = await runEditorial('alice', { op: 'images', date: '2026-12-20', have: 0 }, redis as never, firestore as never)
check('images of a day not saved', JSON.stringify(none.body) === '{"images":{},"savedAt":0}')
// only the pictures a game needs
let askedFor: string[] = []
const partial = { ...firestore, some: async (u: string, d: string, ids: string[]) => ((askedFor = ids), firestore.get(u, d)) }
const few = await runEditorial('alice', parseEditorialBody({ op: 'pictures', want: { '2026-12-19': ['v1', 'v2'], '2026-12-20': ['v1'] } }), redis as never, partial as never)
const fewDays = (few.body as { days: Record<string, { savedAt: number; images: Record<string, string> }> }).days
check('some pictures: only the ones asked for', askedFor.join() === 'v1,v2' && Object.keys(fewDays['2026-12-19'].images).join() === 'v1' && fewDays['2026-12-19'].savedAt === 1)
check('some pictures: a day not saved has none', fewDays['2026-12-20'].savedAt === 0 && Object.keys(fewDays['2026-12-20'].images).length === 0)
const bobs = await runEditorial('bob', parseEditorialBody({ op: 'pictures', want: { '2026-12-19': ['v1'] } }), redis as never, partial as never)
check('some pictures: never another user’s', Object.keys((bobs.body as { days: typeof fewDays }).days['2026-12-19'].images).length === 0)
const broken = await runEditorial('alice', parseEditorialBody({ op: 'pictures', want: { '2026-12-19': ['v1'] } }), redis as never, { ...firestore, some: async () => { throw new Error('down') } } as never)
check('some pictures: a day that fails is left out', broken.status === 200 && JSON.stringify(broken.body) === '{"days":{}}')
const refuses = (want: unknown) => { try { parseEditorialBody({ op: 'pictures', want }); return false } catch { return true } }
check('some pictures: bad requests refused', refuses({}) && refuses(null) && refuses({ '2026-12-19': ['x.y'] }) && refuses({ nope: ['v1'] }) && refuses({ '2026-12-19': 'v1' }) && refuses(Object.fromEntries(Array.from({ length: 32 }, (_, i) => [`2026-0${1 + Math.floor(i / 28)}-${String((i % 28) + 1).padStart(2, '0')}`, ['v1']]))))
const many = Object.fromEntries(Array.from({ length: 50 }, (_, i) => [`2026-0${1 + Math.floor(i / 28)}-${String((i % 28) + 1).padStart(2, '0')}`, ['v1', 'v2']]))
const batches = wantedBatches(many)
check('big games are split into requests the server accepts', batches.every((b) => !refuses(b)) && batches.flatMap((b) => Object.values(b).flat()).length === 100)
const oneDay = JSON.parse(JSON.stringify([{ date: '2026-12-19', ...body.content }])) as EditorialDay[]
let loads = 0
const played = await buildGameWithPictures(oneDay, { topic: 'picture', count: 3 }, async (want) => (loads++, Object.fromEntries(Object.entries(want).map(([d, ids]) => [d, Object.fromEntries(ids.map((id) => [id, `data:${id}`]))]))))
check('a game asks once for its pictures and shows them', loads === 1 && played.length > 0 && played.every((q) => q.image?.startsWith('data:')))
const offline = await buildGameWithPictures(oneDay, { topic: 'all', count: 5 }, async () => ({}))
check('without pictures a game still has questions, none with an empty picture', offline.length > 0 && offline.every((q) => !q.image))

check('bad version ignored', parseEditorialBody({ op: 'images', date: '2026-12-19', have: 'x' }).have === 0)
const again = await runEditorial('alice', body, redis as never, firestore as never, 2)
check('saving again replaces', (again.body as { replaced: boolean }).replaced)
await runEditorial('alice', { op: 'delete', date: '2026-12-19' }, redis as never, firestore as never)
const after = await runEditorial('alice', { op: 'list' }, redis as never, firestore as never)
check('delete removes words and pictures', (after.body as { days: unknown[] }).days.length === 0 && store.size === 0)

// ---- banks ----
const mem = new Map<string, string>()
;(globalThis as { localStorage?: unknown }).localStorage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k) }
const f = readFilters(new URLSearchParams('source=both&last=7&missed=1'))
check('filters read', f.source === 'both' && f.last === 7 && f.missed && !f.from)
check('filters round trip', filterQuery(f, { bank: 'idiom' }) === 'bank=idiom&source=both&last=7&missed=1')
check('default filters', filterQuery(readFilters(new URLSearchParams(''))) === '')
const range = readFilters(new URLSearchParams('from=2026-12-01&to=2026-12-15'))
check('date range', inPeriod('2026-12-01', range) && inPeriod('2026-12-15', range) && !inPeriod('2026-12-16', range) && !inPeriod('2026-11-30', range))
const now = new Date(2026, 11, 23)
check('last 7 days', inPeriod('2026-12-17', f, now) && !inPeriod('2026-12-16', f, now))
const chk = checklistAsDay({ date: '2026-12-19', items: [
  { kind: 'vocab', term: 'Virtuosity', meaning: 'skill', options: [], answer: '', asks: 'synonym', synonyms: [{ word: 'Mastery', meaning: 'm' }], antonyms: [{ word: 'Ineptitude', meaning: 'i' }] },
  { kind: 'idiom', term: 'Bury the hatchet', meaning: 'make peace', options: [], answer: '', sentence: 'They agreed to bury the hatchet.' },
] })
check('checklist as a day', chk.date === 'chk:2026-12-19' && chk.vocab[0].synonyms[0] === 'Mastery' && chk.idiom[0].example.includes('hatchet'))
const merged = withoutRepeats(sortDays([chk, day]))
check('editorial first on the same day, repeats once', merged[0].date === '2026-12-19' && merged[1].vocab.length === 0 && merged[1].idiom.length === 1)
check('bank entries', bankEntries(merged, 'idiom').map((e) => e.term).join() === 'Break a leg,Bury the hatchet' && bankEntries(merged, 'synonyms').length === 5)
recordBankGame([{ date: 'chk:2026-12-19', itemKey: 'idiom:bury-the-hatchet', right: false }, { date: '2026-12-19', itemKey: 'vocab:thud', right: false }])
check('results go back to their source', getResults()['2026-12-19']?.missed[0] === 'idiom:bury-the-hatchet' && getEdResults()['2026-12-19']?.missed[0] === 'vocab:thud' && getEdResults()['2026-12-19'].plays === 0)
check('missed keys of both sources', missedKeys().has('chk:2026-12-19|idiom:bury-the-hatchet') && missedKeys().has('2026-12-19|vocab:thud'))
const bankGame = buildGame(merged, {}, { topic: 'all', count: 30, kinds: ['idiom'] })
check('bank game asks only its kind', bankGame.length > 0 && bankGame.every((q) => q.itemKey.startsWith('idiom:')))

// ---- practice games ----
const sel = readSelection(new URLSearchParams('source=both&learnt=1&last=7&days=2026-12-19,chk:2026-12-18,bad&kinds=vocab,idiom'))
check('game selection read', sel.source === 'both' && sel.learntOnly && sel.last === 7 && sel.days.join() === '2026-12-19,chk:2026-12-18' && sel.kinds.join() === 'vocab,idiom')
check('game selection round trip', selectionQuery(sel) === 'source=both&learnt=1&last=7&days=2026-12-19%2Cchk%3A2026-12-18&kinds=vocab%2Cidiom')
check('default game selection', selectionQuery(readSelection(new URLSearchParams(''))) === '')
const ed = [{ date: '2026-12-22', cards: 22 }, { date: '2026-12-19', cards: 22 }, { date: '2026-11-01', cards: 22 }]
const cl = [{ date: '2026-12-19', cards: 10 }, { date: '2026-12-18', cards: 10 }]
const learnt = { editorial: { '2026-12-19': true, '2026-11-01': true }, checklist: { '2026-12-18': true } }
const opts = dayOptions(ed, cl, learnt, readSelection(new URLSearchParams('source=both&last=7')), now)
check('days on offer: both sources, period', opts.map((o) => o.id).join() === '2026-12-22,2026-12-19,chk:2026-12-19,chk:2026-12-18')
check('days on offer: learnt only', dayOptions(ed, cl, learnt, readSelection(new URLSearchParams('source=both&learnt=1')), now).map((o) => o.id).join() === '2026-12-19,chk:2026-12-18,2026-11-01')
check('days on offer: date range', dayOptions(ed, cl, learnt, readSelection(new URLSearchParams('from=2026-12-01&to=2026-12-20')), now).map((o) => o.id).join() === '2026-12-19')
check('picked days', chosenDays(opts, readSelection(new URLSearchParams('days=2026-12-19,2026-11-01'))).join() === '2026-12-19')
check('no picks = every day', chosenDays(opts, readSelection(new URLSearchParams(''))).length === 4)
const pool = gameEntries([chk, day], [])
check('game cards from every day, once each', pool.length === 9 && pool.filter((e) => e.term === 'Virtuosity').length === 1)
check('game cards of chosen topics', gameEntries([chk, day], ['idiom']).every((e) => e.kind === 'idiom') && gameEntries([chk, day], ['idiom']).length === 2)
check('typed answer right', checkTyped('  BIFURCATES ', ['bifurcates', 'Bifurcate']) === 'right' && checkTyped('bifurcate', ['bifurcates', 'Bifurcate']) === 'right')
check('typed answer: one slip', checkTyped('bifurcte', ['Bifurcate']) === 'close' && checkTyped('thd', ['Thud']) === 'wrong' && checkTyped('', ['Thud']) === 'wrong')
check('letter mask', letterMask('Break a leg') === 'B _ _ _ _   _   _ _ _' && letterMask('Thud', 2) === 'T H _ _')
const bif = blankFor(pool.find((e) => e.term === 'Bifurcate')!)
check('blank keeps the form used', bif?.answer === 'bifurcates' && bif.sentence === 'The main road _____ into two smaller roads.')
const ran = blankFor(pool.find((e) => e.term === 'Run into')!)
check('blank: phrasal verb in another tense', ran?.answer === 'ran into' && ran.sentence === 'I _____ my teacher.')
check('blank rounds only where the word is in the sentence', blankRounds(pool, 20).every((r) => r.sentence.includes('_____')) && playable('fill-blanks', pool) === blankRounds(pool, 20).length)
const rich = Array.from({ length: 6 }, (_, i) => ({ ...day.vocab[0], word: `Word${i}`, synonyms: [`same${i}a`, `same${i}b`, `same${i}c`], antonyms: [`opp${i}a`, `opp${i}b`, `opp${i}c`], img: '' }))
const oddPool = gameEntries([{ ...day, vocab: rich }], [])
const odd = oddRounds(oddPool, 10)
check('odd one out', odd.length === 6 && odd.every((r) => r.options.length === 4 && new Set(r.options).size === 4 && r.options.includes(r.odd) && r.options.filter((w) => w !== r.odd).every((w) => r.entry[r.group].includes(w)) && !r.entry[r.group].includes(r.odd)))
check('odd one out needs three of a kind', oddRounds(pool, 10).length === 0 && playable('odd-one-out', pool) === 0)
const sets = pairRounds(pool, 'meaning', 3, 5)
check('match rounds', sets.length === 1 && sets[0].length === 5 && sets.flat().every((p) => p.value === p.entry.meaning))
const flat = pairRounds(pool, 'meaning', 2, 3).flat()
check('pairs never repeat a card', new Set(flat.map((p) => p.entry.key)).size === flat.length)
check('picture pairs only from editorial pictures', pairRounds(pool, 'picture', 5, 3).flat().every((p) => p.entry.img && !p.entry.date.startsWith('chk:')))
check('synonym pairs', pairRounds(pool, 'synonym', 1, 5)[0].every((p) => p.entry.synonyms.includes(p.value)))
check('picture recall', pictureRounds(pool, 10).length === pool.filter((e) => e.img && !e.date.startsWith('chk:')).length)

// ---- real PDFs ----
const files = process.argv.slice(2)
if (files.length) {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs')
  for (const file of files) {
    const doc = await pdfjs.getDocument({ data: new Uint8Array(fs.readFileSync(file)), verbosity: 0 }).promise
    const pages = []
    for (let n = 1; n <= doc.numPages; n++) pages.push(await readPageData((await doc.getPage(n)) as never, n, pdfjs.OPS as unknown as PdfOps))
    const { content, images, date } = parseEditorial(pages, file.split(/[\\/]/).pop())
    const name = file.split(/[\\/]/).pop()
    check(`${name}: date`, !!date, String(date))
    check(`${name}: 10 vocabulary cards complete`, content.vocab.length === 10 && content.vocab.every((v) => v.meaning && v.synonyms.length === 3 && v.antonyms.length === 3 && v.example && v.pron && v.img))
    for (const k of ['oneword', 'phrasal', 'idiom'] as const) check(`${name}: 4 ${k} cards with pictures`, content[k].length === 4 && content[k].every((c) => c.term && c.meaning && c.img))
    check(`${name}: 22 pictures`, images.length === 22)
  }
}

console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed')
process.exit(failed ? 1 : 0)
