// Checks the PrepBuddy Dictionary without calling the AI:  node --import tsx scripts/verify-dictionary.ts
import { acceptEntry, cleanSvg, cleanTerm, wordId as serverId } from '../api/_lib/dictionary.js'
import { parseField, parseValue } from '../api/_lib/userSync.js'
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
  found: true, word, ipa: '/x/', say: 'X', trick: 'Trick.', scene: 'A dog runs.',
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

const dots = '<circle r="3"/>'.repeat(8)
check(cleanSvg(`<svg viewBox='0 0 9 9'>${dots}</svg>`)?.includes('xmlns='), 'a good drawing is kept')
for (const bad of [`<svg>${dots}<script>x</script></svg>`, `<svg>${dots}<g></svg>`, `<svg>${dots}<text>hi</text></svg>`, '<svg></svg>', 'none']) check(cleanSvg(bad) === null, `drawing refused: ${bad.slice(-30)}`)
check(!/onload|href|http:\/\/a|onclick/.test(cleanSvg(`<svg onload="a()">${dots}<a href="javascript:1"></a><rect onclick="b()" fill="url(http://a)"/></svg>`) ?? 'onload'), 'unsafe parts are dropped')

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

console.log(failed ? `${failed} checks failed` : 'All dictionary checks passed.')
process.exit(failed ? 1 : 0)
