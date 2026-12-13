import { useEffect, useRef } from 'react'
import type { DwTask } from '../../data/descriptive/types'
import { saveDraft } from '../../lib/descriptive'
import { WordMeter } from './DwReview'

/**
 * The answer box. Spell-check, autocorrect and autocomplete are off, like the exam's typing window. The draft is saved on
 * this device as you type, so a refresh does not lose it.
 */
export default function DwEditor({
  task,
  value,
  onChange,
  rows = 16,
  autoFocus = true,
  keepDraft = true,
}: {
  task: DwTask
  value: string
  onChange: (v: string) => void
  rows?: number
  autoFocus?: boolean
  /** Save the draft on this device under the task id (practice mode). Off in the mock, whose answers are separate. */
  keepDraft?: boolean
}) {
  const ref = useRef<HTMLTextAreaElement>(null)
  useEffect(() => {
    if (autoFocus) ref.current?.focus()
  }, [autoFocus, task.id])
  useEffect(() => {
    if (!keepDraft) return
    const t = setTimeout(() => saveDraft(task.id, value), 400)
    return () => clearTimeout(t)
  }, [keepDraft, task.id, value])

  return (
    <div className="rounded-3xl bg-white shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
      <textarea
        ref={ref}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onPaste={(e) => e.preventDefault()}
        spellCheck={false}
        autoCorrect="off"
        autoCapitalize="off"
        autoComplete="off"
        rows={rows}
        placeholder={placeholderFor(task)}
        className="block w-full resize-y rounded-t-3xl bg-transparent p-5 font-serif text-[15px] leading-relaxed text-slate-800 outline-none placeholder:text-slate-400 dark:text-slate-100"
      />
      <div className="flex items-center justify-between border-t border-slate-100 px-5 py-2.5 text-xs dark:border-slate-700">
        <span className="text-slate-400">Spell-check off and pasting disabled, as in the exam</span>
        <WordMeter task={task} text={value} />
      </div>
    </div>
  )
}

function placeholderFor(task: DwTask): string {
  switch (task.type) {
    case 'email':
      return 'To: …\nSubject: …\n\nDear …,\n\n…\n\nRegards,\nName'
    case 'letter':
      return 'Sender’s address\nDate\n\nThe Branch Manager / The Editor\n…\n\nSubject: …\n\nSir/Madam,\n\n…\n\nYours faithfully,\nName'
    case 'report':
      return 'Headline\n\nBy …\n\nCity, Date: …'
    case 'precis':
      return 'Title: …\n\nOne paragraph, about one-third of the passage, in your own words.'
    case 'situation':
      return 'Identify the problem → understand the other side → act step by step → outcome.'
    case 'essay':
      return 'Introduction → 3 body paragraphs → conclusion.'
  }
}
