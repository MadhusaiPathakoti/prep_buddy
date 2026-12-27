// How often each topic was seen in past papers. Two separate counts, made in December 2026:
//   shifts  - coaching-site analyses (built from candidates' memory) of 51 shifts, 2023 to early 2026: in how many of them the
//             question type was reported, and how many questions it usually had (middle value).
//   errors  - 82 grammar errors classified from 9 memory-based papers, 2024 to 2026, mostly Mains.
// Neither is official: the banks do not publish topic counts. They set the order of the chapters, nothing more.

export const SHIFTS_STUDIED = 51
export const ERRORS_STUDIED = 82
export const PAPERS_STUDIED = 9

export type Priority = 'Very high' | 'High' | 'Medium' | 'Good to know'

interface Evidence {
  priority: Priority
  /** One line shown to the learner. */
  seen: string
}

export const EVIDENCE: Record<string, Evidence> = {
  'subject-verb': { priority: 'Very high', seen: '27 of 82 grammar errors' },
  prepositions: { priority: 'High', seen: '9 of 82 grammar errors' },
  tenses: { priority: 'High', seen: '9 of 82 grammar errors, with voice' },
  'verb-forms': { priority: 'High', seen: 'Counted together with tenses: 9 of 82 grammar errors' },
  conditionals: { priority: 'High', seen: '7 of 82 grammar errors' },
  nouns: { priority: 'High', seen: '6 of 82 grammar errors' },
  conjunctions: { priority: 'Medium', seen: '5 of 82 grammar errors' },
  inversion: { priority: 'Medium', seen: '5 of 82 grammar errors' },
  'adjectives-adverbs': { priority: 'Medium', seen: '4 of 82 grammar errors' },
  parallelism: { priority: 'Medium', seen: '4 of 82 grammar errors' },
  'active-passive-voice': { priority: 'Medium', seen: 'Counted together with tenses: 9 of 82 grammar errors' },
  articles: { priority: 'Medium', seen: '3 of 82 grammar errors' },
  'confusing-words': { priority: 'Medium', seen: 'Misspelt words in 13 of 51 shifts' },
  'gerund-infinitive': { priority: 'Medium', seen: '2 of 82 grammar errors' },
  'redundancy-usage': { priority: 'Good to know', seen: '1 of 82 grammar errors; misspelt words in 13 of 51 shifts' },
  pronouns: { priority: 'Good to know', seen: 'None in our 82 errors, but part of every syllabus' },
  'direct-indirect-speech': { priority: 'Good to know', seen: 'Not counted on its own in our study, but a common grammar topic' },
  'question-tags': { priority: 'Good to know', seen: 'None in our 82 errors, but a common grammar topic' },
  'reading-comprehension': { priority: 'Very high', seen: 'All 51 shifts, about 9 questions' },
  'error-detection': { priority: 'Very high', seen: '48 of 51 shifts, about 5 questions' },
  'para-jumble': { priority: 'Very high', seen: '43 of 51 shifts, about 5 questions' },
  cloze: { priority: 'High', seen: '35 of 51 shifts, about 6 questions' },
  fillers: { priority: 'High', seen: '26 of 51 shifts, about 4 questions' },
  'phrase-word-usage': { priority: 'High', seen: 'Word usage in 27 of 51 shifts, phrase replacement in 24' },
  'word-swap': { priority: 'Medium', seen: 'Word swap in 18 of 51 shifts, columns in 16' },
}

export const EXAMS_COVERED = 'SBI PO, SBI Clerk, IBPS PO and IBPS Clerk (Prelims and Mains), and IBPS RRB PO and Clerk (Mains; their Prelims have no English section)'
