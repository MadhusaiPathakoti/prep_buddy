// Reads the text of a PDF, line by line, in the browser. The checklists are over 20 MB (page artwork), far more than the
// server accepts in one request, so the file never leaves the device: only the words read from it are saved.

/** The parts of a PDF.js text item used here. */
interface TextItem {
  str: string
  /** [a, b, c, d, x, y] */
  transform: number[]
  width: number
  height: number
}

export interface PdfDocument {
  numPages: number
  getPage(n: number): Promise<{ getTextContent(): Promise<{ items: unknown[] }>; cleanup(): unknown }>
}

/** Puts a page's text runs back into lines: runs at the same height, left to right, with a space where there is a gap. */
function pageLines(items: TextItem[]): string[] {
  const rows: { y: number; runs: TextItem[] }[] = []
  for (const item of items) {
    if (!item.str) continue
    const y = item.transform[5]
    const tolerance = Math.max(2, (item.height || 10) * 0.35)
    const row = rows.find((r) => Math.abs(r.y - y) <= tolerance)
    if (row) row.runs.push(item)
    else rows.push({ y, runs: [item] })
  }
  rows.sort((a, b) => b.y - a.y)
  return rows.map(({ runs }) => {
    runs.sort((a, b) => a.transform[4] - b.transform[4])
    let text = ''
    let end = -Infinity
    for (const run of runs) {
      const x = run.transform[4]
      const gap = x - end
      if (text && gap > (run.height || 10) * 0.15 && !text.endsWith(' ') && !run.str.startsWith(' ')) text += ' '
      text += run.str
      end = x + run.width
    }
    return text
  })
}

export async function documentLines(doc: PdfDocument, onProgress?: (done: number, total: number) => void): Promise<string[]> {
  const lines: string[] = []
  for (let n = 1; n <= doc.numPages; n++) {
    const page = await doc.getPage(n)
    const { items } = await page.getTextContent()
    lines.push(...pageLines(items.filter((i): i is TextItem => typeof (i as TextItem).str === 'string')))
    page.cleanup()
    onProgress?.(n, doc.numPages)
  }
  return lines
}

export async function readPdfLines(file: File, onProgress?: (done: number, total: number) => void): Promise<string[]> {
  // The "legacy" build also runs on phones whose browser is a year or two old. Loaded only when a file is picked.
  const [pdfjs, worker] = await Promise.all([import('pdfjs-dist/legacy/build/pdf.mjs'), import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url')])
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default
  const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) })
  try {
    return await documentLines((await task.promise) as unknown as PdfDocument, onProgress)
  } finally {
    void task.destroy()
  }
}
