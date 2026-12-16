import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { saveChecklist } from '../../lib/checklist/api'
import { dayKey, formatDay } from '../../lib/checklist/dates'
import { dateFromFileName, parseChecklist } from '../../lib/checklist/parse'
import { KIND_LABEL, KINDS, type ChecklistItem, type ChecklistSummary } from '../../lib/checklist/types'

interface Result {
  id: number
  file: string
  state: 'reading' | 'ask-date' | 'saving' | 'saved' | 'error'
  /** Share of the pages read, 0-100. */
  progress: number
  date: string
  items: ChecklistItem[]
  skipped: number
  replaced: boolean
  error: string
}

interface Props {
  uid: string
  days: ChecklistSummary[]
  onSaved: (day: ChecklistSummary) => void
}

let nextId = 1

/** Pick or drop checklist PDFs. They are read in the browser and saved at once; a day that was saved before is replaced. */
export default function UploadCard({ uid, days, onSaved }: Props) {
  const input = useRef<HTMLInputElement>(null)
  const [results, setResults] = useState<Result[]>([])
  const [dragging, setDragging] = useState(false)
  const busy = results.some((r) => r.state === 'reading' || r.state === 'saving')

  const update = (id: number, patch: Partial<Result>) => setResults((all) => all.map((r) => (r.id === id ? { ...r, ...patch } : r)))

  async function save(id: number, date: string, items: ChecklistItem[], file: string) {
    update(id, { state: 'saving', date, error: '' })
    try {
      const { day, replaced } = await saveChecklist(uid, date, items, file)
      update(id, { state: 'saved', replaced })
      onSaved(day)
    } catch (err) {
      // what was read is kept, so saving can be tried again without reading the file once more
      update(id, { state: 'ask-date', error: err instanceof Error ? err.message : 'Could not save.' })
    }
  }

  async function read(id: number, file: File) {
    let items: ChecklistItem[]
    try {
      const { readPdfLines } = await import('../../lib/checklist/pdfText')
      const lines = await readPdfLines(file, (done, total) => update(id, { progress: Math.round((done / total) * 100) }))
      const parsed = parseChecklist(lines)
      items = parsed.items
      update(id, { items, skipped: parsed.skipped })
    } catch (err) {
      console.warn('[PrepBuddy checklist] could not read the PDF', err)
      update(id, { state: 'error', error: 'This PDF could not be read. It may be damaged or password-protected.' })
      return
    }
    if (items.length === 0) {
      update(id, { state: 'error', error: 'No vocabulary, idioms, phrasal verbs or one-word substitutes were found. Is this a Daily Checklist PDF?' })
      return
    }
    const date = dateFromFileName(file.name)
    if (date) await save(id, date, items, file.name)
    // no date in the name: ask, suggesting the day this same file was saved under before
    else update(id, { state: 'ask-date', date: days.find((d) => d.file === file.name)?.date ?? dayKey() })
  }

  async function add(files: File[]) {
    if (busy || files.length === 0) return
    const batch = files.map((file) => ({ file, id: nextId++ }))
    setResults(batch.map(({ file, id }) => ({ id, file: file.name, state: 'reading', progress: 0, date: '', items: [], skipped: 0, replaced: false, error: '' })))
    for (const { id, file } of batch) await read(id, file) // one at a time: each file is over 20 MB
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
        className={[
          'rounded-2xl border-2 border-dashed px-4 py-6 text-center transition',
          dragging ? 'border-indigo-400 bg-indigo-50 dark:bg-indigo-500/10' : 'border-slate-200 dark:border-slate-600',
        ].join(' ')}
      >
        <input
          ref={input}
          type="file"
          accept="application/pdf,.pdf"
          multiple
          className="hidden"
          aria-label="Checklist PDF"
          onChange={(e) => {
            void add([...(e.target.files ?? [])])
            e.target.value = '' // so the same file can be picked again
          }}
        />
        <button
          onClick={() => input.current?.click()}
          disabled={busy}
          className="rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-500 disabled:opacity-60"
        >
          {busy ? 'Reading…' : 'Upload checklist PDF'}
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
                  <p className="mt-1 text-slate-500 dark:text-slate-400">{r.progress ? `Reading the pages: ${r.progress}%` : 'Opening…'}</p>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                    <div className="h-full bg-indigo-500 transition-all" style={{ width: `${r.progress}%` }} />
                  </div>
                </>
              )}
              {r.state === 'saving' && <p className="mt-1 text-slate-500 dark:text-slate-400">Saving…</p>}
              {r.error && <p className="mt-1 text-rose-600 dark:text-rose-400">{r.error}</p>}
              {r.state === 'ask-date' && (
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <label className="text-slate-600 dark:text-slate-300">
                    Which day is this checklist for?{' '}
                    <input
                      type="date"
                      value={r.date}
                      onChange={(e) => update(r.id, { date: e.target.value })}
                      className="rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-2 py-1.5 text-slate-800 dark:text-slate-200"
                    />
                  </label>
                  <button
                    onClick={() => void save(r.id, r.date, r.items, r.file)}
                    disabled={!r.date}
                    className="rounded-lg bg-indigo-600 px-4 py-1.5 font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-50"
                  >
                    Save
                  </button>
                </div>
              )}
              {r.state === 'saved' && (
                <>
                  <p className="mt-1 text-slate-500 dark:text-slate-400">
                    {r.replaced ? 'Replaced the earlier copy: ' : 'Saved: '}
                    {KINDS.map((k) => ({ k, n: r.items.filter((i) => i.kind === k).length }))
                      .filter(({ n }) => n > 0)
                      .map(({ k, n }) => `${n} ${KIND_LABEL[k].toLowerCase()}`)
                      .join(', ')}
                    .
                  </p>
                  {r.skipped > 0 && (
                    <p className="mt-1 text-amber-700 dark:text-amber-300">{r.skipped === 1 ? '1 question could not be read and was left out.' : `${r.skipped} questions could not be read and were left out.`}</p>
                  )}
                  <div className="mt-2 flex gap-4 font-semibold text-indigo-600 dark:text-indigo-400">
                    <Link to={`/english/daily-checklist/${r.date}`} className="hover:underline">
                      Learn it →
                    </Link>
                    <Link to={`/english/daily-checklist/play?day=${r.date}`} className="hover:underline">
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
