// Reads one PDF.js page into what parse.ts needs: its text runs with positions, and the box each picture is drawn in.
// No DOM here, so tests can run it in Node with the same PDF.js build.

import type { PageData, PageRect, PageText } from './parse'

type Matrix = [number, number, number, number, number, number]

/** The parts of PDF.js used here. */
export interface PdfPage {
  getViewport(o: { scale: number }): { width: number; height: number; viewBox: number[] }
  getTextContent(): Promise<{ items: unknown[] }>
  getOperatorList(): Promise<{ fnArray: number[]; argsArray: unknown[][] }>
}

export interface PdfOps {
  save: number
  restore: number
  transform: number
  paintFormXObjectBegin: number
  paintFormXObjectEnd: number
  paintImageXObject: number
  paintInlineImageXObject: number
  paintImageXObjectRepeat?: number
}

const multiply = (m: Matrix, n: Matrix): Matrix => [
  m[0] * n[0] + m[2] * n[1],
  m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3],
  m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4],
  m[1] * n[4] + m[3] * n[5] + m[5],
]

/** The page-space box of the unit square under `m` (where an image is painted). */
function unitBox(m: Matrix): PageRect {
  const xs = [m[4], m[0] + m[4], m[2] + m[4], m[0] + m[2] + m[4]]
  const ys = [m[5], m[1] + m[5], m[3] + m[5], m[1] + m[3] + m[5]]
  return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) }
}

/** Follows the drawing state through the page's operators and notes where every image lands. */
export function imageBoxes(fnArray: number[], argsArray: unknown[][], OPS: PdfOps, origin: [number, number] = [0, 0]): PageRect[] {
  let ctm: Matrix = [1, 0, 0, 1, -origin[0], -origin[1]]
  const stack: Matrix[] = []
  const out: PageRect[] = []
  for (let i = 0; i < fnArray.length; i++) {
    const fn = fnArray[i]
    const args = argsArray[i]
    if (fn === OPS.save) stack.push(ctm)
    else if (fn === OPS.restore) ctm = stack.pop() ?? ctm
    else if (fn === OPS.transform) ctm = multiply(ctm, args as Matrix)
    else if (fn === OPS.paintFormXObjectBegin) {
      stack.push(ctm)
      const m = args?.[0]
      if (Array.isArray(m) && m.length === 6) ctm = multiply(ctm, m as Matrix)
    } else if (fn === OPS.paintFormXObjectEnd) ctm = stack.pop() ?? ctm
    else if (fn === OPS.paintImageXObject || fn === OPS.paintInlineImageXObject) out.push(unitBox(ctm))
  }
  return out
}

interface RawText {
  str: string
  transform: number[]
  width: number
  height: number
}

/**
 * Only card slides need their pictures located: asking for a page's drawing operators makes PDF.js decode every image on
 * it, which on a 100-slide PDF is most of the reading time. Every other slide is read for its text only.
 */
const CARD_SLIDE = /\bSYNONYMS\b|^\(1\)/m

export async function readPageData(page: PdfPage, n: number, OPS: PdfOps): Promise<PageData> {
  const viewport = page.getViewport({ scale: 1 })
  const [x0, y0] = viewport.viewBox
  const { items } = await page.getTextContent()
  const text: PageText[] = items
    .filter((i): i is RawText => typeof (i as RawText).str === 'string')
    .map((i) => ({ str: i.str, x: i.transform[4] - x0, y: i.transform[5] - y0, w: i.width, h: i.height || Math.abs(i.transform[3]) }))
  if (!CARD_SLIDE.test(text.map((t) => t.str.trim()).join('\n'))) return { n, width: viewport.width, height: viewport.height, items: text, images: [] }
  const ops = await page.getOperatorList()
  return { n, width: viewport.width, height: viewport.height, items: text, images: imageBoxes(ops.fnArray, ops.argsArray, OPS, [x0, y0]) }
}
