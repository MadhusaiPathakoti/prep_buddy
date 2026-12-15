/** A stem or explanation from the exam bank: plain lines, with "• " lines as bullets and numbered statements indented. */
export default function ExamText({ text, className = '' }: { text: string; className?: string }) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {text.split('\n').map((line, i) => {
        if (line.startsWith('• '))
          return (
            <div key={i} className="flex gap-2">
              <span aria-hidden="true" className="select-none opacity-50">
                •
              </span>
              <span className="min-w-0">{line.slice(2)}</span>
            </div>
          )
        const numbered = /^(\d{1,2}[.)]|[IVX]{1,4}[.)]|[A-E][.)])\s+(.*)$/.exec(line)
        if (numbered)
          return (
            <div key={i} className="flex gap-2 pl-2 font-medium">
              <span className="shrink-0 opacity-60">{numbered[1]}</span>
              <span className="min-w-0">{numbered[2]}</span>
            </div>
          )
        return <p key={i}>{line}</p>
      })}
    </div>
  )
}
