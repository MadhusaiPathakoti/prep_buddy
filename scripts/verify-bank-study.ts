// Verifies the study tools of the shared banks (Idioms, One Word Substitution, Phrasal Verbs) and their bundled data:
//  - every bundled entry is well formed, ids are unique, the three banks carry TWO distinct example sentences each;
//  - the Synonyms/Antonyms word bank additions are well formed;
//  - "Learn today" works with entry ids as keys, and revise stats are kept per bank;
//  - the revise game picks the right favourites (freshest / weakest / random, freshness window) and builds fair questions
//    in both directions (one right answer, three different wrong ones, nothing that could also be right).
// Run: npx tsx scripts/verify-bank-study.ts

import { IDIOMS_BANK } from '../src/data/idioms'
import { ONE_WORD_BANK } from '../src/data/oneWordSubstitutes'
import { PHRASAL_VERBS_BANK } from '../src/data/phrasalVerbs'
import { VOCAB_BANK } from '../src/data/vocabulary'
import { WORD_BANK } from '../src/data/wordBank'
import { buildReviseQuestions, createBankStudy, createStatsStore, examplesOf, pickRevisionEntries, tooSimilar } from '../src/lib/bankStudy'
import { isNewWord } from '../src/lib/dailyLearn'
import type { BankEntry } from '../src/lib/types'

const mem = new Map<string, string>()
;(globalThis as { localStorage?: unknown }).localStorage = {
  getItem: (k: string) => (mem.has(k) ? (mem.get(k) as string) : null),
  setItem: (k: string, v: string) => void mem.set(k, String(v)),
  removeItem: (k: string) => void mem.delete(k),
}

let failures = 0
let passed = 0
const check = (name: string, ok: boolean, detail = '') => {
  if (ok) {
    passed++
    console.log(`  ok   ${name}`)
  } else {
    failures++
    console.error(`  FAIL ${name}${detail ? ` — ${detail}` : ''}`)
  }
}

const banks: { name: string; bank: BankEntry[]; ows: boolean }[] = [
  { name: 'Idioms', bank: IDIOMS_BANK, ows: false },
  { name: 'One Word Substitution', bank: ONE_WORD_BANK, ows: true },
  { name: 'Phrasal Verbs', bank: PHRASAL_VERBS_BANK, ows: false },
]

console.log('== bundled data')
for (const { name, bank, ows } of banks) {
  const ids = new Set(bank.map((e) => e.id))
  check(`${name}: ${bank.length} entries, ids unique`, ids.size === bank.length)
  check(`${name}: ids are valid slugs (no "custom-" prefix, sync-safe)`, bank.every((e) => /^[a-z0-9-]{1,120}$/.test(e.id) && !e.id.startsWith('custom-')))
  const termMax = ows ? 2000 : 100
  const meaningMax = ows ? 100 : 2000
  const bad = bank.filter(
    (e) =>
      !e.term.trim() ||
      !e.meaning.trim() ||
      e.term.length >= termMax ||
      e.meaning.length >= meaningMax ||
      e.hint.length >= 300 ||
      !['easy', 'medium', 'hard'].includes(e.difficulty) ||
      /[ऀ-ॿ]/.test(`${e.term}${e.meaning}${e.example}${e.example2 ?? ''}`),
  )
  check(`${name}: every entry has the required fields within the Firestore size limits`, bad.length === 0, bad.slice(0, 3).map((e) => e.id).join(', '))
  const noTwo = bank.filter((e) => examplesOf(e).length !== 2)
  check(`${name}: every entry has two distinct example sentences`, noTwo.length === 0, noTwo.slice(0, 5).map((e) => e.id).join(', '))
  const keys = bank.map((e) => (ows ? e.meaning : e.term).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim())
  const dup = keys.filter((k, i) => keys.indexOf(k) !== i)
  check(`${name}: no entry appears twice`, dup.length === 0, [...new Set(dup)].slice(0, 5).join(', '))
  const hard = bank.filter((e) => e.difficulty === 'hard').length
  const easy = bank.filter((e) => e.difficulty === 'easy').length
  check(`${name}: all three difficulty levels are well populated (${easy} easy / ${bank.length - easy - hard} medium / ${hard} hard)`, easy >= 20 && hard >= 20 && bank.length - easy - hard >= 20)
  if (ows) {
    const leaks = bank.filter((e) => e.meaning.length >= 6 && new RegExp(`\\b${e.meaning.toLowerCase().replace(/[^a-z]/g, '')}\\b`).test(e.hint.toLowerCase()))
    check(`${name}: no hint contains its own answer`, leaks.length === 0, leaks.slice(0, 5).map((e) => e.id).join(', '))
    const missing = bank.filter((e) => {
      const w = e.meaning.toLowerCase()
      const stem = w.slice(0, Math.max(4, w.length - 3))
      return !examplesOf(e).every((s) => s.toLowerCase().includes(stem))
    })
    check(`${name}: both examples use the answer word`, missing.length <= 12, `${missing.length}: ${missing.slice(0, 8).map((e) => e.id).join(', ')}`)
  }
}

console.log('== vocabulary')
{
  const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '')
  const terms = VOCAB_BANK.map((e) => norm(e.term))
  check(`${VOCAB_BANK.length} words, ids unique`, new Set(VOCAB_BANK.map((e) => e.id)).size === VOCAB_BANK.length)
  check('no word appears twice', new Set(terms).size === terms.length, terms.filter((t, i) => terms.indexOf(t) !== i).slice(0, 5).join(', '))
  const bad = VOCAB_BANK.filter(
    (e) =>
      !/^[a-z0-9-]{1,120}$/.test(e.id) || e.id.startsWith('custom-') ||
      !e.term.trim() || e.term.length >= 100 || !e.meaning.trim() || !e.example.trim() || !e.partOfSpeech || !e.hint || e.hint.length >= 300 ||
      !['easy', 'medium', 'hard'].includes(e.difficulty) ||
      /[\u0900-\u097f\ufffd]/.test(JSON.stringify(e)),
  )
  check('every word has the required fields within the size limits', bad.length === 0, bad.slice(0, 5).map((e) => e.id).join(', '))
  const listed = VOCAB_BANK.filter((e) => e.synonyms || e.antonyms)
  const clash = listed.filter((e) => [...(e.synonyms ?? []), ...(e.antonyms ?? [])].some((s) => norm(s) === norm(e.term)) || e.synonyms?.some((s) => e.antonyms?.includes(s)))
  check(`${listed.length} words list synonyms / antonyms, none of them the word itself or on both lists`, listed.length > 0 && clash.length === 0, clash.slice(0, 5).map((e) => e.id).join(', '))
  const leaks = listed.filter((e) => norm(e.hint).includes(norm(e.term)))
  check('no magazine hint contains its own word', leaks.length === 0, leaks.slice(0, 5).map((e) => e.id).join(', '))
}

console.log('== synonyms / antonyms word bank')
{
  const ids = new Set(WORD_BANK.map((w) => w.id))
  check(`${WORD_BANK.length} words, ids unique`, ids.size === WORD_BANK.length)
  const words = WORD_BANK.map((w) => w.word.toLowerCase().replace(/[^a-z]/g, ''))
  check('no word appears twice', new Set(words).size === words.length, words.filter((w, i) => words.indexOf(w) !== i).slice(0, 5).join(', '))
  const bad = WORD_BANK.filter(
    (w) =>
      !w.word.trim() ||
      !w.meaning.trim() ||
      !w.example.trim() ||
      !w.partOfSpeech.trim() || w.partOfSpeech.length >= 30 ||
      w.synonyms.length > 19 ||
      w.antonyms.length > 19 ||
      !['easy', 'medium', 'hard'].includes(w.difficulty) ||
      /[ऀ-ॿ]/.test(JSON.stringify(w)),
  )
  check('every word is well formed within the Firestore limits', bad.length === 0, bad.slice(0, 5).map((w) => w.id).join(', '))
  const both = WORD_BANK.filter((w) => w.synonyms.some((s) => w.antonyms.map((a) => a.toLowerCase()).includes(s.toLowerCase())))
  check('no word is listed as both a synonym and an antonym of the same word', both.length === 0, both.slice(0, 5).map((w) => w.id).join(', '))
  check('most words carry synonyms or antonyms to quiz on', WORD_BANK.filter((w) => w.synonyms.length + w.antonyms.length > 0).length > WORD_BANK.length * 0.95)
}

console.log('== Learn today with entry ids')
{
  const study = createBankStudy({
    bankKey: 'verify-bank',
    basePath: '/x',
    title: 'X',
    noun: 'idiom',
    nounPlural: 'idioms',
    swapped: false,
    pronounce: null,
    forward: { label: 'f', hint: '', ask: '' },
    reverse: { label: 'r', hint: '', ask: '' },
  })
  const ids = IDIOMS_BANK.map((e) => e.id)
  const set1 = study.learn.getTodaySet(ids)
  check('a day has the default 10 entries, distinct, from the bank', set1.length === 10 && new Set(set1).size === 10 && set1.every((id) => ids.includes(id)))
  check('the same set all day', study.learn.getTodaySet(ids).join() === set1.join())
  study.learn.markLearned(set1[0])
  const p = study.learn.getProgress()
  check('learned entries are filed under their id', Object.keys(p.learned).join() === set1[0])
  check('a learned entry does not count as new', ids.filter((id) => isNewWord(id, p.learned)).length === ids.length - 1 && !isNewWord(set1[0], p.learned))
  check('they are saved under prepbuddy:<bank>:learn (the key the account sync maps)', mem.has('prepbuddy:verify-bank:learn'))
  study.learn.unmarkLearned(set1[0])
  check('un-marking removes it', Object.keys(study.learn.getProgress().learned).length === 0)
  // ids that disappeared from the bank (deleted entries) are dropped from a stored day instead of breaking it
  const shrunk = ids.filter((id) => !set1.slice(0, 3).includes(id))
  check('a stored day drops entries deleted since', study.learn.getTodaySet(shrunk).every((id) => shrunk.includes(id)))
}

console.log('== revise stats')
{
  const a = createStatsStore('verify-a')
  const b = createStatsStore('verify-b')
  a.recordAnswer('x', true)
  a.recordAnswer('x', false)
  b.recordAnswer('y', true)
  const sa = a.getStats()
  check('right / wrong / last are kept per entry', sa.x.right === 1 && sa.x.wrong === 1 && sa.x.last === 'wrong' && typeof sa.x.at === 'string')
  check('each bank has its own stats', !('y' in sa) && 'y' in b.getStats())
  check('stored under prepbuddy:<bank>:stats', mem.has('prepbuddy:verify-a:stats') && mem.has('prepbuddy:verify-b:stats'))
  mem.set('prepbuddy:verify-a:stats', '{not json')
  check('unreadable stats are treated as empty', Object.keys(a.getStats()).length === 0)
}

console.log('== picking revision entries')
{
  const bank = IDIOMS_BANK.slice(0, 40)
  const day = 24 * 60 * 60 * 1000
  const favs = new Map<string, string | null>()
  bank.slice(0, 12).forEach((e, i) => favs.set(e.id, new Date(Date.now() - i * day * 0.5 - 1000).toISOString()))
  favs.set(bank[20].id, null) // saved before dates were tracked
  const none = {}
  check('only favourites are asked', pickRevisionEntries(bank, favs, null, 'random', 50, none).every((e) => favs.has(e.id)))
  check('count caps the session', pickRevisionEntries(bank, favs, null, 'random', 5, none).length === 5)
  const fresh = pickRevisionEntries(bank, favs, null, 'fresh', 4, none)
  check('freshest first', fresh.map((e) => e.id).join() === bank.slice(0, 4).map((e) => e.id).join())
  const inWindow = pickRevisionEntries(bank, favs, 3, 'fresh', 50, none)
  check('the freshness window drops older (and undated) favourites', inWindow.length > 0 && inWindow.every((e) => favs.get(e.id) && Date.now() - new Date(favs.get(e.id) as string).getTime() <= 3 * day) && !inWindow.some((e) => e.id === bank[20].id))
  const stats = {
    [bank[3].id]: { right: 1, wrong: 0, last: 'right' as const, at: new Date(Date.now() - 1000).toISOString() },
    [bank[5].id]: { right: 0, wrong: 1, last: 'wrong' as const, at: new Date().toISOString() },
    [bank[7].id]: { right: 2, wrong: 0, last: 'right' as const, at: new Date(Date.now() - 9 * day).toISOString() },
  }
  const weak = pickRevisionEntries(bank, favs, null, 'weak', 50, stats).map((e) => e.id)
  check('weakest first: missed last time, then never asked, then asked longest ago', weak[0] === bank[5].id && weak.indexOf(bank[7].id) < weak.indexOf(bank[3].id) && weak.indexOf(bank[0].id) < weak.indexOf(bank[7].id))
}

console.log('== questions')
{
  for (const { name, bank } of banks) {
    const entries = bank.slice(0, 60)
    for (const mode of ['forward', 'reverse', 'mixed'] as const) {
      const qs = buildReviseQuestions(bank, entries, mode)
      check(`${name} / ${mode}: one question per entry`, qs.length === entries.length && new Set(qs.map((q) => q.entry.id)).size === entries.length)
      check(`${name} / ${mode}: four distinct options including the answer`, qs.every((q) => q.options.length === 4 && new Set(q.options).size === 4 && q.options.includes(q.answer)))
      check(
        `${name} / ${mode}: the right side is asked`,
        qs.every((q) => (q.kind === 'forward' ? q.prompt === q.entry.term && q.answer === q.entry.meaning : q.prompt === q.entry.meaning && q.answer === q.entry.term)),
      )
      check(`${name} / ${mode}: no wrong option is near-identical to the answer`, qs.every((q) => q.options.filter((o) => o !== q.answer).every((o) => !tooSimilar(o, q.answer))))
      if (mode !== 'mixed') check(`${name} / ${mode}: every question goes the same way`, qs.every((q) => q.kind === mode))
    }
    const kinds = new Set(buildReviseQuestions(bank, bank.slice(0, 80), 'mixed').map((q) => q.kind))
    check(`${name}: mixed uses both directions`, kinds.size === 2)
  }
  check('tooSimilar sees a shared meaning', tooSimilar('To leave a place quickly', 'To leave quickly') && !tooSimilar('To stop trying', 'To take care of'))
}

console.log(failures === 0 ? `\nAll ${passed} bank-study checks passed.` : `\n${failures} check(s) FAILED (${passed} passed).`)
process.exit(failures === 0 ? 0 : 1)
