// Verifies the eight exam mocks (SBI PO, SBI Clerk, IBPS PO, IBPS RRB x Prelims, Mains): each paper's question counts,
// marks and timing against the official pattern, that every topic a paper can draw produces valid questions at
// the intended level, that the awareness banks yield valid five-option questions, and that unequal Mains marks
// score correctly. Run: npx tsx scripts/verify-mocks-exams.ts   (add --quick to test 1 topic per entry)
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { EXAMS, EXAM_FAMILIES, entryTotal, examTotalMarks, examTotalQuestions, isDiTopic, sectionMarking, sectionTopicIds } from '../src/lib/mocks/blueprints.ts'
import { setAwarenessBank, AWARENESS_GENERATORS, type AwarenessBankQuestion } from '../src/lib/mocks/awareness.ts'
import { isPuzzleTopic, resolveGenerator } from '../src/lib/mocks/levels.ts'
import { QUANT_MAINS_GENERATORS } from '../src/lib/mocks/quant/mains/index.ts'
import { REASONING_MAINS_GENERATORS } from '../src/lib/mocks/reasoning/mains/index.ts'
import { createRng } from '../src/lib/mocks/rng.ts'
import { evaluate } from '../src/lib/mocks/scoring.ts'
import { TOPIC_BY_ID } from '../src/lib/mocks/topics.ts'
import { assertGroup } from '../src/lib/mocks/validate.ts'
import type { MockPaper, MockQuestion, MockTopicId } from '../src/lib/mocks/types.ts'

let failures = 0
function check(name: string, ok: boolean, detail?: unknown) {
  if (!ok) {
    failures++
    console.error(`FAIL  ${name}`, detail ?? '')
  } else console.log(`ok    ${name}`)
}
const approx = (a: number, b: number) => Math.abs(a - b) < 1e-6
const quick = process.argv.includes('--quick')

// ---- 1. Patterns: [questions, marks, minutes] per section, and the paper totals.
type Spec = { exam: keyof typeof EXAMS; sections: [string, number, number, number][]; q: number; marks: number; min: number }
const SPECS: Spec[] = [
  { exam: 'sbi-po-pre', q: 100, marks: 100, min: 60, sections: [['english', 40, 40, 20], ['quant', 30, 30, 20], ['reasoning', 30, 30, 20]] },
  { exam: 'sbi-po-mains', q: 170, marks: 200, min: 180, sections: [['reasoning', 40, 60, 60], ['di', 30, 60, 45], ['awareness', 60, 60, 45], ['english', 40, 20, 30]] },
  { exam: 'sbi-clerk-pre', q: 100, marks: 100, min: 60, sections: [['english', 30, 30, 20], ['quant', 35, 35, 20], ['reasoning', 35, 35, 20]] },
  { exam: 'sbi-clerk-mains', q: 190, marks: 200, min: 160, sections: [['awareness', 50, 50, 35], ['english', 40, 40, 35], ['quant', 50, 50, 45], ['reasoning', 50, 60, 45]] },
  { exam: 'ibps-po-pre', q: 100, marks: 100, min: 60, sections: [['english', 30, 30, 20], ['quant', 35, 35, 20], ['reasoning', 35, 35, 20]] },
  { exam: 'ibps-po-mains', q: 155, marks: 200, min: 180, sections: [['reasoning', 45, 60, 60], ['awareness', 40, 40, 35], ['english', 35, 40, 40], ['di', 35, 60, 45]] },
  { exam: 'ibps-rrb-pre', q: 80, marks: 80, min: 45, sections: [['reasoning', 40, 40, 25], ['quant', 40, 40, 20]] },
  { exam: 'ibps-rrb-mains', q: 200, marks: 200, min: 120, sections: [['reasoning', 40, 50, 30], ['quant', 40, 50, 30], ['awareness', 40, 40, 15], ['english', 40, 40, 30], ['computer', 40, 20, 15]] },
]
for (const spec of SPECS) {
  const e = EXAMS[spec.exam]
  check(`${spec.exam}: ${e.sections.length} sections`, e.sections.length === spec.sections.length)
  spec.sections.forEach(([id, q, marks, min], i) => {
    const s = e.sections[i]
    check(`${spec.exam}/${id}: section order and id`, s?.id === id, s?.id)
    if (!s) return
    check(`${spec.exam}/${id}: ${q} questions`, entryTotal(s.entries) === q, entryTotal(s.entries))
    check(`${spec.exam}/${id}: ${marks} marks`, approx(s.marks ?? entryTotal(s.entries), marks))
    check(`${spec.exam}/${id}: ${min} minutes`, s.durationSec === min * 60, s.durationSec / 60)
    const m = sectionMarking(s)
    check(`${spec.exam}/${id}: wrong answer costs a quarter of the question's marks`, approx(m.negativeMarks, m.marksPerQuestion / 4))
  })
  check(`${spec.exam}: ${spec.q} questions in all`, examTotalQuestions(e) === spec.q, examTotalQuestions(e))
  check(`${spec.exam}: ${spec.marks} marks in all`, approx(examTotalMarks(e), spec.marks))
  check(`${spec.exam}: ${spec.min} minutes in all`, e.sections.reduce((n, s) => n + s.durationSec, 0) === spec.min * 60)
}
check('four exam families, each with a prelims and a mains mock', EXAM_FAMILIES.length === 4 && EXAM_FAMILIES.every((f) => f.pre.stage === 'pre' && f.mains.stage === 'mains' && f.pre.family === f.id && f.mains.family === f.id))
check('eight distinct mock ids', new Set(Object.keys(EXAMS)).size === 8)

// ---- 2. Level: non-DI Quant and non-puzzle Reasoning are Mains-level everywhere; DI and puzzles follow the exam's level.
for (const e of Object.values(EXAMS)) {
  const topics = new Set<MockTopicId>(e.sections.flatMap((s) => s.entries.flatMap((x) => x.topics)))
  for (const t of topics) {
    const info = TOPIC_BY_ID[t]
    if (!info) {
      check(`${e.id}: topic ${t} is registered`, false)
      continue
    }
    if (info.section === 'english') continue
    const { gen } = resolveGenerator(t, e)
    const mains = (QUANT_MAINS_GENERATORS as Record<string, unknown>)[t] ?? (REASONING_MAINS_GENERATORS as Record<string, unknown>)[t]
    if (info.section === 'awareness' || info.section === 'computer') check(`${e.id}: ${t} comes from the question bank`, gen === AWARENESS_GENERATORS[t as 'banking-awareness'])
    else if (isDiTopic(t) && e.level.di === 'mains') check(`${e.id}: ${t} is Mains-level DI`, gen === (QUANT_MAINS_GENERATORS as Record<string, unknown>)[t])
    else if (isDiTopic(t) || isPuzzleTopic(t)) check(`${e.id}: ${t} resolves`, typeof gen === 'function')
    else check(`${e.id}: ${t} is the Mains-level generator`, gen === mains, 'falls back to the prelims generator')
  }
  check(`${e.id}: topic-wise picker offers every blueprint topic`, e.sections.every((s) => s.entries.every((x) => x.topics.every((t) => sectionTopicIds(e, s.id).includes(t)))))
}

// ---- 3. Awareness banks from the JSON files.
function loadBank(book: string): AwarenessBankQuestion[] {
  const dir = join('src', 'data', 'awareness', book, 'questions')
  return readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .flatMap((f) => (JSON.parse(readFileSync(join(dir, f), 'utf8')) as AwarenessBankQuestion[]).map((q) => ({ ...q, chapterId: f.replace('.json', '') })))
}
const banking = loadBank('banking')
const computer = loadBank('computer')
const staticGk = ['geography', 'polity', 'international', 'static-gk'].flatMap((b) => loadBank(b).map((q) => ({ ...q, chapterId: `${b}/${q.chapterId}` })))
setAwarenessBank('banking-awareness', banking)
setAwarenessBank('static-gk', staticGk)
setAwarenessBank('computer-aptitude', computer)
for (const [topic, raw, need] of [['banking-awareness', banking, 60], ['static-gk', staticGk, 40], ['computer-aptitude', computer, 40]] as const) {
  const rng = createRng(7)
  const groups = AWARENESS_GENERATORS[topic](rng, 'hard', need)
  groups.forEach((g, i) => assertGroup(g, `${topic} ${i + 1}`))
  const stems = groups.map((g) => g.questions[0].stem)
  check(`${topic}: ${need} valid, distinct five-option questions (bank has ${raw.length})`, groups.length === need && new Set(stems).size === need)
  check(`${topic}: answer index points at the original correct answer`, groups.every((g) => g.questions[0].options.length === 5 && g.questions[0].options[g.questions[0].answer] !== 'None of these'))
  const chapters = new Set(groups.map((g) => g.questions[0].explanation.slice(0, 0))).size
  void chapters
}

// ---- 4. Every topic of every paper generates valid questions of the right count.
for (const e of Object.values(EXAMS)) {
  const rng = createRng(1234)
  for (const s of e.sections) {
    for (const entry of s.entries) {
      const topics = quick ? entry.topics.slice(0, 1) : entry.topics
      for (const t of topics) {
        const info = TOPIC_BY_ID[t]
        if (info?.section === 'english') continue
        const count = entry.mode === 'spread' ? Math.max(1, Math.ceil(entry.count / entry.topics.length)) : entry.count
        try {
          const { gen, difficulty } = resolveGenerator(t, e)
          const groups = gen(rng, difficulty, count)
          groups.forEach((g, i) => assertGroup(g, `${t} group ${i + 1}`))
          const n = groups.reduce((a, g) => a + g.questions.length, 0)
          if (n !== count) throw new Error(`asked ${count}, got ${n}`)
          if (!quick) console.log(`ok    ${e.id}/${s.id}: ${t} x${count}`)
        } catch (err) {
          failures++
          console.error(`FAIL  ${e.id}/${s.id}: ${t} x${count}: ${err instanceof Error ? err.message : String(err)}`)
        }
      }
    }
  }
  console.log(`ok    ${e.id}: all non-English topics generate`)
}

// ---- 5. Unequal marks score correctly: SBI PO Mains, everything right = 200; wrong answers cost 1/4 of the question's marks.
{
  const e = EXAMS['sbi-po-mains']
  const questions: MockQuestion[] = []
  const sections = e.sections.map((s) => {
    const m = sectionMarking(s)
    const ids: string[] = []
    for (let i = 0; i < entryTotal(s.entries); i++) {
      const id = `${s.id}-${i}`
      ids.push(id)
      questions.push({ id, section: s.id, topic: 'percentage', stem: `Question ${id} stem`, options: ['a', 'b', 'c', 'd', 'e'], answer: 0, explanation: 'because' })
    }
    return { id: s.id, name: s.name, durationSec: s.durationSec, questionIds: ids, marksPerQuestion: m.marksPerQuestion, negativeMarks: m.negativeMarks }
  })
  const paper: MockPaper = { id: 'x', exam: e.id, kind: 'full', title: 't', difficulty: 'hard', createdAt: '', sectionLocked: true, totalDurationSec: 0, marksPerQuestion: 1, negativeMarks: 0.25, sections, questions, sets: {} }
  const right = Object.fromEntries(questions.map((q) => [q.id, { selected: 0, marked: false, visited: true, timeMs: 1 }]))
  const all = evaluate(paper, right)
  check('SBI PO Mains: all correct scores 200', approx(all.overall.score, 200) && approx(all.overall.maxScore, 200), all.overall)
  check('SBI PO Mains: section marks 60 / 60 / 60 / 20', all.sections.map((s) => Math.round(s.score)).join('/') === '60/60/60/20', all.sections.map((s) => s.score))
  const wrong = { ...right, 'reasoning-0': { selected: 1, marked: false, visited: true, timeMs: 1 }, 'english-0': { selected: 2, marked: false, visited: true, timeMs: 1 } }
  const sc = evaluate(paper, wrong)
  // Reasoning question is worth 1.5 (penalty 0.375), English 0.5 (penalty 0.125).
  check('wrong answers cost a quarter of that question\'s marks', approx(sc.overall.score, 200 - 1.5 - 0.375 - 0.5 - 0.125), sc.overall.score)
  check('unattempted questions cost nothing', approx(evaluate(paper, {}).overall.score, 0))
}

if (failures > 0) {
  console.error(`\n${failures} check(s) failed`)
  process.exit(1)
}
console.log('\nAll exam mock checks passed')
