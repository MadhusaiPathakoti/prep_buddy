import { Fragment, type ReactNode } from 'react'
import { headingId } from './headingId'
import type { Block, CalloutKind } from './types'

/** Inline text with **bold** spans. */
export function Rich({ text }: { text: string }): ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g)
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith('**') && p.endsWith('**') && p.length > 4 ? (
          <b key={i} className="font-semibold text-slate-900 dark:text-slate-100">
            {p.slice(2, -2)}
          </b>
        ) : (
          <Fragment key={i}>{p}</Fragment>
        ),
      )}
    </>
  )
}

const CALLOUT: Record<CalloutKind, { label: string; box: string; head: string }> = {
  tip: {
    label: '💡 Shortcut',
    box: 'bg-amber-50 ring-amber-200 dark:bg-amber-500/10 dark:ring-amber-500/30',
    head: 'text-amber-900 dark:text-amber-200',
  },
  trap: {
    label: '⚠️ Watch out',
    box: 'bg-rose-50 ring-rose-200 dark:bg-rose-500/10 dark:ring-rose-500/30',
    head: 'text-rose-900 dark:text-rose-200',
  },
  note: {
    label: 'ℹ️ Note',
    box: 'bg-sky-50 ring-sky-200 dark:bg-sky-500/10 dark:ring-sky-500/30',
    head: 'text-sky-900 dark:text-sky-200',
  },
}

const titleCls = 'mb-2 text-sm font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400'

export function BlockView({ block }: { block: Block }) {
  switch (block.t) {
    case 'heading':
      return <h2 id={headingId(block.text)} className="mt-10 scroll-mt-4 border-b border-slate-200 pb-1 text-xl font-bold text-slate-900 dark:border-slate-700 dark:text-slate-100 print:mt-6">{block.text}</h2>
    case 'text':
      return <p className="mt-3 leading-relaxed text-slate-700 dark:text-slate-300">{<Rich text={block.text} />}</p>
    case 'bullets':
      return (
        <div className="mt-3">
          {block.title && <h3 className={titleCls}>{block.title}</h3>}
          <ul className="list-disc space-y-1.5 pl-5 leading-relaxed text-slate-700 marker:text-indigo-400 dark:text-slate-300">
            {block.items.map((it, i) => (
              <li key={i}>
                <Rich text={it} />
              </li>
            ))}
          </ul>
        </div>
      )
    case 'formulas':
      return (
        <div className="mt-4 break-inside-avoid">
          {block.title && <h3 className={titleCls}>{block.title}</h3>}
          <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
            {block.rows.map((r, i) => (
              <div key={i} className="grid gap-x-4 gap-y-0.5 border-b border-slate-100 px-4 py-2.5 last:border-b-0 dark:border-slate-700 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
                <div className="text-sm text-slate-500 dark:text-slate-400">
                  <Rich text={r.name} />
                  {r.note && <span className="block text-xs text-slate-400 dark:text-slate-500">{r.note}</span>}
                </div>
                <div className="font-mono text-[15px] font-semibold text-indigo-700 dark:text-indigo-300">
                  <Rich text={r.formula} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )
    case 'table':
      return (
        <div className="mt-4">
          {block.title && <h3 className={titleCls}>{block.title}</h3>}
          <div className="overflow-x-auto rounded-2xl bg-white ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-left dark:bg-slate-900/40">
                  {block.head.map((h, i) => (
                    <th key={i} className="whitespace-nowrap px-3 py-2 font-semibold text-slate-600 dark:text-slate-300">
                      <Rich text={h} />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row, ri) => (
                  <tr key={ri} className="border-t border-slate-100 dark:border-slate-700">
                    {row.map((c, ci) => (
                      <td key={ci} className="px-3 py-1.5 align-top text-slate-700 dark:text-slate-300">
                        <Rich text={c} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {block.note && <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">{<Rich text={block.note} />}</p>}
        </div>
      )
    case 'examples':
      return (
        <div className="mt-4">
          <h3 className={titleCls}>{block.title ?? 'Worked examples'}</h3>
          <ol className="space-y-2.5">
            {block.items.map((e, i) => (
              <li key={i} className="break-inside-avoid rounded-2xl bg-white p-4 ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
                <div className="text-slate-800 dark:text-slate-200">
                  <span className="mr-2 font-semibold text-indigo-600 dark:text-indigo-400">Q{i + 1}.</span>
                  <Rich text={e.q} />
                </div>
                {e.steps && (
                  <div className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    <Rich text={e.steps} />
                  </div>
                )}
                <div className="mt-1.5 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                  Answer: <Rich text={e.a} />
                </div>
              </li>
            ))}
          </ol>
        </div>
      )
    case 'callout': {
      const c = CALLOUT[block.kind]
      return (
        <div className={['mt-4 break-inside-avoid rounded-2xl p-4 ring-1', c.box].join(' ')}>
          <div className={['text-sm font-bold', c.head].join(' ')}>{block.title ?? c.label}</div>
          <p className="mt-1 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            <Rich text={block.text} />
          </p>
        </div>
      )
    }
  }
}

export default function StudyBlocks({ blocks }: { blocks: Block[] }) {
  return (
    <div>
      {blocks.map((b, i) => (
        <BlockView key={i} block={b} />
      ))}
    </div>
  )
}
