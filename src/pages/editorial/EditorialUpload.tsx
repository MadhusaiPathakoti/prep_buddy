import { useRef, useState, useSyncExternalStore } from 'react'
import { Link } from 'react-router-dom'
import { dayKey, formatDay } from '../../lib/checklist/dates'
import { saveEditorial } from '../../lib/editorial/api'
import { addEditorialToDictionary, getWordProgress, onWordProgress, type WordProgress } from '../../lib/editorial/toDictionary'
import { countEditorial, ED_KINDS, ED_LABEL, type EditorialContent, type EditorialSummary, type EdImages } from '../../lib/editorial/types'

interface Result {
  id: number
  file: string
  state: 'reading' | 'ask-date' | 'saving' | 'saved' | 'error'
  /** Share of the work done, 0-100. */
  progress: number
  date: string
  content: EditorialContent | null
  pictures: EdImages
  replaced: boolean
  imagesSaved: boolean
  error: string
}

interface Props {
  uid: string
  days: EditorialSummary[]
  onSaved: (day: EditorialSummary) => void
}

let nextId = 1

const wordsLine = (p: WordProgress) =>
  !p.total
    ? p.state === 'done' ? '' : p.state === 'working' ? 'Adding its synonyms and antonyms to the dictionary…' : 'Its synonyms and antonyms could not be added to the dictionary now. This is tried again when you next open this page.'
    : p.state === 'done'
      ? `📕 Its ${p.total} synonyms and antonyms are in the dictionary and its favourites.`
      : `📕 ${p.total - p.left} of ${p.total} synonyms and antonyms are in the dictionary${p.state === 'working' ? '…' : p.limited ? '. The rest can be added tomorrow: open this page then.' : '. The rest is added when you next open this page.'}`

/** Pick or drop a day's editorial PDF. It is read in the browser and saved at once; a day that was saved before is replaced. */
export default function EditorialUpload({ uid, days, onSaved }: Props) {
  const input = useRef<HTMLInputElement>(null)
  const [results, setResults] = useState<Result[]>([])
  const [dragging, setDragging] = useState(false)
  const words = useSyncExternalStore(onWordProgress, getWordProgress)
  const busy = results.some((r) => r.state === 'reading' || r.state === 'saving')

  const update = (id: number, patch: Partial<Result>) => setResults((all) => all.map((r) => (r.id === id ? { ...r, ...patch } : r)))

  async function save(id: number, date: string, content: EditorialContent, pictures: EdImages, file: string) {
    update(id, { state: 'saving', date, error: '' })
    try {
      const { day, replaced, imagesSaved } = await saveEditorial(uid, date, content, pictures, file)
      update(id, { state: 'saved', replaced, imagesSaved })
      onSaved(day)
      if (content.vocab.length) addEditorialToDictionary(uid, date)
    } catch (err) {
      // what was read is kept, so saving can be tried again without reading the file once more
      update(id, { state: 'ask-date', error: err instanceof Error ? err.message : 'Could not save.' })
    }
  }

  async function read(id: number, file: File) {
    let parsed
    try {
      const { readEditorialPdf } = await import('../../lib/editorial/pdf')
      parsed = await readEditorialPdf(file, (done, total) => update(id, { progress: Math.round((done / total) * 100) }))
    } catch (err) {
      console.warn('[PrepBuddy editorial] could not read the PDF', err)
      update(id, { state: 'error', error: 'This PDF could not be read. It may be damaged or password-protected.' })
      return
    }
    const { content, pictures, date } = parsed
    const counts = countEditorial(content)
    if (counts.vocab + counts.oneword + counts.phrasal + counts.idiom === 0) {
      update(id, { state: 'error', error: 'No vocabulary, one-word substitutes, phrasal verbs or idioms were found. Is this a Daily Editorial Analysis PDF?' })
      return
    }
    update(id, { content, pictures })
    if (date) await save(id, date, content, pictures, file.name)
    // no date on the title slide or in the name: ask, suggesting the day this same file was saved under before
    else update(id, { state: 'ask-date', date: days.find((d) => d.file === file.name)?.date ?? dayKey() })
  }

  async function add(files: File[]) {
    if (busy || files.length === 0) return
    const batch = files.map((file) => ({ file, id: nextId++ }))
    setResults(batch.map(({ file, id }) => ({ id, file: file.name, state: 'reading', progress: 0, date: '', content: null, pictures: {}, replaced: false, imagesSaved: false, error: '' })))
    for (const { id, file } of batch) await read(id, file) // one at a time: each file is several MB
  }

  return (
    <section className="rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
      <div
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          void add([...e.dataTransfer.files])
        }}
        className={['rounded-2xl border-2 border-dashed px-4 py-6 text-center transition', dragging ? 'border-indigo-400 bg-indigo-50 dark:bg-indigo-500/10' : 'border-slate-200 dark:border-slate-600'].join(' ')}
      >
        <input
          ref={input}
          type="file"
          accept="application/pdf,.pdf"
          multiple
          className="hidden"
          aria-label="Editorial PDF"
          onChange={(e) => {
            void add([...(e.target.files ?? [])])
            e.target.value = '' // so the same file can be picked again
          }}
        />
        <button onClick={() => input.current?.click()} disabled={busy} className="rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-500 disabled:opacity-60">
          {busy ? 'Reading…' : 'Upload editorial PDF'}
        </button>
        <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">or drop it here. You can add several days at once, and uploading a day again replaces it.</p>
      </div>

      {results.length > 0 && (
        <ul className="mt-4 space-y-3" aria-live="polite">
          {results.map((r) => (
            <li key={r.id} className="rounded-2xl bg-slate-50 dark:bg-slate-900/40 px-4 py-3 text-sm">
              <p className="break-words font-semibold text-slate-800 dark:text-slate-200">{r.state === 'saved' ? formatDay(r.date) : r.file}</p>
              {r.state === 'reading' && (
                <>
                  <p className="mt-1 text-slate-500 dark:text-slate-400">{r.progress ? `Reading the slides and cutting out the pictures: ${r.progress}%` : 'Opening…'}</p>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                    <div className="h-full bg-indigo-500 transition-all" style={{ width: `${r.progress}%` }} />
                  </div>
                </>
              )}
              {r.state === 'saving' && <p className="mt-1 text-slate-500 dark:text-slate-400">Saving the words and pictures…</p>}
              {r.error && <p className="mt-1 text-rose-600 dark:text-rose-400">{r.error}</p>}
              {r.state === 'ask-date' && r.content && (
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <label className="text-slate-600 dark:text-slate-300">
                    Which day is this editorial for?{' '}
                    <input
                      type="date"
                      value={r.date}
                      onChange={(e) => update(r.id, { date: e.target.value })}
                      className="rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-2 py-1.5 text-slate-800 dark:text-slate-200"
                    />
                  </label>
                  <button
                    onClick={() => r.content && void save(r.id, r.date, r.content, r.pictures, r.file)}
                    disabled={!r.date}
                    className="rounded-lg bg-indigo-600 px-4 py-1.5 font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-50"
                  >
                    Save
                  </button>
                </div>
              )}
              {r.state === 'saved' && r.content && (
                <>
                  <p className="mt-1 text-slate-500 dark:text-slate-400">
                    {r.replaced ? 'Replaced the earlier copy: ' : 'Saved: '}
                    {ED_KINDS.map((k) => ({ k, n: countEditorial(r.content!)[k] }))
                      .filter(({ n }) => n > 0)
                      .map(({ k, n }) => `${n} ${ED_LABEL[k].toLowerCase()}`)
                      .join(', ')}
                    {r.imagesSaved ? `, with ${Object.keys(r.pictures).length} pictures.` : '.'}
                  </p>
                  {!r.imagesSaved && Object.keys(r.pictures).length > 0 && <p className="mt-1 text-amber-700 dark:text-amber-300">The pictures could not be saved this time. Upload the PDF again later to add them.</p>}
                  {words.has(r.date) && <p className="mt-1 text-slate-500 dark:text-slate-400">{wordsLine(words.get(r.date)!)}</p>}
                  <div className="mt-2 flex gap-4 font-semibold text-indigo-600 dark:text-indigo-400">
                    <Link to={`/english/daily-editorial/${r.date}`} className="hover:underline">
                      Learn it →
                    </Link>
                    <Link to={`/english/daily-editorial/play?day=${r.date}`} className="hover:underline">
                      Play →
                    </Link>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
