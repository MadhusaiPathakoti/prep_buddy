// Reads a daily Current Affairs PDF in the browser: its topics (see pdfParse.ts) and each infographic, cut out of the
// rendered page at a size that keeps its small print readable. The PDF itself never leaves the device.

import { imageBoxes, type PdfOps } from '../editorial/pageData'
import type { PageData, PageText } from '../editorial/parse'
import { parseCurrentAffairs, type CaImageRef, type CaParsed } from './pdfParse'

/** Longest side of a saved infographic, in pixels: wide enough to read its small print, about 100-250 KB each as WebP. */
const PICTURE_PX = 1100

interface PdfjsPage {
  getViewport(o: { scale: number }): { width: number; height: number; viewBox: number[]; convertToViewportRectangle(r: number[]): number[] }
  getTextContent(): Promise<{ items: unknown[] }>
  getOperatorList(): Promise<{ fnArray: number[]; argsArray: unknown[][] }>
  render(o: object): { promise: Promise<void> }
  cleanup(): unknown
}

interface RawText {
  str: string
  transform: number[]
  width: number
  height: number
}

export interface ReadCaPdf extends CaParsed {
  pictures: Record<string, string>
}

function encode(canvas: HTMLCanvasElement): string {
  const webp = canvas.toDataURL('image/webp', 0.8)
  return webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', 0.85)
}

async function cutPictures(page: PdfjsPage, refs: CaImageRef[]): Promise<Record<string, string>> {
  const base = page.getViewport({ scale: 1 })
  const [ox, oy] = base.viewBox
  const largest = Math.max(...refs.map(({ rect }) => Math.max(rect.x1 - rect.x0, rect.y1 - rect.y0)))
  const viewport = page.getViewport({ scale: Math.min(4, Math.max(1.5, PICTURE_PX / largest)) })
  const canvas = document.createElement('canvas')
  canvas.width = Math.ceil(viewport.width)
  canvas.height = Math.ceil(viewport.height)
  const ctx = canvas.getContext('2d')
  if (!ctx) return {}
  await page.render({ canvasContext: ctx, canvas, viewport }).promise
  const out: Record<string, string> = {}
  for (const { id, rect } of refs) {
    const [ax, ay, bx, by] = viewport.convertToViewportRectangle([rect.x0 + ox, rect.y0 + oy, rect.x1 + ox, rect.y1 + oy])
    const sx = Math.max(0, Math.floor(Math.min(ax, bx)))
    const sy = Math.max(0, Math.floor(Math.min(ay, by)))
    const sw = Math.min(canvas.width - sx, Math.ceil(Math.abs(bx - ax)))
    const sh = Math.min(canvas.height - sy, Math.ceil(Math.abs(by - ay)))
    if (sw < 8 || sh < 8) continue
    const k = Math.min(1, PICTURE_PX / Math.max(sw, sh))
    const crop = document.createElement('canvas')
    crop.width = Math.round(sw * k)
    crop.height = Math.round(sh * k)
    const cctx = crop.getContext('2d')
    if (!cctx) continue
    cctx.imageSmoothingQuality = 'high'
    cctx.drawImage(canvas, sx, sy, sw, sh, 0, 0, crop.width, crop.height)
    out[id] = encode(crop)
  }
  canvas.width = canvas.height = 0 // frees the page's memory at once on phones
  return out
}

/** `onProgress(done, total)`: reading the pages, then cutting the pictures. */
export async function readCaPdf(file: File, onProgress?: (done: number, total: number) => void): Promise<ReadCaPdf> {
  const [pdfjs, worker] = await Promise.all([import('pdfjs-dist/legacy/build/pdf.mjs'), import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url')])
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default
  const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) })
  try {
    const doc = await task.promise
    const pages: PageData[] = []
    const total = doc.numPages * 2
    for (let n = 1; n <= doc.numPages; n++) {
      const page = (await doc.getPage(n)) as unknown as PdfjsPage
      const viewport = page.getViewport({ scale: 1 })
      const [x0, y0] = viewport.viewBox
      const { items } = await page.getTextContent()
      const text: PageText[] = items
        .filter((i): i is RawText => typeof (i as RawText).str === 'string')
        .map((i) => ({ str: i.str, x: i.transform[4] - x0, y: i.transform[5] - y0, w: i.width, h: i.height || Math.abs(i.transform[3]) }))
      const ops = await page.getOperatorList()
      pages.push({ n, width: viewport.width, height: viewport.height, items: text, images: imageBoxes(ops.fnArray, ops.argsArray, pdfjs.OPS as unknown as PdfOps, [x0, y0]) })
      page.cleanup()
      onProgress?.(n, total)
    }
    const parsed = parseCurrentAffairs(pages, file.name)
    const byPage = new Map<number, CaImageRef[]>()
    for (const ref of parsed.images) byPage.set(ref.page, [...(byPage.get(ref.page) ?? []), ref])
    const pictures: Record<string, string> = {}
    let done = 0
    for (const [n, refs] of byPage) {
      const page = (await doc.getPage(n)) as unknown as PdfjsPage
      try {
        Object.assign(pictures, await cutPictures(page, refs))
      } catch (err) {
        console.warn('[PrepBuddy current affairs] could not cut the pictures of page', n, err)
      }
      page.cleanup()
      onProgress?.(doc.numPages + Math.round((++done / byPage.size) * doc.numPages), total)
    }
    // a topic whose picture could not be cut simply shows none
    for (const t of parsed.topics) t.images = t.images.filter((id) => pictures[id])
    return { ...parsed, pictures }
  } finally {
    void task.destroy()
  }
}
