// "? How to play" button that opens the animated demo in a dialog during a game. While it is open the page can pause its timer through
// `onOpenChange`; the dialog also keeps keystrokes away from the game's own keyboard shortcuts (typing digits, arrows, etc.).
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'

interface Props {
  title: string
  /** The demo to show; only mounted while the dialog is open, so it always starts from step one. */
  children: ReactNode
  onOpenChange?: (open: boolean) => void
  className?: string
}

export default function HowToPlay({ title, children, onOpenChange, className }: Props) {
  const [open, setOpen] = useState(false)
  const dialog = useRef<HTMLDivElement>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  const titleId = useId()
  // a ref, so a parent that passes a fresh callback on every render does not re-run the effect below (which would steal focus)
  const notify = useRef(onOpenChange)
  useEffect(() => {
    notify.current = onOpenChange
  })

  const change = (o: boolean) => {
    setOpen(o)
    notify.current?.(o)
  }

  useEffect(() => {
    if (!open) return
    closeBtn.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        e.stopPropagation()
        setOpen(false)
        notify.current?.(false)
        return
      }
      if (e.key === 'Tab' && dialog.current) {
        const items = [...dialog.current.querySelectorAll<HTMLElement>('button:not([disabled])')]
        if (!items.length) return
        const first = items[0]
        const lastEl = items[items.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          lastEl.focus()
        } else if (!e.shiftKey && document.activeElement === lastEl) {
          e.preventDefault()
          first.focus()
        } else if (!dialog.current.contains(document.activeElement)) {
          e.preventDefault()
          first.focus()
        }
      }
      // the game behind the dialog must not react to these keys
      if (e.key !== 'Tab') e.stopPropagation()
    }
    document.addEventListener('keydown', onKey, true)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey, true)
      document.body.style.overflow = prev
      opener.current?.focus()
    }
  }, [open])

  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          opener.current = e.currentTarget
          change(true)
        }}
        className={
          className ??
          'rounded-full bg-white px-3 py-1 text-sm font-semibold text-indigo-600 ring-1 ring-slate-200 hover:bg-indigo-50 dark:bg-slate-800 dark:text-indigo-300 dark:ring-slate-700 dark:hover:bg-slate-700'
        }
      >
        ? How to play
      </button>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/60 p-3 sm:items-center" onMouseDown={(e) => e.target === e.currentTarget && change(false)}>
          <div ref={dialog} role="dialog" aria-modal="true" aria-labelledby={titleId} className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-3xl bg-white p-4 shadow-xl dark:bg-slate-800">
            <div className="mb-3 flex items-center justify-between">
              <h2 id={titleId} className="text-lg font-extrabold text-slate-900 dark:text-slate-100">
                {title}
              </h2>
              <button ref={closeBtn} type="button" onClick={() => change(false)} className="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-600 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600">
                Close ✕
              </button>
            </div>
            {children}
          </div>
        </div>
      )}
    </>
  )
}
