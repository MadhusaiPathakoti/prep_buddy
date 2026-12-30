// Checks the PrepBuddy Dictionary without calling the AI:  node --import tsx scripts/verify-dictionary.ts
import { acceptEntry, addEditorialWords, cleanTerm, editorialTerms, wordId as serverId } from '../api/_lib/dictionary.js'
import { parseField, parseValue } from '../api/_lib/userSync.js'
import { allFavourites } from '../src/lib/dictionaryShared'
import { getWordProgress, runJob } from '../src/lib/editorial/toDictionary'
import { buildDictionaryGame, GAME_TYPES, wordId, type DictEntry } from '../src/lib/dictionary'
import bank from '../src/data/mnemonicVocab.json'

let failed = 0
const check = (ok: unknown, what: string) => {
  if (!ok) {
    failed++
    console.error('FAIL', what)
  }
}

for (const [raw, want] of [[' Garrulous ', 'garrulous'], ['bury the  hatchet', 'bury the hatchet'], ["one’s", "one's"], ['naïve', 'naive'], ['<b>', ''], ['ignore this: {', ''], ['a'.repeat(60), ''], [7, '']] as const) check(cleanTerm(raw) === want, `term ${raw}`)
for (const w of ['co-operate', "will-o'-the-wisp", 'bury the hatchet', 'India']) check(wordId(w) === serverId(w) && parseField(`fav:dictionary|${wordId(w)}`), `id of ${w}`)

const raw = (word: string, extra = {}) => ({
  found: true, word, ipa: '/x/', say: 'X', trick: 'Trick.',
  senses: [{ pos: 'Adjective', meaning: `meaning of ${word}.` }],
  synonyms: [`${word}-like`, word], antonyms: [`un${word}`, `${word}-like`],
  examples: [`It is [${word}] now.`, `They were [${word}] then.`], ...extra,
})
const entryOf = (word: string, extra = {}) => (acceptEntry(raw(word, extra)) as { entry: DictEntry }).entry
const one = entryOf('calm')
check(one.synonyms.join() === 'calm-like' && one.antonyms.join() === 'uncalm', 'the word itself and shared words leave the lists')
check(!acceptEntry(raw('calm', { examples: ['No marked word.', 'Nor here.'] })).ok && !acceptEntry(raw('calm', { senses: [] })).ok, 'incomplete entries are refused')
check((acceptEntry({ found: false, suggestions: ['receive', '<i>'] }) as { suggestions: string[] }).suggestions.join() === 'receive', 'suggestions')
const long = 'word '.repeat(60)
const big = entryOf('calm', { trick: long, note: long, say: long, ipa: long, senses: [1, 2, 3].map((n) => ({ pos: long, meaning: n + long })), synonyms: [1, 2, 3, 4, 5, 6].map((n) => n + long), antonyms: [7, 8, 9, 10, 11].map((n) => n + long), examples: [`[calm] ${long}`, `[calm] ${long}`] })
check(parseValue(`${Date.now()}:${JSON.stringify({ at: new Date().toISOString(), entry: big })}`), `the longest entry must fit the account sync (${JSON.stringify(big).length})`)

const types = GAME_TYPES.map((t) => t.id)
for (const words of [['calm'], ['calm', 'bold', 'terse', 'vivid', 'frugal']]) {
  const entries = words.map((w) => entryOf(w))
  for (let i = 0; i < 50; i++) {
    const game = buildDictionaryGame(entries, types, 20, bank)
    check(game.length === Math.min(20, entries.length * 5), `${game.length} questions for ${words.length}`)
    for (const q of game) check(q.options.length === 4 && new Set(q.options.map((o) => o.toLowerCase())).size === 4 && q.options.includes(q.correctMeaning), `options of ${q.id}`)
  }
}
check(buildDictionaryGame([entryOf('calm', { antonyms: [] })], ['antonym'], 5, bank).length === 0, 'no antonym question without antonyms')

// editorial words: into the dictionary and the shared favourites
const day = { vocab: [{ synonyms: ['Calm', 'Wearying (adj.)', '<b>'], antonyms: ['ran', 'zxqvv'] }, { synonyms: ['calm', 'w1', 'bold', 'terse', 'vivid', 'frugal', 'brisk', 'meek', 'stern'], antonyms: [] }] }
check([...editorialTerms(day).values()].join() === 'calm,wearying,ran,zxqvv,bold,terse,vivid,frugal,brisk,meek,stern', 'editorial terms')
const hash: Record<string, string> = { calm: '5' }
let quota = 0
const run = async (commands: string[][]) =>
  commands.map(([op, key, ...rest]) => {
    if (op === 'HGET') return JSON.stringify(day)
    if (op === 'MGET') return [key, ...rest].map((k) => (k.endsWith(':calm') ? JSON.stringify({ entry: one }) : null))
    if (op === 'HMGET') return rest.map((id) => hash[id] ?? null)
    if (op === 'GET') return String(quota)
    if (op === 'INCRBY') return (quota += Number(rest[0]))
    if (op === 'HSETNX') return rest[0] in hash ? 0 : ((hash[rest[0]] = rest[1]), 1)
    return null
  })
const asked: string[] = []
const write = async (terms: string[]) => {
  asked.push(...terms)
  return new Map(terms.map((t) => [t, t === 'zxqvv' ? null : t === 'ran' ? { ...one, word: 'run', note: 'ran is the past tense of run' } : { ...one, word: t }]))
}
const step1 = await addEditorialWords('u', '2026-12-30', { run, write, now: 9 } as never)
check(asked.length === 8 && !asked.includes('calm') && step1.total === 11 && step1.left === 2 && !step1.limited, 'first step writes 8 missing words')
check(hash.calm === '5' && hash.run === '9' && !('ran' in hash) && hash.zxqvv === '0' && !('zxqvv' in step1.added), 'base word listed, non-word skipped, old date kept')
quota = 300
const full = await addEditorialWords('u', '2026-12-30', { run, write, now: 9 } as never)
check(full.limited && full.left > 0 && asked.length === 8, 'stops at the daily allowance')

const mine = allFavourites(new Map([['own', 'a']]), new Map([['x', 'b'], ['y', 'c']]), { y: { at: '' } })
check([...mine.keys()].sort().join() === 'own,x', 'favourites = own + shared - removed')

// the browser's side: asks until none is left, or the allowance is used up
const talk = async (date: string, replies: object[]) => {
  let calls = 0
  await runJob({ uid: 'u', date }, async () => ({ status: 200, data: { added: { [`${date}-${calls}`]: 9 }, limited: false, total: 20, ...replies[calls++] } }))
  return { calls, ...getWordProgress().get(date)! }
}
const whole = await talk('d1', [{ left: 12 }, { left: 4 }, { left: 0 }])
check(whole.calls === 3 && whole.state === 'done' && allFavourites(new Map()).has('d1-2'), 'a day is added to the end')
const cutShort = await talk('d2', [{ left: 12 }, { left: 12, limited: true }])
check(cutShort.calls === 2 && cutShort.state === 'paused' && cutShort.limited, 'a day stops at the allowance')

console.log(failed ? `${failed} checks failed` : 'All dictionary checks passed.')
process.exit(failed ? 1 : 0)
