// The shape of one Learn English chapter. Every chapter follows the same plan: the idea in plain words, a quick method, each
// rule with its exam trap and wrong/right pairs, how the exam asks it, a trap sheet, and exam-style questions.

/** [wrong sentence, right sentence, why] */
export type Pair = [wrong: string, right: string, why: string]

export interface LessonRule {
  id: string
  title: string
  /** The rule in plain words. */
  say: string
  /** The formula to remember, e.g. "A number of + plural noun → plural verb". */
  pattern?: string
  /** How the paper-setter hides it. */
  trap: string
  pairs: Pair[]
}

interface QuestionBase {
  id: string
  /** The rule it tests (a rule id of the same topic). */
  rule: string
  why: string
  /** A passage, or the jumbled sentences, shown above the question. */
  passage?: string
}

/** Four parts (A)-(D); `answer` 0-3 is the part with the error, 4 means "No error". */
export interface ErrorQuestion extends QuestionBase {
  kind: 'error'
  parts: string[]
  answer: number
}

/** The phrase in [[double brackets]] is to be replaced; `answer` 0-3 is the replacement, 4 means "No improvement needed". */
export interface ImproveQuestion extends QuestionBase {
  kind: 'improve'
  stem: string
  options: string[]
  answer: number
}

/** Five options, one right: fillers (blank written ______), "which sentence is correct", cloze, jumbles, passages. */
export interface ChooseQuestion extends QuestionBase {
  kind: 'choose'
  stem: string
  options: string[]
  answer: number
  /** Keep the options in their written order (e.g. "Only I", "Both I and II"). */
  fixed?: boolean
}

export type Question = ErrorQuestion | ImproveQuestion | ChooseQuestion

export interface Topic {
  id: string
  title: string
  icon: string
  group: 'grammar' | 'exam'
  /** One line for the topic card. */
  summary: string
  /** The whole idea in plain words, one paragraph per item. **bold** allowed. */
  idea: string[]
  /** A short routine to use in the exam hall. */
  method: { name: string; steps: string[] }
  table?: { title: string; head: string[]; rows: string[][] }
  rules: LessonRule[]
  /** How this topic turns up in the papers. */
  asked: { type: string; how: string }[]
  /** Clue seen in the sentence -> what to check. */
  traps: [clue: string, check: string][]
  questions: Question[]
  /** What the two halves of a pair are called; "Wrong" and "Right" when left out. */
  pairLabels?: [string, string]
}

type NewQuestion = ErrorQuestion | ImproveQuestion | ChooseQuestion

/** Shorthand used by the chapter files; ids are filled in by `topic()`. */
export const err = (rule: string, parts: [string, string, string, string], answer: number, why: string): NewQuestion => ({ id: '', kind: 'error', rule, parts, answer, why })
export const imp = (rule: string, stem: string, options: [string, string, string, string], answer: number, why: string): NewQuestion => ({ id: '', kind: 'improve', rule, stem, options, answer, why })
export const pick = (rule: string, stem: string, options: string[], answer: number, why: string, extra: { passage?: string; fixed?: boolean } = {}): NewQuestion => ({ id: '', kind: 'choose', rule, stem, options, answer, why, ...extra })

/** Numbers the questions "<topic>.1", "<topic>.2", ... New questions go at the END of a list: saved progress refers to these ids. */
export function topic(t: Topic): Topic {
  return { ...t, questions: t.questions.map((q, i) => ({ ...q, id: `${t.id}.${i + 1}` })) }
}
