// Turns the text and picture positions of a daily current-affairs PDF into topics. No DOM here, so it runs the same in
// the browser and in Node (scripts/tmp tests).
//
// The PDFs share one layout: a section heading ("Banking & Finance", "National", "Sports"...) at the left margin, then
// each news item's headline at the left margin, then its facts as bullets in three levels (● ○ ■), long bullets wrapping
// onto indented lines. Infographics sit right after the item they illustrate. Every page also has a full-page background
// picture and a thin footer banner, which are not content.

import type { PageData, PageRect } from '../editorial/parse'

export interface CaPoint {
  t: string
  sub?: CaPoint[]
}

export interface CaTopic {
  /** unique within its day */
  id: string
  category: string
  headline: string
  points: CaPoint[]
  /** picture ids (see CaParsed.images), in the order they appear */
  images: string[]
}

export interface CaImageRef {
  id: string
  page: number
  rect: PageRect
}

export interface CaParsed {
  date: string | null
  topics: CaTopic[]
  images: CaImageRef[]
}

/** Section headings these PDFs use (compared case- and punctuation-insensitively), and the category each one maps to. */
const SECTIONS: Record<string, string> = {
  'banking finance': 'Banking & Finance',
  banking: 'Banking & Finance',
  'banking economy': 'Banking & Finance',
  economy: 'Economy',
  'economy business': 'Economy',
  business: 'Business',
  'business economy': 'Business',
  insurance: 'Insurance',
  national: 'National',
  'national news': 'National',
  international: 'International',
  'international news': 'International',
  states: 'States',
  'state news': 'States',
  'appointments resignations': 'Appointments',
  appointments: 'Appointments',
  'appointment resignation': 'Appointments',
  'awards recognitions': 'Awards',
  'awards honours': 'Awards',
  'awards honors': 'Awards',
  awards: 'Awards',
  sports: 'Sports',
  sport: 'Sports',
  schemes: 'Schemes',
  'government schemes': 'Schemes',
  'schemes policies': 'Schemes',
  'ranks reports': 'Ranks & Reports',
  'ranks indices': 'Ranks & Reports',
  'reports indices': 'Ranks & Reports',
  'ranking reports': 'Ranks & Reports',
  'important days': 'Important Days',
  'days events': 'Important Days',
  defence: 'Defence',
  defense: 'Defence',
  obituary: 'Obituary',
  obituaries: 'Obituary',
  'science technology': 'Science & Tech',
  'science tech': 'Science & Tech',
  'environment ecology': 'Environment',
  environment: 'Environment',
  'summits conferences': 'Summits & Agreements',
  'agreements mous': 'Summits & Agreements',
  'summits agreements': 'Summits & Agreements',
  agreements: 'Summits & Agreements',
  mous: 'Summits & Agreements',
  'books authors': 'Books & Authors',
  miscellaneous: 'Miscellaneous',
  misc: 'Miscellaneous',
}

const sectionKey = (s: string) =>
  s
    .toLowerCase()
    .replace(/&|\band\b/g, ' ')
    .replace(/[^a-z ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

/** The category for a left-margin line, or null when it is not a known section heading. */
export function sectionOf(line: string): string | null {
  return SECTIONS[sectionKey(line)] ?? null
}

const BULLETS: Record<string, number> = { '●': 1, '•': 1, '○': 2, '◦': 2, '■': 3, '▪': 3, '◆': 3 }

interface Line {
  page: number
  y: number
  x0: number
  x1: number
  text: string
  /** bullet level, 0 when the line has no bullet */
  level: number
}

/** Groups a page's text runs into lines (top to bottom), joining runs with a space where there is a visible gap. */
function linesOf(page: PageData): Line[] {
  const items = page.items.filter((i) => i.str.length > 0).sort((a, b) => b.y - a.y || a.x - b.x)
  const rows: (typeof items)[] = []
  for (const it of items) {
    const row = rows.at(-1)
    if (row && Math.abs(row[0].y - it.y) <= 3) row.push(it)
    else rows.push([it])
  }
  const out: Line[] = []
  for (const row of rows) {
    row.sort((a, b) => a.x - b.x)
    let text = ''
    let end = -Infinity
    let level = 0
    let x0 = Infinity
    for (const it of row) {
      const s = it.str
      const glyph = s.trim()
      if (!text.trim() && level === 0 && BULLETS[glyph]) {
        level = BULLETS[glyph]
        end = it.x + it.w
        continue
      }
      if (!s.trim()) {
        if (text && !text.endsWith(' ')) text += ' '
        end = it.x + it.w
        continue
      }
      if (text && !text.endsWith(' ') && !s.startsWith(' ') && it.x - end > 1) text += ' '
      if (x0 === Infinity) x0 = it.x
      text += s
      end = it.x + it.w
    }
    text = text.replace(/\s+/g, ' ').trim()
    if (!text) continue
    out.push({ page: page.n, y: row[0].y, x0, x1: end, text, level })
  }
  return out
}

/** A picture that carries content: not the page background, not the thin footer banner, not a tiny icon. */
function isContentPicture(r: PageRect, page: PageData): boolean {
  const w = r.x1 - r.x0
  const h = r.y1 - r.y0
  if (w * h > 0.6 * page.width * page.height) return false
  if (h < 45 || w < 45) return false
  return true
}

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48)

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december']

/** "24th December 2026 Printable PDF.pdf" -> "2026-12-24"; also 24-12-2026, 2026-12-24 and "December 24, 2026". */
export function dateFromText(s: string): string | null {
  const t = s.toLowerCase()
  const pad = (n: number) => String(n).padStart(2, '0')
  const ok = (y: number, m: number, d: number) => {
    const dt = new Date(Date.UTC(y, m - 1, d))
    return y >= 2000 && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d ? `${y}-${pad(m)}-${pad(d)}` : null
  }
  const mon = `(${MONTHS.map((m) => m.slice(0, 3) + `(?:${m.slice(3)})?`).join('|')})`
  let m = t.match(new RegExp(`(\\d{1,2})(?:st|nd|rd|th)?[\\s_-]*(?:of\\s+)?${mon}[\\s,_-]*(\\d{4})`))
  if (m) return ok(Number(m[3]), MONTHS.findIndex((x) => x.startsWith(m![2].slice(0, 3))) + 1, Number(m[1]))
  m = t.match(new RegExp(`${mon}[\\s_-]*(\\d{1,2})(?:st|nd|rd|th)?[\\s,_-]*(\\d{4})`))
  if (m) return ok(Number(m[3]), MONTHS.findIndex((x) => x.startsWith(m![1].slice(0, 3))) + 1, Number(m[2]))
  m = t.match(/(20\d{2})[-_.](\d{1,2})[-_.](\d{1,2})/)
  if (m) return ok(Number(m[1]), Number(m[2]), Number(m[3]))
  m = t.match(/(\d{1,2})[-_.](\d{1,2})[-_.](20\d{2})/)
  if (m) return ok(Number(m[3]), Number(m[2]), Number(m[1]))
  return null
}

/** Reads the topics of a daily current-affairs PDF. `fileName` helps find the date. */
export function parseCurrentAffairs(pages: PageData[], fileName = ''): CaParsed {
  type Entry = { kind: 'line'; line: Line } | { kind: 'image'; ref: CaImageRef }
  const stream: Entry[] = []
  const images: CaImageRef[] = []
  for (const page of pages) {
    const entries: (Entry & { y: number })[] = []
    // page numbers and anything in the footer band
    for (const line of linesOf(page)) if (!(line.y < 70 && /^\d{1,3}$/.test(line.text))) entries.push({ kind: 'line', line, y: line.y })
    page.images.forEach((rect, i) => {
      if (!isContentPicture(rect, page)) return
      const ref = { id: `p${page.n}i${i}`, page: page.n, rect }
      images.push(ref)
      entries.push({ kind: 'image', ref, y: rect.y1 })
    })
    entries.sort((a, b) => b.y - a.y)
    stream.push(...entries)
  }

  // the left margin is where headings and headlines start; bullets are further right
  const lefts = stream.flatMap((e) => (e.kind === 'line' && e.line.level === 0 ? [e.line.x0] : []))
  const margin = lefts.length ? Math.min(...lefts) : 0
  const isLeft = (l: Line) => l.level === 0 && l.x0 <= margin + 8

  const topics: CaTopic[] = []
  let category = 'National'
  let topic: CaTopic | null = null
  let path: CaPoint[] = [] // path[k] = the latest point at bullet level k + 1, so a deeper bullet knows its parent
  let lastPoint: CaPoint | null = null
  let lastHeadline: Line | null = null

  const startTopic = (headline: string): CaTopic => {
    const t: CaTopic = { id: '', category, headline, points: [], images: [] }
    topics.push(t)
    path = []
    lastPoint = null
    return t
  }

  const lines = stream.flatMap((e) => (e.kind === 'line' ? [e.line] : []))
  let lineIndex = -1
  for (const e of stream) {
    if (e.kind === 'image') {
      topic?.images.push(e.ref.id)
      continue
    }
    const line = e.line
    lineIndex++
    if (isLeft(line)) {
      // a known section heading, or a short left line straight before another left line (a section the list doesn't know)
      const next = lines[lineIndex + 1]
      const section =
        sectionOf(line.text) ??
        (line.text.length <= 32 && line.text.split(' ').length <= 4 && !/\d/.test(line.text) && next && isLeft(next) && !sectionOf(next.text) ? line.text : null)
      if (section) {
        category = section
        topic = null
        lastHeadline = null
        continue
      }
      // a headline too long for one line wraps onto the next left line
      const pageWidth = pages.find((p) => p.n === line.page)?.width ?? 600
      if (topic && lastHeadline && topic.points.length === 0 && lastHeadline.page === line.page && lastHeadline.x1 > pageWidth - 90) {
        topic.headline += ` ${line.text}`
        lastHeadline = line
        continue
      }
      topic = startTopic(line.text)
      lastHeadline = line
      continue
    }
    if (!topic) {
      // bullets with no headline before them (a PDF that starts mid-item): the first one stands in as the headline
      topic = startTopic(line.text)
      continue
    }
    if (line.level > 0) {
      const level = Math.min(line.level, path.length + 1)
      const point: CaPoint = { t: line.text }
      if (level === 1) topic.points.push(point)
      else (path[level - 2].sub ??= []).push(point)
      path.length = level - 1
      path.push(point)
      lastPoint = point
    } else if (lastPoint) {
      lastPoint.t += ` ${line.text}` // the rest of a long bullet
    } else if (topic.points.length === 0 && lastHeadline) {
      topic.headline += ` ${line.text}`
    } else {
      const point = { t: line.text }
      topic.points.push(point)
      path = [point]
      lastPoint = point
    }
  }

  // a unique id for each topic: its anchor on the day page and its key for progress
  const used = new Set<string>()
  for (const t of topics) {
    t.headline = t.headline.replace(/\s+/g, ' ').trim()
    let id = slug(t.headline) || 'topic'
    for (let n = 2; used.has(id); n++) id = `${slug(t.headline)}-${n}`
    used.add(id)
    t.id = id
  }
  const firstText = lines
    .slice(0, 5)
    .map((l) => l.text)
    .join(' ')
  return { date: dateFromText(fileName) ?? dateFromText(firstText), topics, images }
}

/** Every point of a topic, depth first, with its depth (1-3). */
export function flatPoints(points: CaPoint[], depth = 1): { t: string; depth: number }[] {
  return points.flatMap((p) => [{ t: p.t, depth }, ...(p.sub ? flatPoints(p.sub, depth + 1) : [])])
}

/** The "Key: Value" facts of a topic (what the fact games ask about). */
export function factsOf(topic: CaTopic): { key: string; value: string }[] {
  const out: { key: string; value: string }[] = []
  for (const { t } of flatPoints(topic.points)) {
    const m = t.match(/^([^:]{2,60}):\s*(.{1,160})$/)
    if (!m) continue
    const key = m[1].trim()
    const value = m[2].trim().replace(/\.$/, '')
    if (key.split(/\s+/).length > 7 || !value || value.split(/\s+/).length > 18) continue
    out.push({ key, value })
  }
  return out
}
