// Verification for the letter + number code questions of the Coding-Decoding game.  Run:  npx tsx scripts/verify-coding-numbers.ts   (RUNS=n to change the number of rounds)
//
// The question TEXT is read back (the coded sentences, then the question) and the answer is worked out again with a
// separately written, wider family of rules: every rule that reproduces all the shown sentences must give the keyed
// answer, and for "which word" questions the keyed word must be the only option that fits.
import { generateCodingDecodingQuestions, type CodingDifficulty, type CodingDirection } from '../src/lib/codingDecoding'

const RUNS = Number(process.env.RUNS ?? 200)
let failures = 0
let checked = 0
const fail = (msg: string) => {
  failures++
  if (failures <= 30) console.error('FAIL', msg)
}

const P = (c: string) => c.charCodeAt(0) - 96
const V = (c: string) => 'aeiou'.includes(c)
const S = (xs: number[]) => xs.reduce((a, b) => a + b, 0)
const wrap = (p: number) => String.fromCharCode((((p - 1) % 26) + 26) % 26 + 97)

// letter: the letter at position i from the start or the end, as it is / opposite / shifted -3..3
const letterRules: { name: string; f: (w: string) => string }[] = []
for (let i = 1; i <= 4; i++) {
  for (const from of ['start', 'end'] as const) {
    const at = (w: string) => (from === 'start' ? w[i - 1] : w[w.length - i]) ?? '`'
    letterRules.push({ name: `opp(${from}${i})`, f: (w) => wrap(27 - P(at(w))).toUpperCase() })
    for (let k = -3; k <= 3; k++) letterRules.push({ name: `${from}${i}${k >= 0 ? '+' : ''}${k}`, f: (w) => wrap(P(at(w)) + k).toUpperCase() })
  }
}
const numberRules: { name: string; f: (w: string) => number }[] = [
  { name: 'vowel sum', f: (w) => S([...w].filter(V).map(P)) },
  { name: 'consonant sum', f: (w) => S([...w].filter((c) => !V(c)).map(P)) },
  { name: 'all sum', f: (w) => S([...w].map(P)) },
  { name: 'first+last', f: (w) => P(w[0]) + P(w[w.length - 1]) },
  { name: 'length', f: (w) => w.length },
  { name: 'vowel count', f: (w) => [...w].filter(V).length },
  { name: 'consonant count', f: (w) => [...w].filter((c) => !V(c)).length },
  { name: 'vowel sum (y a vowel)', f: (w) => S([...w].filter((c) => V(c) || c === 'y').map(P)) },
  { name: 'last-first', f: (w) => Math.abs(P(w[w.length - 1]) - P(w[0])) },
]
const RULES = letterRules.flatMap((l) => numberRules.map((n) => ({ name: `${l.name} / ${n.name}`, code: (w: string) => `${l.f(w)}${n.f(w)}` })))

// the exam question that started this: the four sentences fit exactly one rule of the family, and it gives the exam's answers
const exam = [
  ['farmers produce fresh vegetables', 'V16 I6 X41 H5'],
  ['teachers inspire students', 'G26 I11 I23'],
  ['bright children enjoy playing outdoors', 'M10 S9 I66 V14 L20'],
  ['ancient temples attract tourists', 'G45 M15 V10 X2'],
]
const examRules = RULES.filter((rule) => exam.every(([w, c]) => [...w.split(' ').map(rule.code)].sort().join(' ') === c.split(' ').sort().join(' ')))
if (!examRules.some((rule) => rule.name === 'opp(end2) / vowel sum')) fail('exam example: the opposite of the second-last letter / vowel sum rule was not found')
const examRule = examRules.find((rule) => rule.name === 'opp(end2) / vowel sum')
if (examRule && ['shipments', 'unanimous'].map(examRule.code).join(' ') !== 'G14 F67') fail('exam example: Shipments / Unanimous')
if (examRule && ['reliable', 'transport'].map(examRule.code).join(' ') !== 'O20 I16') fail('exam example: Reliable Transport')

const LEVELS: CodingDifficulty[] = ['easy', 'medium', 'hard', 'mixed']
const DIRS: CodingDirection[] = ['mixed', 'word-to-code', 'code-to-word']
const seenKinds = { code: 0, phrase: 0, word: 0 }
const ruleNames = new Set<string>()

for (let r = 0; r < RUNS; r++) {
  const difficulty = LEVELS[r % 4]
  const direction = DIRS[(r >> 2) % 3]
  const qs = generateCodingDecodingQuestions(difficulty, direction, 12, 'numbers')
  if (qs.length !== 12) fail(`[${difficulty}/${direction}] only ${qs.length} questions`)
  for (const q of qs) {
    checked++
    const tag = `[${difficulty}/${direction}] ${q.term}`
    if (q.options.length !== 5 || new Set(q.options).size !== 5) fail(`${tag}: options ${q.options.join('|')}`)
    if (!q.options.includes(q.correctMeaning)) fail(`${tag}: the answer is not among the options`)
    if (!q.hint || !q.explanation) fail(`${tag}: missing hint/explanation`)

    // read the sentences back
    const lines = (q.context ?? '').split('\n').slice(1)
    const sentences = lines.map((l) => {
      const m = l.match(/^\d+\. '([A-Za-z ]+)' is written as '([A-Z0-9 ]+)'$/)
      return m ? { words: m[1].toLowerCase().split(' '), shown: m[2].split(' ') } : null
    })
    if (!sentences.length || sentences.some((s) => !s)) {
      fail(`${tag}: could not read the sentences: ${q.context}`)
      continue
    }
    const ss = sentences as { words: string[]; shown: string[] }[]
    if (ss.some((s) => s.words.length !== s.shown.length)) fail(`${tag}: a sentence has ${'a different number of words and codes'}`)
    const scrambled = difficulty !== 'easy' // mixed may be either; handled below
    const fitting = RULES.filter((rule) =>
      ss.every((s) => {
        const made = s.words.map(rule.code)
        const ordered = made.join(' ') === s.shown.join(' ')
        const multiset = [...made].sort().join(' ') === [...s.shown].sort().join(' ')
        return difficulty === 'easy' ? ordered : multiset
      }),
    )
    void scrambled
    if (!fitting.length) {
      fail(`${tag}: no rule reproduces the sentences\n${q.context}`)
      continue
    }
    fitting.forEach((f) => ruleNames.add(f.name))
    // numbers in a sentence must be distinct so the scrambled codes can be matched
    for (const s of ss) if (new Set(s.shown.map((c) => c.slice(1))).size !== s.shown.length) fail(`${tag}: repeated numbers in ${s.shown.join(' ')}`)

    const shownWords = new Set(ss.flatMap((s) => s.words))
    const word = q.term.match(/^Which of the following words represents the code '([A-Z]\d+)'\?$/)
    const code = q.term.match(/^What is the code for '([A-Za-z ]+)' in this code language\?$/)
    if (word) {
      seenKinds.word++
      if (direction === 'word-to-code') fail(`${tag}: a decode question under word-to-code`)
      const target = word[1]
      for (const rule of fitting) {
        const hits = q.options.filter((o) => rule.code(o.toLowerCase()) === target)
        if (hits.length !== 1 || hits[0] !== q.correctMeaning) fail(`${tag}: rule ${rule.name} fits ${hits.join(',') || 'nothing'}, game says ${q.correctMeaning}`)
      }
      for (const o of q.options) if (shownWords.has(o.toLowerCase())) fail(`${tag}: option ${o} is in the sentences`)
    } else if (code) {
      const asked = code[1].toLowerCase().split(' ')
      if (asked.length === 1) seenKinds.code++
      else seenKinds.phrase++
      if (direction === 'code-to-word') fail(`${tag}: an encode question under code-to-word`)
      for (const w of asked) if (shownWords.has(w)) fail(`${tag}: ${w} is in the sentences`)
      for (const rule of fitting) {
        const made = asked.map(rule.code).join(' ')
        if (made !== q.correctMeaning) fail(`${tag}: rule ${rule.name} gives ${made}, game says ${q.correctMeaning}`)
        const hits = q.options.filter((o) => o === made)
        if (hits.length !== 1) fail(`${tag}: ${hits.length} options equal the right code`)
      }
    } else {
      fail(`${tag}: could not read the question`)
    }
  }
}

if (!seenKinds.code || !seenKinds.phrase || !seenKinds.word) fail(`question forms missing: ${JSON.stringify(seenKinds)}`)
if (failures) {
  console.error(`${failures} failure(s) in ${checked} questions`)
  process.exit(1)
}
console.log(`${checked} questions checked over ${RUNS} runs; ${seenKinds.code} one-word, ${seenKinds.phrase} two-word, ${seenKinds.word} word-for-code; ${ruleNames.size} distinct rules matched. OK`)
