import type { Stimulus, StimulusPart } from '../mocks/types'

const fmt = (n: number): string => String(Number(n.toFixed(2)))

/**
 * Tables worked out from a set's data: for a chart, the numbers laid out as a table with totals; for a table, the same with
 * row and column totals added; for a pie chart, share, central angle and the share of the total. Generated sets already carry
 * their own `workings`; this fills in for any set that has none.
 */
export function deriveTables(stimulus: Stimulus): StimulusPart[] {
  if (stimulus.workings && stimulus.workings.length) return stimulus.workings
  const out: StimulusPart[] = []
  for (const part of stimulus.parts) {
    if (part.kind === 'bar' || part.kind === 'line' || part.kind === 'radar') {
      const cols = [part.heading ? 'Item' : 'Category', ...part.series.map((s) => s.name), ...(part.series.length > 1 ? ['Total'] : [])]
      const rows: (string | number)[][] = part.categories.map((c, i) => {
        const vals = part.series.map((s) => s.values[i])
        return [c, ...vals.map(fmt), ...(part.series.length > 1 ? [fmt(vals.reduce((a, b) => a + b, 0))] : [])]
      })
      const totals = part.series.map((s) => s.values.reduce((a, b) => a + b, 0))
      rows.push(['Total', ...totals.map(fmt), ...(part.series.length > 1 ? [fmt(totals.reduce((a, b) => a + b, 0))] : [])])
      out.push({ kind: 'table', heading: `Data read from the ${part.kind === 'bar' ? 'bar graph' : part.kind === 'radar' ? 'radar chart' : 'line graph'}, with totals`, columns: cols, rows })
    } else if (part.kind === 'pie') {
      const total = part.slices.reduce((a, s) => a + s.value, 0)
      out.push({
        kind: 'table',
        heading: 'Pie chart as a table',
        columns: ['Sector', 'Value', 'Share of total (%)', 'Central angle (°)'],
        rows: [
          ...part.slices.map((s) => [s.label, fmt(s.value), fmt((s.value / total) * 100), fmt((s.value / total) * 360)]),
          ['Total', fmt(total), '100', '360'],
        ],
      })
    } else if (part.kind === 'table') {
      const nums = part.rows.every((r) => r.slice(1).every((c) => typeof c === 'number' || (typeof c === 'string' && c !== '' && !Number.isNaN(Number(c)))))
      if (nums && part.columns.length > 2) {
        const rows = part.rows.map((r) => [...r, fmt(r.slice(1).reduce<number>((a, b) => a + Number(b), 0))])
        const colTotals = part.columns.slice(1).map((_, ci) => part.rows.reduce((a, r) => a + Number(r[ci + 1]), 0))
        rows.push(['Total', ...colTotals.map(fmt), fmt(colTotals.reduce((a, b) => a + b, 0))])
        out.push({ kind: 'table', heading: 'The table with row and column totals', columns: [...part.columns, 'Total'], rows })
      }
    }
  }
  return out
}
