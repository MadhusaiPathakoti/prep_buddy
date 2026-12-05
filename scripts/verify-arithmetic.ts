// Verification harness for the Arithmetic practice chapters.  Run:  npx tsx scripts/verify-arithmetic.ts   (SETS=n for more sets)
// For every chapter and level it builds many practice sets and checks that
//   - every question is well formed (5 distinct options, one correct, readable text) and sets never repeat a question,
//   - the same seed always gives the same set (the server relies on that to re-create a question before banking it),
//   - EVERY question has a shortcut, and the shortcut's final value is the question's real answer (when the answer is "None of
//     these", the shortcut's value must match none of the other options),
//   - every template a level names is exercised.
import { readFileSync } from 'node:fs'
import { addPractice, cleanPracticeInput } from '../api/_lib/qbAddPractice.js'
import * as bundled from '../api/_lib/arithGen.generated.js'
import { questionKey } from '../api/_lib/qbankKey.js'
import { questionKeyOf } from '../src/lib/arithmetic/bankKey'
import { bundleArithServer, OUT_FILE } from './arith-server-bundle'
import { CHAPTERS as ALL_CHAPTERS, LEVELS, MAX_QUESTIONS, generatePractice, type PracticeQuestion } from '../src/lib/arithmetic/chapters'

const SETS = Number(process.env.SETS ?? 40)
// CHAPTER=percentage,profit-loss checks only those chapters; SKIP_BUNDLE=1 skips the server-bundle comparison (for work in progress).
const ONLY = process.env.CHAPTER?.split(',').filter(Boolean)
const CHAPTERS = ONLY ? ALL_CHAPTERS.filter((c) => ONLY.includes(c.id)) : ALL_CHAPTERS
if (ONLY && CHAPTERS.length !== ONLY.length) throw new Error(`unknown chapter in CHAPTER=${process.env.CHAPTER}`)
let failures = 0
const fail = (msg: string) => {
  failures++
  if (failures <= 30) console.error('FAIL', msg)
}

/** A number from option text such as "₹2,880", "14.5 km/h", "12%", "−3" (the real minus sign); null for ratios and text. */
function numberOf(text: string): number | null {
  if (/:/.test(text) || /none of these/i.test(text)) return null
  const m = /^[^\d−-]*([−-]?[\d,]*\.?\d+)/.exec(text.trim())
  if (!m) return null
  return Number(m[1].replace(/,/g, '').replace('−', '-'))
}
const same = (a: number, b: number) => Math.abs(a - b) < 0.006
const norm = (s: string) => s.replace(/\s+/g, '')

function check(q: PracticeQuestion, where: string) {
  if (q.options.length !== 5 || new Set(q.options).size !== 5) fail(`${where}: options not 5 distinct: ${JSON.stringify(q.options)}`)
  if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer > 4) fail(`${where}: answer index ${q.answer}`)
  if (/NaN|undefined|Infinity|\[object|null/.test(q.stem + q.options.join(' ') + q.working + q.shortcut.join(' '))) fail(`${where}: bad text in\n${q.stem}\n${q.shortcut.join('\n')}`)
  if (q.shortcut.length < 1 || q.shortcut.length > 6 || q.shortcut.some((l) => l.length < 5 || l.length > 260)) fail(`${where}: shortcut shape ${JSON.stringify(q.shortcut)}`)
  if (q.shortcutValue === '' || q.shortcut[0] === 'Use the standard method shown in the working below.') {
    fail(`${where}: no shortcut for ${q.template}:\n${q.stem}`)
    return
  }
  const correct = q.options[q.answer]
  const isNone = /none of these/i.test(correct)
  if (typeof q.shortcutValue === 'string') {
    if (!isNone && norm(correct) !== norm(q.shortcutValue)) fail(`${where}: shortcut says ${q.shortcutValue} but the answer is ${correct}\n${q.stem}\n${q.shortcut.join('\n')}`)
    if (isNone && q.options.some((o, i) => i !== q.answer && norm(o) === norm(q.shortcutValue as string))) fail(`${where}: answer is "None of these" but the shortcut value ${q.shortcutValue} is an option`)
    return
  }
  if (isNone) {
    const clash = q.options.find((o, i) => i !== q.answer && numberOf(o) !== null && same(numberOf(o) as number, q.shortcutValue as number))
    if (clash) fail(`${where}: answer is "None of these" but the shortcut value ${q.shortcutValue} equals option "${clash}"\n${q.stem}`)
    return
  }
  const want = numberOf(correct)
  if (want === null) fail(`${where}: cannot read the correct option "${correct}"`)
  else if (!same(want, q.shortcutValue)) fail(`${where}: shortcut ends at ${q.shortcutValue} but the answer is ${correct}\n${q.stem}\n${q.shortcut.join('\n')}\nworking: ${q.working.replace(/\n/g, ' | ')}`)
}

const usage = new Map<string, number>()
let questions = 0
for (const chapter of CHAPTERS) {
  for (const level of LEVELS) {
    const used = new Set<string>()
    for (let i = 0; i < SETS; i++) {
      const seed = 1000 + i * 7919 + chapter.id.length
      const count = [5, 10, 15, 20, MAX_QUESTIONS][i % 5]
      let set: PracticeQuestion[]
      try {
        set = generatePractice(chapter.id, level, count, seed)
      } catch (e) {
        fail(`${chapter.id}/${level}: could not generate ${count} (seed ${seed}): ${(e as Error).message}`)
        continue
      }
      if (set.length !== count) fail(`${chapter.id}/${level}: asked for ${count}, got ${set.length}`)
      if (new Set(set.map((q) => q.stem)).size !== set.length) fail(`${chapter.id}/${level}: a question repeated within a set`)
      for (const q of set) {
        questions++
        used.add(q.template)
        usage.set(q.template, (usage.get(q.template) ?? 0) + 1)
        if (q.topic !== chapter.topic || q.chapter !== chapter.id || q.level !== level) fail(`${chapter.id}/${level}: wrong tags on ${q.id}`)
        check(q, `${chapter.id}/${level}/${q.template}`)
      }
      // the same seed gives the same set
      if (i < 6) {
        const again = generatePractice(chapter.id, level, count, seed)
        if (JSON.stringify(again) !== JSON.stringify(set)) fail(`${chapter.id}/${level}: seed ${seed} did not reproduce the same set`)
      }
    }
    for (const name of chapter.levels[level]) if (!used.has(name)) fail(`${chapter.id}/${level}: template ${name} was never produced in ${SETS} sets`)
  }
}

// ------------------------------------------------------------------------------- the server bundle matches the sources
if (!process.env.SKIP_BUNDLE) {
  const onDisk = readFileSync(OUT_FILE, 'utf8').replace(/\r\n/g, '\n')
  const fresh = (await bundleArithServer()).replace(/\r\n/g, '\n')
  if (onDisk !== fresh) fail('api/_lib/arithGen.generated.js is out of date: run  npm run build:arith-server')
  let compared = 0
  for (const chapter of CHAPTERS) {
    for (const level of LEVELS) {
      for (const seed of [3, 4242, 987654321]) {
        const a = JSON.stringify(generatePractice(chapter.id, level, 12, seed))
        const b = JSON.stringify(bundled.generatePractice(chapter.id, level, 12, seed))
        compared++
        if (a !== b) fail(`the server bundle makes a different ${chapter.id}/${level} set from seed ${seed} than the app does`)
      }
    }
  }
  if (compared < 50) fail('bundle comparison did not run')
  // the browser computes the same bank key as the server
  for (const q of generatePractice('time-work', 'hard', 30, 11).concat(generatePractice('compound-interest', 'medium', 30, 12))) {
    if ((await questionKeyOf(q.stem, q.options)) !== questionKey(q.stem, q.options)) fail(`browser and server keys differ for: ${q.stem}`)
  }
  const shuffled = generatePractice('simple-interest', 'easy', 1, 5)[0]
  if ((await questionKeyOf(shuffled.stem, [...shuffled.options].reverse())) !== questionKey(shuffled.stem, shuffled.options)) fail('the key must not depend on option order')
}

// ------------------------------------------------------------------------------------------ adding to the bank (fake storage)
{
  type Res = { index: number; status: string; id?: string; question?: Record<string, unknown>; entry?: Record<string, unknown>; listed?: boolean }
  const stored = new Map<string, Record<string, unknown>>()
  const listed = new Map<string, Record<string, unknown>>()
  const fakeSeedIds = new Set<string>()
  let similarOf: string | null = null
  let indexDown = false
  let racing = false
  const fakeUsers = {
    has: (id: string) => stored.has(id),
    get size() {
      return stored.size
    },
    similar: {
      ids: new Map<string, string>(),
      add(id: string, sig: { n: string; w: string }) {
        this.ids.set(`${sig.n}|${sig.w}`, id)
      },
      find(sig: { n: string; w: string }) {
        return this.ids.get(`${sig.n}|${sig.w}`) ?? null
      },
    },
  }
  const deps = () => ({
    seed: { has: (id: string) => fakeSeedIds.has(id), similar: { find: () => similarOf } },
    loadUsers: async () => fakeUsers,
    createQuestion: async (q: Record<string, unknown>) => {
      if (racing) return 'exists'
      stored.set(String(q.id), q)
      return 'created'
    },
    putIndex: async (e: Record<string, unknown>) => {
      if (indexDown) throw new Error('redis down')
      listed.set(String(e.id), e)
    },
    now: () => Date.parse('2026-12-01T10:00:00Z'),
  })
  const user = { uid: 'u1' }
  const input = (chapter: string, level: string, count: number, seed: number, indexes: number[], stems?: string[]) => {
    const made = generatePractice(chapter as never, level as never, count, seed)
    return cleanPracticeInput({ chapter, level, count, seed, picks: indexes.map((i, k) => ({ index: i, stem: stems?.[k] ?? made[i].stem })) })
  }
  const run = async (inp: ReturnType<typeof input>, d: unknown = deps()) => ((await addPractice(inp, user, d as never)).body as { results: Res[] }).results
  const set = generatePractice('time-work', 'medium', 6, 99)

  // one question
  const [r1] = await run(input('time-work', 'medium', 6, 99, [2]))
  if (r1.status !== 'added') fail(`first add should be added, got ${JSON.stringify(r1).slice(0, 200)}`)
  else {
    const q = r1.question as Record<string, unknown>
    const want = set[2]
    if (r1.id !== questionKey(want.stem, want.options)) fail('id must be the standard question key')
    if (q.stem !== want.stem || JSON.stringify(q.options) !== JSON.stringify(want.options) || q.answer !== want.answer) fail('the stored question must be the server-made one')
    if (q.topic !== 'time-work' || q.difficulty !== 'medium' || q.trust !== 'proven' || q.source !== 'user' || q.solution !== want.working) fail('stored fields wrong')
    if (q.shortcut !== want.shortcut.join('\n')) fail('the shortcut should be kept')
    if ('addedBy' in q) fail('who added it must not be sent back')
    if (stored.get(String(r1.id))?.addedBy !== 'u1') fail('addedBy kept in storage')
    if (!r1.listed || !listed.has(String(r1.id))) fail('should be in the list')
  }
  // all of the set at once: the one already there is skipped, the rest are added
  const all = await run(input('time-work', 'medium', 6, 99, [0, 1, 2, 3, 4, 5]))
  if (all.map((r) => r.status).join() !== 'added,added,duplicate,added,added,added') fail(`add all should skip the one already there: ${all.map((r) => r.status)}`)
  if (stored.size !== 6) fail(`six questions should be stored, found ${stored.size}`)
  const again = await run(input('time-work', 'medium', 6, 99, [0, 1, 2, 3, 4, 5]))
  if (!again.every((r) => r.status === 'duplicate')) fail('adding the whole set twice should be all duplicates')
  if (stored.size !== 6) fail('duplicates must not be stored')

  // a launch question and a near-copy
  const other = generatePractice('boats-streams', 'easy', 3, 5)
  fakeSeedIds.add(questionKey(other[1].stem, other[1].options))
  const [sd] = await run(input('boats-streams', 'easy', 3, 5, [1]))
  if (sd.status !== 'duplicate' || sd.id !== questionKey(other[1].stem, other[1].options)) fail('a launch question should be a duplicate, pointing at it')
  similarOf = 'q-aaaaaaaaaaaaaaaaaaaa'
  const [sr] = await run(input('boats-streams', 'easy', 3, 5, [0]))
  if (sr.status !== 'similar' || sr.id !== similarOf) fail('a near-copy should be reported as similar')
  similarOf = null

  // a stale page, a lost race, a list that is down, a full bank
  const [stale] = await run(input('simple-interest', 'hard', 5, 8, [1], ['an old wording of the question']))
  if (stale.status !== 'outdated') fail('a changed question should be reported as outdated')
  racing = true
  const [race] = await run(input('simple-interest', 'hard', 5, 8, [0]))
  if (race.status !== 'duplicate') fail('a question saved by someone a moment earlier is a duplicate')
  racing = false
  indexDown = true
  const [down] = await run(input('simple-interest', 'hard', 5, 8, [2]))
  if (down.status !== 'added' || down.listed !== false) fail('with the list down the question is still saved, just not listed')
  indexDown = false
  const [full] = await run(input('compound-interest', 'easy', 5, 21, [0]), { ...deps(), loadUsers: async () => ({ ...fakeUsers, has: () => false, size: 6000 }) })
  if (full.status !== 'full') fail('a full bank should report full')

  // input cleaning
  const refuses = (body: unknown, why: string) => {
    try {
      cleanPracticeInput(body)
      fail(`${why}: should be refused`)
    } catch (e) {
      if ((e as Error).name !== 'BadInput') fail(`${why}: wrong error ${String(e)}`)
    }
  }
  const ok = { chapter: 'time-work', level: 'easy', count: 5, seed: 7, picks: [{ index: 0, stem: 'x' }] }
  cleanPracticeInput(ok)
  refuses(null, 'no body')
  refuses({ ...ok, chapter: 'geometry' }, 'unknown chapter')
  refuses({ ...ok, chapter: { toString: () => 'time-work' } }, 'chapter must be a string')
  refuses({ ...ok, level: 'insane' }, 'unknown level')
  refuses({ ...ok, count: 0 }, 'zero questions')
  refuses({ ...ok, count: 31 }, 'too many questions')
  refuses({ ...ok, count: 5.5 }, 'fractional count')
  refuses({ ...ok, seed: -1 }, 'negative seed')
  refuses({ ...ok, seed: 2 ** 32 }, 'seed too big')
  refuses({ ...ok, picks: [] }, 'nothing picked')
  refuses({ ...ok, picks: [{ index: 5, stem: 'x' }] }, 'index past the end')
  refuses({ ...ok, picks: [{ index: 0, stem: 'x' }, { index: 0, stem: 'x' }] }, 'a question twice')
  refuses({ ...ok, picks: [{ index: 0, stem: 'x'.repeat(800) }] }, 'stem too long')
  refuses({ ...ok, picks: [{ index: '0', stem: 'x' }] }, 'index as text')
  // a request cannot make the server store text of its own: whatever stem is claimed, only the generated question is stored
  const [sneaky] = await run(cleanPracticeInput({ ...ok, picks: [{ index: 0, stem: 'Evil question? 2 + 2 = 5' }] }))
  if (sneaky.status !== 'outdated') fail('invented text must never be stored')
  if ([...stored.values()].some((q) => /Evil/.test(String(q.stem)))) fail('invented text reached storage')
}

// a different seed gives a different set
const a = generatePractice('time-work', 'medium', 10, 1).map((q) => q.stem).join('|')
const b = generatePractice('time-work', 'medium', 10, 2).map((q) => q.stem).join('|')
if (a === b) fail('two seeds gave the same set')

const unused = [...usage.entries()].sort((x, y) => x[1] - y[1]).slice(0, 3)
console.log(`${failures === 0 ? 'OK' : 'FAILED'}: ${questions} questions in ${CHAPTERS.length * LEVELS.length * SETS} sets across ${CHAPTERS.length} chapters × 3 levels, ${usage.size} templates (rarest: ${unused.map(([n, c]) => `${n} ${c}`).join(', ')})`)
process.exit(failures === 0 ? 0 : 1)
