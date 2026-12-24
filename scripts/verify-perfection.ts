// Checks Perfection Vocab: the PDF text parser, the server's request checks and storage (with a stand-in for Redis), the
// bank and the games, and, when PDF paths are given, that each PDF parses into a full day of words.
//   npx tsx scripts/verify-perfection.ts ["path/to/PERFECTION VOCAB (18th Nov 2026).pdf" ...]

import fs from 'node:fs'
import path from 'node:path'
import { BadRequest, parsePerfectionBody, runPerfection } from '../api/_lib/perfection.js'
import { documentLines, type PdfDocument } from '../src/lib/checklist/pdfText'
import { getResults } from '../src/lib/checklist/results'
import { bankEntries, missedKeys, perfectionAsDay, plainDay, recordBankGame, sourceName, withoutRepeats } from '../src/lib/editorial/banks'
import { blankFor, blankRounds, checkTyped, gameEntries, pairRounds, readSelection, selectionQuery } from '../src/lib/editorial/games'
import { availableTopics, buildGame, closeInMeaning } from '../src/lib/editorial/questions'
import { getEdResults } from '../src/lib/editorial/results'
import { addKnownWords } from '../src/lib/perfection/enrich'
import { PV_GAMES, pvPlayable, recallRounds } from '../src/lib/perfection/games'
import { parsePerfection } from '../src/lib/perfection/parse'
import { getPvLearnt, getPvResults, setPvLearnt } from '../src/lib/perfection/results'
import type { PerfectionDay } from '../src/lib/perfection/types'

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
const memory = new Map<string, string>()
globalThis.localStorage = { getItem: (k: string) => memory.get(k) ?? null, setItem: (k: string, v: string) => void memory.set(k, v), removeItem: (k: string) => void memory.delete(k) } as unknown as Storage

// ---- parser ----
const SAMPLE = [
  'VOCAB OF',
  'PERFECTION',
  '(18th November, 2026)',
  'VOCAB OF PERFECTION',
  'Directions: Read the following passage and answer the given questions.',
  'SET - 1',
  'The old senior became a relic on the mantelpiece, respected only on',
  'special days. Elders were once repositories of memory and knowledge. A lawyer (A)/ does not archaic become (B)/ overnight.',
  'Q1. What does the passage say about the relic of the past?',
  '(a) It is Only',
  '(e) None of the above',
  'SET - 2',
  'The company had far-reaching plans for the coming years ahead.',
  '\u200bVOCABULARY ',
  '●\u200b Relic – An object that remains from an earlier',
  'period of history.',
  '●\u200b Repository – A place where things are stored.',
  '●\u200b Far-reaching – Having a wide influence.',
  '●\u200b Archaic – Very old-fashioned.',
  '●\u200b Vulnerabilities – Weaknesses of a person.',
  '●\u200b Vulnerabilities – Security gaps in a system.',
  '●\u200b Façade - The outward look.',
  '★\u200b',
  'TELEGRAM',
  '● Not a word – Advert text',
]
const sample = parsePerfection(SAMPLE, 'x.pdf')
const byWord = new Map(sample.words.map((w) => [w.word, w]))
check('date from the title page', sample.date === '2026-11-18', String(sample.date))
check('date from the file name', parsePerfection(['VOCABULARY'], 'PERFECTION VOCAB (4th Nov 2026)(1).pdf').date === '2026-11-04')
check('no date is null', parsePerfection(['VOCABULARY'], 'notes.pdf').date === null)
check('every word once, nothing from the advert', sample.words.map((w) => w.word).join() === 'Relic,Repository,Far-reaching,Archaic,Vulnerabilities,Façade', sample.words.map((w) => w.word).join())
check('wrapped meaning joined', byWord.get('Relic')?.meaning === 'An object that remains from an earlier period of history.')
check('two meanings of one word are both kept', byWord.get('Vulnerabilities')?.meaning === 'Weaknesses of a person. Also: Security gaps in a system.')
check('example from the passage, wrapped line joined', byWord.get('Relic')?.example === 'The old senior became a relic on the mantelpiece, respected only on special days.', byWord.get('Relic')?.example)
check('example in another form', byWord.get('Repository')?.example === 'Elders were once repositories of memory and knowledge.', byWord.get('Repository')?.example)
check('hyphenated word', byWord.get('Far-reaching')?.example === 'The company had far-reaching plans for the coming years ahead.')
check('an error-spotting sentence is never an example', byWord.get('Archaic')?.example === '')
check('other PDFs give nothing', parsePerfection(['ERROR DETECTION', 'Q1. Something – else']).words.length === 0)

const enriched = addKnownWords(sample.words, [[
  { word: 'relic', meaning: 'Something kept from an earlier period', synonyms: ['Antique', 'Vestige', 'Remnant'], antonyms: ['Novelty'], examples: ['x'] },
  { word: 'Repository', meaning: 'Someone trusted with secrets', synonyms: ['Confidant'], antonyms: [], examples: ['y'] },
], [{ word: 'Archaic', meaning: 'Very old or old-fashioned', synonyms: ['Old'], antonyms: [], example: 'His speech was full of archaic words.' }]])
check('synonyms from the banks', enriched[0].synonyms.length === 3 && enriched[0].example === byWord.get('Relic')?.example)
check('nothing from a bank that means another sense', enriched[1].synonyms.length === 0)
check('example from the banks only where there is none', enriched[3].example === 'His speech was full of archaic words.')

// ---- server ----
const save = { op: 'save', date: '2026-11-18', file: 'a.pdf', words: [{ word: ' Relic ', meaning: 'Old  thing', extra: 1, synonyms: ['a', 2] }, { word: 'x' }] }
const clean = parsePerfectionBody(save)
check('only known fields kept', JSON.stringify(clean.words) === JSON.stringify([{ word: 'Relic', meaning: 'Old thing', example: '', synonyms: ['a'], antonyms: [] }]))
check('bad requests refused', [null, {}, { op: 'get', dates: [] }, { op: 'get', dates: ['2026-02-31'] }, { op: 'delete', date: 'x' }, { ...save, words: [] }, { ...save, words: Array(201).fill(save.words[0]) }].every((b) => throws(() => parsePerfectionBody(b))))

const redis = new Map<string, Map<string, string>>()
const run = async (commands: string[][]) =>
  commands.map(([cmd, key, ...args]) => {
    const h = redis.get(key) ?? new Map<string, string>()
    redis.set(key, h)
    if (cmd === 'HSET') return h.set(args[0], args[1]) && 1
    if (cmd === 'HDEL') return Number(h.delete(args[0]))
    if (cmd === 'HGETALL') return [...h].flat()
    if (cmd === 'HMGET') return args.map((f) => h.get(f) ?? null)
    if (cmd === 'HEXISTS') return Number(h.has(args[0]))
    if (cmd === 'HLEN') return h.size
    throw new Error(cmd)
  })
type Reply = { status: number; body: any } // eslint-disable-line @typescript-eslint/no-explicit-any
const ask = (uid: string, body: object): Promise<Reply> => runPerfection(uid, parsePerfectionBody(body), run as never, 5) as Promise<Reply>
check('first save is new', (await ask('u1', save)).body.replaced === false)
check('second save replaces', (await ask('u1', save)).body.replaced === true)
await ask('u1', { ...save, date: '2026-11-19' })
check('list newest first', (await ask('u1', { op: 'list' })).body.days.map((d: { date: string; words: number }) => `${d.date}:${d.words}`).join() === '2026-11-19:1,2026-11-18:1')
check('get gives the words', (await ask('u1', { op: 'get', dates: ['2026-11-18', '2026-11-01'] })).body.days.length === 1)
check("another user's days are not visible", (await ask('u2', { op: 'list' })).body.days.length === 0)
await ask('u1', { op: 'delete', date: '2026-11-18' })
check('delete', (await ask('u1', { op: 'get', dates: ['2026-11-18'] })).body.days.length === 0)

// ---- learnt marks, results ----
setPvLearnt('2026-11-18', true)
check('learnt mark kept', !!getPvLearnt()['2026-11-18'] && Object.keys(setPvLearnt('2026-11-18', false)).length === 0)
recordBankGame([{ date: 'pv:2026-11-18', itemKey: 'vocab:relic', right: false }])
check('a miss is filed under this section only', getPvResults()['2026-11-18']?.missed[0] === 'vocab:relic' && Object.keys(getEdResults()).length === 0 && Object.keys(getResults()).length === 0)
check('and found again', missedKeys().has('pv:2026-11-18|vocab:relic'))
check('labels', sourceName('pv:2026-11-18') === 'Perfection Vocab' && plainDay('pv:2026-11-18') === '2026-11-18')
check('picked days survive the address', selectionQuery(readSelection(new URLSearchParams('days=pv:2026-11-18'))) === 'days=pv%3A2026-11-18')
check('near-synonyms are recognised', closeInMeaning('In an unfavourable manner that produces harmful or negative results.', 'In a way that causes harm, damage, or negative effects.'))

// ---- PDFs ----
function checkDay(day: PerfectionDay, name: string) {
  const days = withoutRepeats([perfectionAsDay(day)])
  const entries = gameEntries(days, [])
  const n = day.words.length
  check(`${name}: bank has every word`, bankEntries(days, 'vocab').length === n && entries.length === n)
  for (const g of PV_GAMES) if (g.id !== 'odd-one-out' && g.id !== 'fill-blanks') check(`${name}: ${g.title} playable`, pvPlayable(g.id, entries) >= 20)
  const blanks = blankRounds(entries, 200)
  check(`${name}: every example can be blanked`, blanks.length === day.words.filter((w) => w.example).length, day.words.filter((w, i) => w.example && !blankFor(entries.find((e) => e.term === w.word) ?? entries[i])).map((w) => w.word).join(', '))
  check(`${name}: the blank's answer is accepted`, blanks.every((b) => checkTyped(b.answer, [b.answer, b.entry.term]) === 'right' && b.sentence.includes('_____')))
  check(`${name}: recall accepts each word`, recallRounds(entries, 200).every((e) => checkTyped(e.term, [e.term]) === 'right'))
  const topics = availableTopics(days, {})
  check(`${name}: no picture questions`, !topics.has('picture') && topics.has('meaning'))
  let bad = 0
  for (let i = 0; i < 5; i++)
    for (const q of buildGame(days, {}, { topic: 'all', count: 100 })) if (q.options.length < 3 || new Set(q.options).size !== q.options.length || q.options.filter((o) => o === q.correctMeaning).length !== 1) bad++
  check(`${name}: quiz questions have one right answer`, bad === 0, String(bad))
  const rounds = pairRounds(entries, 'meaning', 3, 5)
  check(`${name}: match rounds have no near-synonyms`, rounds.length === 3 && rounds.every((r) => r.every((a) => r.every((b) => a === b || !closeInMeaning(a.value, b.value)))))
}

const files = process.argv.slice(2)
if (files.length) {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs')
  for (const file of files) {
    const doc = await pdfjs.getDocument({ data: new Uint8Array(fs.readFileSync(file)), verbosity: 0 }).promise
    const name = path.basename(file)
    const { words, date } = parsePerfection(await documentLines(doc as unknown as PdfDocument), name)
    const without = words.filter((w) => !w.example).length
    console.log(`\n${name}: ${date}, ${words.length} words, ${without} without an example`)
    check(`${name}: date`, !!date)
    check(`${name}: full list`, words.length >= 40 && words.every((w) => w.meaning.length > 8 && w.word.length <= 40 && !/●|https?:/.test(w.meaning)))
    checkDay({ date: date ?? '2026-01-01', words }, name)
    check(`${name}: fits the server's limits`, JSON.stringify(parsePerfectionBody({ op: 'save', date: date ?? '2026-01-01', words, file: name }).words) === JSON.stringify(words))
  }
}
console.log(failed ? `\n${failed} FAILED` : '\nAll checks passed')
process.exit(failed ? 1 : 0)
