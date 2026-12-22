// Builds src/data/rootWords.json: the vocabulary of every English word bank (Mnemonic, The Hindu, Vocabulary, Synonyms &
// Antonyms, Word Usage) grouped by the Latin / Greek root each word comes from.
//
//   node --env-file=.env.local --import tsx scripts/root-words/build.mts [--limit N]
//
// 1. collect   every single-word entry, merged across banks (pronunciation, Hindi, examples, synonyms, antonyms)
// 2. classify  an AI names which roots of roots.mjs each word really comes from (at most two), or none
// 3. verify    twice: a model of a different family writes each word's real etymology and confirms or rejects every
//              root -> word claim, a second model checks the accepted ones, and where they disagree a third decides
//              (a pair is kept when 2 of the 3 accept it)
// 4. enrich    pronunciation, a usage note, how the word breaks into root + rest, a third example, and any missing
//              synonyms / antonyms; examples are kept only if they really use the word
// Every answer is cached in scripts/root-words/.cache, so the script can be stopped and run again.
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { callJson, isEnabled } from '../../api/_lib/llm.js'
import { ROOTS } from './roots.mjs'
import { VOCAB_BANK } from '../../src/data/vocabulary'
import { WORD_BANK } from '../../src/data/wordBank'
import { USAGE_WORDS } from '../../src/data/wordUsage'

const ROOT_DIR = new URL('.', import.meta.url)
const CACHE_DIR = new URL('./.cache/', ROOT_DIR)
const OUT = new URL('../../src/data/rootWords.json', ROOT_DIR)
mkdirSync(CACHE_DIR, { recursive: true })

const SYSTEM = 'You are an expert in English etymology and vocabulary teaching. Reply with one JSON object and nothing else.'
// claims come from one model family and are checked by the other, so one model's mistakes are not simply repeated
const CLASSIFIERS = ['groq/openai/gpt-oss-120b', 'gemini/gemini-3.1-flash-lite']
const VERIFIERS = ['gemini/gemini-3-flash-preview', 'gemini/gemini-3.5-flash-lite']
// a second, independent check of every claim the first one accepted: a pair is kept only when both agree
const SECOND_VERIFIERS = ['groq/openai/gpt-oss-120b', 'gemini/gemini-3-flash-preview', 'groq/openai/gpt-oss-20b']
// where the first two checks disagree, a third model decides: a pair is kept when 2 of the 3 accept it
// pairs removed on human review after the votes: the word does not come from that root
const REVIEWED_OUT = new Set([
  'fin|interminable', // Latin terminus "boundary", not finis
  'mor|morbid', // Latin morbus "disease", not mors "death"
  'gen|aboriginal', // Latin ab origine "from the beginning", not genus
  'frag|fracas', // via French / Italian, origin uncertain
  'fac|fictitious', // fingere "to shape"
  'fac|figment', // fingere
  'fac|effigy', // fingere
  'fac|fabricate', // faber "craftsman"
  'fac|fecund', // fecundus "fruitful"
  'sta|withstand', // English "stand", not Latin stare
  'sta|notwithstanding', // English "stand"
  'plic|compliant', // comply, from complere "to fill"
  'vers|overturn', // English "turn"
  'fer|prolific', // proles + facere
  'fid|trustworthy', // English "trust"
])
const TIE_BREAKERS = ['gemini/gemini-3-flash-preview', 'gemini/gemini-3.1-flash-lite', 'gemini/gemini-3.5-flash-lite']
const WRITERS = ['gemini/gemini-3-flash-preview', 'groq/openai/gpt-oss-120b', 'gemini/gemini-3.1-flash-lite', 'gemini/gemini-3.5-flash-lite']
const CONCURRENCY = 3
const limitArg = process.argv.indexOf('--limit')
const LIMIT = limitArg > 0 ? Number(process.argv[limitArg + 1]) : Infinity

// ─── cache ───────────────────────────────────────────────────────────────────

function cache<T>(name: string) {
  const file = new URL(`${name}.json`, CACHE_DIR)
  const data: Record<string, T> = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {}
  let dirty = 0
  return {
    data,
    get: (k: string) => data[k],
    set(k: string, v: T) {
      data[k] = v
      if (++dirty % 5 === 0) writeFileSync(file, JSON.stringify(data))
    },
    save: () => writeFileSync(file, JSON.stringify(data)),
  }
}

// ─── AI calls with fallback and back-off ─────────────────────────────────────

const cooldown = new Map<string, number>()
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

async function ask(models: string[], prompt: string, accept: (json: unknown) => unknown, { avoid = '' as string, maxTokens = 6000 } = {}): Promise<{ model: string; value: unknown } | null> {
  const usable = models.filter(isEnabled)
  for (let round = 0; round < 6; round++) {
    for (const id of usable) {
      if (id === avoid && usable.length > 1) continue
      if ((cooldown.get(id) ?? 0) > Date.now()) continue
      const out = await callJson(id, prompt, { timeoutMs: 120000, maxTokens, temperature: 0.2, effort: 'medium', system: SYSTEM })
      if (!out.ok) {
        if (out.cls === 'quota') cooldown.set(id, Date.now() + 65000)
        else if (out.cls === 'unavailable') cooldown.set(id, Date.now() + 3600000)
        continue
      }
      const value = accept(out.json)
      if (value) return { model: id, value }
    }
    await sleep(20000)
  }
  return null
}

async function pool<T>(items: T[], run: (item: T, i: number) => Promise<void>) {
  let next = 0
  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      while (next < items.length) {
        const i = next++
        await run(items[i], i)
      }
    }),
  )
}

const chunk = <T,>(a: T[], n: number) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n))
const clean = (s: unknown) => String(s ?? '').replace(/\s+/g, ' ').trim()
const list = (v: unknown, max = 6) => (Array.isArray(v) ? [...new Set(v.map(clean).filter(Boolean))].slice(0, max) : [])

// ─── 1. collect ──────────────────────────────────────────────────────────────

interface Word {
  key: string
  word: string
  pos: string
  meaning: string
  hindi: string
  pronunciation: string
  examples: string[]
  synonyms: string[]
  antonyms: string[]
  sources: string[]
}

const POS: Record<string, string> = { n: 'Noun', v: 'Verb', adj: 'Adjective', adv: 'Adverb', prep: 'Preposition', conj: 'Conjunction', pron: 'Pronoun' }
const posName = (p: string) => {
  const t = clean(p)
  return POS[t.toLowerCase().replace(/\.$/, '')] ?? (t ? t[0].toUpperCase() + t.slice(1) : '')
}
const titleCase = (w: string) => w.charAt(0).toUpperCase() + w.slice(1)

function collect(): Word[] {
  const byKey = new Map<string, Word>()
  const add = (source: string, raw: { word: string; pos?: string; meaning?: string; hindi?: string; pronunciation?: string; examples?: string[]; synonyms?: string[]; antonyms?: string[] }) => {
    const word = clean(raw.word)
    if (!/^[A-Za-z][A-Za-z'-]+$/.test(word)) return // single words only
    const key = word.toLowerCase()
    const w = byKey.get(key) ?? { key, word: titleCase(word), pos: '', meaning: '', hindi: '', pronunciation: '', examples: [], synonyms: [], antonyms: [], sources: [] }
    w.pos ||= posName(raw.pos ?? '')
    // the longest meaning tends to be the clearest definition
    const m = clean(raw.meaning).replace(/\.$/, '')
    if (m && (!w.meaning || (m.length > w.meaning.length && m.length < 200))) w.meaning = m
    w.hindi ||= clean(raw.hindi)
    w.pronunciation ||= clean(raw.pronunciation)
    w.examples = list([...w.examples, ...(raw.examples ?? [])], 6)
    w.synonyms = list([...w.synonyms, ...(raw.synonyms ?? [])].filter((s) => s.toLowerCase() !== key), 8)
    w.antonyms = list([...w.antonyms, ...(raw.antonyms ?? [])].filter((s) => s.toLowerCase() !== key), 8)
    if (!w.sources.includes(source)) w.sources.push(source)
    byKey.set(key, w)
  }
  const mn = JSON.parse(readFileSync(new URL('../../src/data/mnemonicVocab.json', ROOT_DIR), 'utf8'))
  const hv = JSON.parse(readFileSync(new URL('../../src/data/hinduVocab.json', ROOT_DIR), 'utf8'))
  for (const w of mn) add('mnemonic', w)
  for (const w of hv) add('hindu', w)
  for (const e of VOCAB_BANK) add('vocabulary', { word: e.term, pos: e.partOfSpeech, meaning: e.meaning, examples: [e.example, e.example2 ?? ''] })
  for (const e of WORD_BANK) add('wordbank', { word: e.word, pos: e.partOfSpeech, meaning: e.meaning, examples: [e.example], synonyms: e.synonyms, antonyms: e.antonyms })
  for (const e of USAGE_WORDS) add('usage', { word: e.word, pos: e.pos, meaning: e.meaning, synonyms: e.synonyms, examples: e.sentences.filter((s) => s.ok).map((s) => s.text) })
  return [...byKey.values()].filter((w) => w.meaning).sort((a, b) => a.key.localeCompare(b.key))
}

// ─── 2. classify ─────────────────────────────────────────────────────────────

const ROOT_IDS = new Set(ROOTS.map((r) => r.id))
const ROOT_LINES = ROOTS.map((r) => `${r.id}: ${r.forms.join('/')} (${r.origin}) = ${r.meaning}`).join('\n')

function classifyPrompt(words: Word[]) {
  return `Below is a fixed list of Latin and Greek roots (format "id: forms (origin) = meaning"), then a list of English words with their meanings.

For EACH word, give the ids of the roots from the list that the word GENUINELY comes from etymologically, at most two, most important first. Rules:
- Only real etymology counts. A similar spelling is not enough: "abate" does not contain "bat", "pedal" contains "ped" but "pedagogue" does not, "candid" has nothing to do with "cid".
- Use a root only if a learner who knows the root's meaning would recognise it in the word's meaning.
- If none of the listed roots fits, give an empty list. Many words will have none; that is fine.

ROOTS
${ROOT_LINES}

WORDS
${words.map((w) => `${w.key}: ${w.meaning}`).join('\n')}

Respond with ONLY a JSON object: {"words": [{"w": "word", "roots": ["id", ...]}]} with one entry per word, in the same order.`
}

async function classify(words: Word[]) {
  const c = cache<string[]>('classify')
  const todo = words.filter((w) => !c.get(w.key))
  console.log(`classify: ${words.length - todo.length} cached, ${todo.length} to do`)
  await pool(chunk(todo, 60), async (batch, i) => {
    const res = await ask(CLASSIFIERS, classifyPrompt(batch), (json) => {
      const rows = (json as { words?: { w?: string; roots?: unknown }[] })?.words
      if (!Array.isArray(rows)) return null
      const got = new Map(rows.map((r) => [clean(r.w).toLowerCase(), list(r.roots, 2).filter((id) => ROOT_IDS.has(id))]))
      return batch.every((w) => got.has(w.key)) ? got : null
    })
    if (!res) return console.warn(`  batch ${i} failed`)
    for (const w of batch) c.set(w.key, (res.value as Map<string, string[]>).get(w.key)!)
    c.set(`__model:${batch[0].key}`, [res.model])
    if (i % 5 === 0) console.log(`  classify batch ${i + 1}/${Math.ceil(todo.length / 60)} (${res.model})`)
  })
  c.save()
  return c
}

// ─── 3. verify ───────────────────────────────────────────────────────────────

type Root = (typeof ROOTS)[number]
const ROOT_BY_ID = new Map(ROOTS.map((r) => [r.id, r]))

function verifyPrompt(pairs: { root: Root; w: Word }[]) {
  return `Each line below claims that an English word comes from a Latin or Greek root WITH A GIVEN MEANING. Check every claim on your own.

For each claim, first write the word's real etymology in a few words (the Latin/Greek word it comes from and what that meant), then decide.
"ok" is true ONLY if the word really comes from a root with that spelling AND that meaning, so that a learner sees the meaning in the word.
Words usually have other parts too (prefixes such as a-, anti-, apo-, con-, de-, in-, and suffixes): that is expected and is NOT a reason to reject.
The question is only whether this root is genuinely ONE of the word's parts: "apathy" (a- + pathos) and "cacophony" (kakos + phone) are correct for path and phon.
Reject look-alikes and different roots with the same letters, for example:
- "accurate" is from Latin cura "care": NOT from "ac" (sharp) and NOT from "cur" (to run)
- "accrue" is from crescere "to grow": NOT from "cur" (to run)
- "adequate" is from aequus "equal": NOT from "apt" (fit)
- "pedagogue" is from Greek paid- "child": NOT from Latin "ped" (foot)
When unsure, "ok" is false.

${pairs.map((p, i) => `${i + 1}. ${p.w.key} (${p.w.meaning}) <- ${p.root.forms.join('/')} (${p.root.origin}) "${p.root.meaning}"`).join('\n')}

Respond with ONLY a JSON object: {"claims": [{"n": 1, "etymology": "...", "ok": true | false}]} with one entry per numbered line.`
}

async function verify(words: Word[], classified: ReturnType<typeof cache<string[]>>, pass: 1 | 2 | 3 = 1, first?: ReturnType<typeof cache<{ ok: boolean; why: string }>>, second?: ReturnType<typeof cache<{ ok: boolean; why: string }>>) {
  const c = cache<{ ok: boolean; why: string }>(['verify2', 'verify3', 'verify4'][pass - 1])
  const models = [VERIFIERS, SECOND_VERIFIERS, TIE_BREAKERS][pass - 1]
  const k = (id: string, w: Word) => `${id}|${w.key}`
  const claimed = (id: string, w: Word) =>
    (classified.get(w.key) ?? []).includes(id) &&
    (pass === 1 || first!.get(k(id, w))?.ok === true) &&
    // pass 3 looks only at the pairs pass 2 rejected (pass 1 having accepted them)
    (pass !== 3 || second!.get(k(id, w))?.ok === false)
  const pairs: { root: Root; w: Word }[] = []
  for (const w of words) for (const id of classified.get(w.key) ?? []) if (claimed(id, w) && c.get(`${id}|${w.key}`) === undefined) pairs.push({ root: ROOT_BY_ID.get(id)!, w })
  const jobs = chunk(pairs, 30)
  console.log(`verify pass ${pass}: ${pairs.length} claims, ${jobs.length} calls to do`)
  await pool(jobs, async (batch, i) => {
    const res = await ask(models, verifyPrompt(batch), (json) => {
      const rows = (json as { claims?: { n?: unknown; etymology?: unknown; ok?: unknown }[] })?.claims
      if (!Array.isArray(rows) || rows.length !== batch.length) return null
      const got = new Map(rows.map((r) => [Number(r.n), { ok: r.ok === true, why: clean(r.etymology) }]))
      return batch.every((_, k) => got.has(k + 1)) ? got : null
    })
    if (!res) return console.warn(`  verify batch ${i} failed`)
    batch.forEach((p, k) => c.set(`${p.root.id}|${p.w.key}`, (res.value as Map<number, { ok: boolean; why: string }>).get(k + 1)!))
    if (i % 10 === 0) console.log(`  verify ${i + 1}/${jobs.length} (${res.model})`)
  })
  c.save()
  const groups = new Map<string, Word[]>()
  for (const root of ROOTS) {
    const ok = words.filter((w) => {
      if (REVIEWED_OUT.has(k(root.id, w))) return false
      if (pass !== 3) return claimed(root.id, w) && c.get(k(root.id, w))?.ok === true
      // after the tie-break: accepted by pass 1, and by pass 2 or pass 3
      if (!(classified.get(w.key) ?? []).includes(root.id) || first!.get(k(root.id, w))?.ok !== true) return false
      return second!.get(k(root.id, w))?.ok === true || c.get(k(root.id, w))?.ok === true
    })
    if (ok.length >= 2) groups.set(root.id, ok)
  }
  return groups
}

// ─── 4. enrich ───────────────────────────────────────────────────────────────

interface Enriched {
  pronunciation: string
  usage: string
  parts: Record<string, string>
  examples: string[]
  synonyms: string[]
  antonyms: string[]
}

const stem = (w: string) => (w.length <= 4 ? w : w.replace(/(ies|es|ed|ing|e|y|s)$/, '')).toLowerCase()
/** An example counts only if it really uses the word (any inflection). */
const usesWord = (sentence: string, word: string) => new RegExp(`\\b${stem(word).replace(/[^a-z]/g, '')}[a-z]*`, 'i').test(sentence)

function enrichPrompt(items: { w: Word; roots: string[] }[]) {
  const blocks = items.map(({ w, roots }) =>
    [
      `WORD: ${w.word}`,
      `Part of speech: ${w.pos || '(give it)'}`,
      `Meaning: ${w.meaning}`,
      `Roots: ${roots.map((id) => ROOTS.find((r) => r.id === id)!).map((r) => `${r.id} = ${r.forms.join('/')} "${r.meaning}"`).join('; ')}`,
      `Existing examples (${w.examples.length}): ${w.examples.slice(0, 3).join(' | ') || 'none'}`,
      `Existing synonyms: ${w.synonyms.join(', ') || 'none'}`,
      `Existing antonyms: ${w.antonyms.join(', ') || 'none'}`,
    ].join('\n'),
  )
  return `You are preparing vocabulary cards for Indian bank/government exam aspirants. For each WORD below give:
- "pronunciation": a simple respelling with the stressed syllable in capitals, like "uh-BASH" or "BEN-uh-fit" (not IPA).
- "pos": its part of speech as one word (Noun, Verb, Adjective, Adverb).
- "usage": one or two short sentences on how the word is used: its register (formal / literary / everyday), typical contexts and common collocations, e.g. "Formal. Used of people or acts that are kind. Common in 'benevolent ruler', 'benevolent fund'."
- "parts": for EACH listed root id, how the word breaks into the root and the rest, with meanings, e.g. {"bene": "bene (well) + vol (wish) + -ent → wishing well"}.
- "examples": new natural example sentences that use the word in the given meaning, so that existing + new = 3 (give none if there are already 3 or more). Each must contain the word itself.
- "synonyms" and "antonyms": up to 4 single-word ones each, ONLY if the existing list is "none"; otherwise give [].

${blocks.join('\n\n')}

Respond with ONLY a JSON object: {"words": [{"w": "word", "pronunciation": "...", "pos": "...", "usage": "...", "parts": {"rootId": "..."}, "examples": ["..."], "synonyms": [], "antonyms": []}]} with one entry per word.`
}

async function enrich(groups: Map<string, Word[]>, byKey: Map<string, Word>) {
  const c = cache<Enriched & { pos: string }>('enrich')
  const rootsOf = new Map<string, string[]>()
  for (const [id, ws] of groups) for (const w of ws) rootsOf.set(w.key, [...(rootsOf.get(w.key) ?? []), id])
  const todo = [...rootsOf.keys()].filter((k) => !c.get(k)).map((k) => ({ w: byKey.get(k)!, roots: rootsOf.get(k)! }))
  console.log(`enrich: ${rootsOf.size - todo.length} cached, ${todo.length} to do`)
  await pool(chunk(todo, 8), async (batch, i) => {
    const res = await ask(WRITERS, enrichPrompt(batch), (json) => {
      const rows = (json as { words?: Record<string, unknown>[] })?.words
      if (!Array.isArray(rows)) return null
      const got = new Map(rows.map((r) => [clean(r.w).toLowerCase(), r]))
      return batch.every(({ w }) => got.has(w.key) && clean(got.get(w.key)!.usage) && clean(got.get(w.key)!.pronunciation)) ? got : null
    })
    if (!res) return console.warn(`  enrich batch ${i} failed`)
    for (const { w, roots } of batch) {
      const r = (res.value as Map<string, Record<string, unknown>>).get(w.key)!
      const parts: Record<string, string> = {}
      const rawParts = (r.parts && typeof r.parts === 'object' ? r.parts : {}) as Record<string, unknown>
      for (const id of roots) if (clean(rawParts[id])) parts[id] = clean(rawParts[id])
      c.set(w.key, {
        pronunciation: clean(r.pronunciation),
        pos: posName(clean(r.pos)),
        usage: clean(r.usage),
        parts,
        examples: list(r.examples, 3).filter((s) => usesWord(s, w.key) && s.length > 20),
        synonyms: list(r.synonyms, 4).filter((s) => s.toLowerCase() !== w.key),
        antonyms: list(r.antonyms, 4).filter((s) => s.toLowerCase() !== w.key),
      })
    }
    if (i % 10 === 0) console.log(`  enrich batch ${i + 1}/${Math.ceil(todo.length / 8)} (${res.model})`)
  })
  c.save()
  return c
}

// ─── main ────────────────────────────────────────────────────────────────────

const all = collect().slice(0, LIMIT)
console.log(`${all.length} single words collected`)
const byKey = new Map(all.map((w) => [w.key, w]))
const classified = await classify(all)
await verify(all, classified, 1)
await verify(all, classified, 2, cache<{ ok: boolean; why: string }>('verify2'))
const groups = await verify(all, classified, 3, cache<{ ok: boolean; why: string }>('verify2'), cache<{ ok: boolean; why: string }>('verify3'))
console.log(`${groups.size} roots with 2+ confirmed words, ${new Set([...groups.values()].flat().map((w) => w.key)).size} words`)
const enriched = await enrich(groups, byKey)

const SOURCE_ORDER = ['mnemonic', 'hindu', 'vocabulary', 'wordbank', 'usage']
const words: Record<string, unknown> = {}
const roots = ROOTS.filter((r) => groups.has(r.id)).map((r) => {
  const ws = groups
    .get(r.id)!
    .filter((w) => enriched.get(w.key))
    .sort((a, b) => a.key.localeCompare(b.key))
  for (const w of ws) {
    if (words[w.key]) continue
    const e = enriched.get(w.key)!
    const examples = list([...w.examples.filter((s) => usesWord(s, w.key)), ...e.examples], 3)
    words[w.key] = {
      word: w.word,
      pos: w.pos || e.pos,
      meaning: w.meaning,
      hindi: w.hindi || undefined,
      pronunciation: w.pronunciation || e.pronunciation,
      usage: e.usage,
      parts: e.parts,
      examples,
      synonyms: (w.synonyms.length ? w.synonyms : e.synonyms).slice(0, 5),
      antonyms: (w.antonyms.length ? w.antonyms : e.antonyms).slice(0, 5),
      sources: [...w.sources].sort((a, b) => SOURCE_ORDER.indexOf(a) - SOURCE_ORDER.indexOf(b)),
    }
  }
  return { id: r.id, forms: r.forms, meaning: r.meaning, origin: r.origin, words: ws.map((w) => w.key) }
}).filter((r) => r.words.length >= 2)

writeFileSync(OUT, JSON.stringify({ roots, words }))
console.log(`wrote ${roots.length} roots and ${Object.keys(words).length} words to src/data/rootWords.json`)
