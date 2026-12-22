// Reads a Daily Editorial PDF in the browser: the words of its cards, and each card's picture, cut out of the rendered
// slide. The PDFs are about 8 MB, more than the server accepts in one request, so the file itself never leaves the device.

import { readPageData, type PdfOps } from './pageData'
import { parseEditorial, type ImageRef, type PageData, type ParsedEditorial } from './parse'
import type { EdImages } from './types'

/** Longest side of a saved picture, in pixels: sharp on a card, and about 10-20 KB each. */
const PICTURE_PX = 360

export interface ReadEditorial extends ParsedEditorial {
  pictures: EdImages
}

interface PdfjsPage {
  getViewport(o: { scale: number }): { width: number; height: number; viewBox: number[]; convertToViewportRectangle(r: number[]): number[] }
  render(o: object): { promise: Promise<void> }
  cleanup(): unknown
}

function encode(canvas: HTMLCanvasElement): string {
  const webp = canvas.toDataURL('image/webp', 0.78)
  // browsers that cannot write WebP give a PNG instead, which is far bigger than a JPEG of a photo
  return webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', 0.82)
}

async function cutPictures(page: PdfjsPage, refs: ImageRef[]): Promise<EdImages> {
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

  const out: EdImages = {}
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
  canvas.width = canvas.height = 0 // frees the slide's memory at once on phones
  return out
}

/** `onProgress(done, total)`: reading every page counts for most of it, cutting the pictures for the rest. */
export async function readEditorialPdf(file: File, onProgress?: (done: number, total: number) => void): Promise<ReadEditorial> {
  // The "legacy" build also runs on phones whose browser is a year or two old. Loaded only when a file is picked.
  const [pdfjs, worker] = await Promise.all([import('pdfjs-dist/legacy/build/pdf.mjs'), import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url')])
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default
  const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) })
  try {
    const doc = await task.promise
    const pages: PageData[] = []
    for (let n = 1; n <= doc.numPages; n++) {
      const page = await doc.getPage(n)
      pages.push(await readPageData(page as never, n, pdfjs.OPS as unknown as PdfOps))
      page.cleanup()
      onProgress?.(n, doc.numPages + 6)
    }
    const parsed = parseEditorial(pages, file.name)
    const byPage = new Map<number, ImageRef[]>()
    for (const ref of parsed.images) byPage.set(ref.page, [...(byPage.get(ref.page) ?? []), ref])
    const pictures: EdImages = {}
    let done = 0
    for (const [n, refs] of byPage) {
      const page = (await doc.getPage(n)) as unknown as PdfjsPage
      try {
        Object.assign(pictures, await cutPictures(page, refs))
      } catch (err) {
        console.warn('[PrepBuddy editorial] could not cut the pictures of page', n, err)
      }
      page.cleanup()
      onProgress?.(doc.numPages + Math.round((++done / byPage.size) * 6), doc.numPages + 6)
    }
    // a card whose picture could not be cut simply shows none
    const has = (img: string) => (img && pictures[img] ? img : '')
    const c = parsed.content
    for (const card of [...c.vocab, ...c.oneword, ...c.phrasal, ...c.idiom]) card.img = has(card.img)
    return { ...parsed, pictures }
  } finally {
    void task.destroy()
  }
}
