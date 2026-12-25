// Checks the Learn English chapters, the game logic and the server's question checks. No network. Run: npm run verify:english-subject
import { readFileSync } from 'node:fs'
import { TOPICS, topicById } from '../src/data/englishSubject'
import { EVIDENCE } from '../src/data/englishSubject/research'
import { OUT, render } from './build-english-topics'
import { collectionForKey, parseCollection } from '../src/lib/sync/collections'
// @ts-expect-error plain JS module without types
import { buildJumble, buildSwaps, cleanPairs, extractQuestions, keepAgreed, practicePrompt, solvePrompt } from '../api/_lib/englishLearn.js'

const memory = new Map<string, string>()
Object.assign(globalThis, { localStorage: { getItem: (k: string) => memory.get(k) ?? null, setItem: (k: string, v: string) => void memory.set(k, v), removeItem: (k: string) => void memory.delete(k) } })
const { diffWords, prepare } = await import('../src/lib/englishSubject/session')
const game = await import('../src/lib/englishSubject/game')
const tags = await import('../src/lib/englishSubject/tagGame')
const progress = await import('../src/lib/englishSubject/progress')

let failures = 0
function check(ok: boolean, message: string) {
  if (ok) return
  failures++
  console.error('✗ ' + message)
}

/* chapters */
check(new Set(TOPICS.map((t) => t.id)).size === TOPICS.length, 'topic ids repeat')
let questions = 0
for (const t of TOPICS) {
  const rules = new Set(t.rules.map((r) => r.id))
  check(/^[a-z-]+$/.test(t.id) && t.id !== 'game', `${t.id}: bad id`)
  check(!!EVIDENCE[t.id], `${t.id}: no evidence line`)
  check(rules.size === t.rules.length, `${t.id}: rule ids repeat`)
  check(t.questions.length >= 5, `${t.id}: only ${t.questions.length} questions`)
  if (t.table) for (const row of t.table.rows) check(row.length === t.table.head.length, `${t.id}: table row "${row[0]}" has the wrong number of cells`)
  // the lessons can show **bold** only: any other asterisk would appear as it is
  check(!JSON.stringify(t).replace(/\*\*[^*]+\*\*/g, '').includes('*'), `${t.id}: a stray * in the text`)
  const pairs = t.rules.flatMap((r) => r.pairs)
  check(new Set(pairs.map((p) => p[0])).size === pairs.length, `${t.id}: an example repeats`)
  for (const r of t.rules) {
    check(r.pairs.length >= (t.group === 'grammar' ? 3 : 2), `${t.id}/${r.id}: too few examples`)
    for (const p of r.pairs) check(p[0] !== p[1] && p.every((x) => x.trim() === x && x.length > 0), `${t.id}/${r.id}: bad example "${p[0]}"`)
  }
  for (const q of t.questions) {
    questions++
    check(rules.has(q.rule), `${q.id}: unknown rule ${q.rule}`)
    check(q.why.length >= 15, `${q.id}: no explanation`)
    if (q.kind === 'error') check(q.parts.length === 4 && q.parts.every(Boolean) && q.answer >= 0 && q.answer <= 4, `${q.id}: bad error question`)
    else {
      check(q.options.length === (q.kind === 'improve' ? 4 : 5), `${q.id}: has ${q.options.length} options`)
      check(new Set(q.options).size === q.options.length, `${q.id}: options repeat`)
      check(q.answer >= 0 && q.answer <= 4, `${q.id}: bad answer`)
    }
    if (q.kind === 'improve') check(/^[^[]*\[\[[^\]]+\]\][^[]*$/.test(q.stem), `${q.id}: needs one [[phrase]]`)
    for (let i = 0; i < 20; i++) {
      const p = prepare(q, t.id)
      const want = q.kind === 'error' ? [...q.parts, 'No error'][q.answer] : (q.options[q.answer] ?? 'No improvement needed')
      check(p.options.length === 5 && p.options[p.answer] === want, `${q.id}: shuffling lost the answer`)
    }
  }
}
check(readFileSync(OUT, 'utf8').replace(/\r\n/g, '\n') === render(), `${OUT} is out of date: run npm run build:english-topics`)

/* word marking */
const d = diffWords(['He have a car.', 'He has a car.', ''])
check(d.wrong.map((w) => w.changed).join() === 'false,true,false,false', 'diffWords marks the wrong words')

/* progress */
progress.setTopicLearnt('tenses', true)
check(!!progress.learntTopics().tenses, 'chapter mark is not saved')
const q0 = topicById('tenses')!.questions[0]
progress.recordAnswer(q0, 'tenses', false)
progress.setQuestionLearnt(q0, 'tenses', true)
const saved = progress.loadRecords()[q0.id]
check(saved.n === 1 && !saved.ok && saved.m === true && !saved.q, 'question record is wrong')
for (let i = 0; i < progress.MAX_AI_SAVED + 5; i++) progress.recordAnswer({ ...q0, id: `ai-tenses-x-${i}` }, 'tenses', true)
check(Object.values(progress.loadRecords()).filter((r) => r.q).length === progress.MAX_AI_SAVED, 'AI questions are not limited')
check(!!progress.loadRecords()[q0.id], 'pruning removed a built-in record')
for (const key of ['prepbuddy:english-subject:learn', 'prepbuddy:english-subject-q:stats']) {
  const collection = collectionForKey(key)
  check(!!collection && (parseCollection(collection, memory.get(key) ?? null)?.size ?? 0) > 0, `${key} is not synced`)
}

/* game */
const all = TOPICS.map((t) => t.id)
for (const mode of ['mixed', 'quick', 'exam'] as const) {
  const rounds = game.buildFromTopics(all, mode, 20, {})
  check(rounds.length === 20 && new Set(rounds.map((r) => r.id)).size === 20, `${mode}: ${rounds.length} rounds or repeats`)
  for (const r of rounds) if (r.kind === 'tap') check(r.words.some((w) => w.changed) && r.words.some((w) => !w.changed), 'a tap round cannot be answered')
  if (mode === 'quick') check(rounds.every((r) => r.kind !== 'exam'), 'quick mode has an exam round')
}
check(game.buildFromTopics(['cloze'], 'quick', 10, {}).length === 0, 'question-type chapters have no quick rounds')
check(game.buildFromTopics(['cloze'], 'mixed', 10, {}).length === 5, 'mixed falls back to exam questions')
check(game.buildFromTopics(['subject-verb'], 'mixed', 20, {}).length === 20, 'one chapter fills a 20-round game')
check(game.buildFromPractised(progress.practised(), 10).length === 10, 'practised questions fill a game')
check(game.pointsFor(0, 0, 0) === 10 && game.pointsFor(9, 15, 15) === 25, 'points')

/* question tag game */
const tagTopic = topicById(tags.TAG_TOPIC)!
check(tags.TAG_RULES.join() === tagTopic.rules.map((r) => r.id).join(), 'tag game rules differ from the chapter rules')
const PRONOUN = /^(?:he|she|it|they|we|you|I|there)$/
const NEEDS: Record<string, RegExp> = { he: /^(is|was|has|does)/, she: /^(is|was|has|does)/, it: /^(is|was|has|does)/, they: /^(are|were|have|do(?!es))/, you: /^(are|were|have|do(?!es))/, we: /^(are|were|have|do(?!es))/ }
for (const rule of tags.TAG_RULES) {
  for (let i = 0; i < 1500; i++) {
    const item = tags.makeTagItem(rule)
    const wrong = tags.wrongTags(item)
    const [verb, pronoun, extra] = item.tag.split(' ')
    check(!!verb && PRONOUN.test(pronoun) && !extra, `${rule}: bad tag "${item.tag}"`)
    if (/^(is|was|has|do|are|were|have)/.test(verb) && NEEDS[pronoun]) check(NEEDS[pronoun].test(verb) || verb.startsWith('did'), `${rule}: "${item.tag}" does not agree`)
    check(wrong.length === 3 && new Set([item.tag, ...wrong]).size === 4 && !wrong.some((w) => item.accepted?.includes(w)), `${rule}: bad options for "${item.text}": ${wrong}`)
    check(!/undefined|  /.test(item.text + item.tag + wrong + item.why), `${rule}: broken text "${item.text}"`)
    if (rule !== 'orders') {
      const negative = /\b(not|cannot|never|seldom|rarely|hardly|nobody|no one|nothing)\b|^few |^little |I don't/i.test(item.text)
      check(item.tag.includes("n't") !== negative, `${rule}: wrong sign: ${item.text}, ${item.tag}?`)
    }
  }
  for (const mode of ['fill', 'judge'] as const) {
    const rounds = tags.buildTagGame([rule], mode, 20)
    check(rounds.length === 20, `${rule}: only ${rounds.length} different sentences`)
    for (const r of rounds) {
      if (r.kind === 'exam') check(r.item.options.length === 4 && r.item.answer >= 0, `${rule}: bad fill round`)
      if (r.kind === 'judge') check(r.pair[0] !== r.pair[1] && r.sentence === r.pair[r.isRight ? 1 : 0], `${rule}: bad judge round`)
    }
  }
}
const mixedTags = tags.buildTagGame(tags.TAG_RULES, 'mixed', 20)
check(mixedTags.filter((r) => r.kind === 'judge').length === 10 && new Set(mixedTags.map((r) => r.ruleId)).size === 10, 'a mixed tag game does not cover both kinds and every rule')

/* server checks */
const good = { kind: 'error', rule: 'v3', parts: ['He has', 'went home', 'after the', 'long meeting.'], answer: 1, fix: 'gone home', why: 'After has use the third form: gone home.' }
const kept = extractQuestions({ questions: [good, { ...good, parts: ['a', 'b'] }, { ...good, answer: 7 }, { ...good, parts: ['x y', 'b', 'c', 'd'], why: 'Option B is wrong here.' }, good] }, 'tenses')
check(kept.length === 1 && kept[0].answer === 1, 'bad AI questions are not dropped')
check(!solvePrompt(kept).includes('third form'), 'the solver can see the explanation')
const verdict = (a: object) => keepAgreed(kept, { answers: [{ q: 1, answer: 1, clear: true, fix: 'gone home', ...a }] }).length
check(verdict({}) === 1 && verdict({ fix: 'Gone home,' }) === 1, 'an agreed question is dropped')
check(verdict({ answer: 2 }) === 0 && verdict({ clear: false }) === 0, 'agreement check')
check(verdict({ fix: 'home' }) === 0 && verdict({ fix: undefined }) === 0, 'a question the checker repairs differently is kept')
check(extractQuestions({ questions: [{ ...good, fix: undefined }, { ...good, fix: 'went home' }] }, 'tenses').length === 0, 'an error without a real correction is kept')
check(cleanPairs({ pairs: [{ wrong: 'a b', right: 'a b', why: 'x' }, { wrong: 'a b', right: 'a c', why: 'x' }] }).length === 1, 'example check')
for (const t of TOPICS) check(practicePrompt(t.id).length > 500 && !practicePrompt(t.id).includes('undefined'), `${t.id}: bad prompt`)
const line = ['One first.', 'Two next.', 'Three then.', 'Four after.', 'Five last.']
for (let i = 0; i < 200; i++) {
  const js = buildJumble({ sentences: line, links: ['a', 'b', 'c', 'd'] })
  const shown = js[0].passage.split('\n')
  const at = (n: number) => shown[js[n].answer].slice(3)
  check(js.length === 4 && at(0) === line[0] && at(2) === line[3] && at(3) === line[4] && shown.map((x: string) => x.slice(3)).join() !== line.join(), 'jumble key')
  const before = js[1].stem.match(/after ([A-E])/)![1]
  const prev = shown.find((x: string) => x.startsWith(before))!.slice(3)
  check(line.indexOf(at(1)) === line.indexOf(prev) + 1, 'jumble "comes after" key')
  const [sw] = buildSwaps({ items: [{ sentence: 'The new policy will reduce the burden on small farmers.', marked: ['policy', 'reduce', 'burden', 'farmers'], swap: [1, 0], why: 'a noun is needed after new' }] })
  check(sw.options[sw.answer] === 'A and B' && sw.stem.includes('new (A) reduce will (B) policy') && sw.stem.includes('(D) farmers."') && new Set(sw.options).size === 5, 'swap key')
}

console.log(`${TOPICS.length} chapters, ${TOPICS.reduce((n, t) => n + t.rules.length, 0)} rules, ${TOPICS.reduce((n, t) => n + t.rules.reduce((m, r) => m + r.pairs.length, 0), 0)} example pairs, ${questions} questions`)
if (failures) {
  console.error(`${failures} problem(s)`)
  process.exit(1)
}
console.log('All Learn English checks passed.')
