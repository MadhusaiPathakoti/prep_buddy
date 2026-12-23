// Checks Daily Editorial Analysis: the server's request checks and storage (with stand-ins for Redis and Firestore), the
// date and usage helpers, the game builder, and, when PDF paths are given, that each PDF parses into full cards.
//   npx tsx scripts/verify-editorial.ts ["path/to/Editorial 19th Dec, 2026.pdf" ...]

import fs from 'node:fs'
import { BadRequest, parseEditorialBody, runEditorial } from '../api/_lib/editorial.js'
import { readPageData, type PdfOps } from '../src/lib/editorial/pageData'
import { findDate, parseEditorial, usageFor } from '../src/lib/editorial/parse'
import { blankOut, buildGame, cardsOf } from '../src/lib/editorial/questions'
import type { EditorialDay } from '../src/lib/editorial/types'
import { bankEntries, checklistAsDay, filterQuery, inPeriod, missedKeys, readFilters, recordBankGame, sortDays, withoutRepeats } from '../src/lib/editorial/banks'
import { getResults } from '../src/lib/checklist/results'
import { getEdResults } from '../src/lib/editorial/results'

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
check('images', Object.keys((imgs.body as { images: object }).images).length === 1)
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
