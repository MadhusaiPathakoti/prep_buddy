import type { ExamQuestion } from './examBank'

// One file per topic in each folder (the PDFs' questions and the past papers'), fetched only when an exam-bank page opens.
const files = import.meta.glob<Omit<ExamQuestion, 'topic'>[]>(['../../data/awareness-bank/banking/*.json', '../../data/awareness-bank/past-papers/*.json'], { import: 'default' })

let cache: Promise<ExamQuestion[]> | null = null

/** Every question of the exam bank, tagged with its topic. */
export function loadExamBank(): Promise<ExamQuestion[]> {
  if (!cache) {
    cache = Promise.all(
      Object.entries(files).map(async ([path, load]) => {
        const topic = path.slice(path.lastIndexOf('/') + 1, -'.json'.length)
        return (await load()).map((q): ExamQuestion => ({ ...q, topic }))
      }),
    ).then((lists) => lists.flat())
    cache.catch(() => {
      cache = null
    })
  }
  return cache
}
