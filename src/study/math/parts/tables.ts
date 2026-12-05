import type { Block, StudyDoc } from '../../types'

/** Tables 1 to 30 in groups of six, each cell a product n × base. */
const GROUPS: [number, number][] = [
  [1, 6],
  [7, 12],
  [13, 18],
  [19, 24],
  [25, 30],
]

function tableBlock(from: number, to: number): Block {
  const bases = Array.from({ length: to - from + 1 }, (_, i) => from + i)
  return {
    t: 'table',
    title: `Tables of ${from} to ${to}`,
    head: ['n', ...bases.map((b) => `${b} × n`)],
    rows: Array.from({ length: 20 }, (_, i) => [String(i + 1), ...bases.map((b) => String(b * (i + 1)))]),
  }
}

const doc: StudyDoc = {
  id: 'tables',
  title: 'Multiplication Tables 1–30',
  summary: 'Tables 1 to 30, each up to ×20, plus the speed-multiplication shortcuts for 5, 25, 125, 11 and numbers near 100.',
  practice: [
    { label: 'Tables Practice', to: '/speed-math/tables' },
    { label: 'Multiply Near a Base', to: '/maths/multiply-near-base' },
    { label: 'Twin Number Products', to: '/speed-math/twin-number-products' },
  ],
  blocks: [
    { t: 'heading', text: 'The tables' },
    {
      t: 'text',
      text: 'Read down a column to learn one table, or across a row to see the same multiplier for six tables at once. The bases **13, 14, 16, 17, 18, 19, 23 and 24** are tested most often in banking DI and simplification, so know those cold.',
    },
    ...GROUPS.map(([a, b]) => tableBlock(a, b)),
    { t: 'heading', text: 'Speed multiplication shortcuts' },
    {
      t: 'formulas',
      title: 'Multiply by 5, 25, 125 and 11',
      rows: [
        { name: '× 5', formula: 'n × 5 = (n ÷ 2) × 10', note: 'half the number, then append a zero' },
        { name: '× 25', formula: 'n × 25 = (n ÷ 4) × 100' },
        { name: '× 125', formula: 'n × 125 = (n ÷ 8) × 1000' },
        { name: '× 11', formula: 'keep first and last digit, add neighbouring pairs', note: 'carry when a pair adds to 10 or more' },
        { name: 'Numbers near 100', formula: '(100 + a)(100 + b) = (100 + a + b) | ab', note: 'a and b are the excesses; write ab in two digits' },
        { name: 'Consecutive numbers', formula: 'n × (n + 1) = n² + n' },
        { name: 'Difference of squares', formula: '(a − b)(a + b) = a² − b²' },
      ],
    },
    {
      t: 'examples',
      items: [
        { q: '68 × 5', steps: '68 ÷ 2 = 34 → append 0', a: '340' },
        { q: '76 × 25', steps: '76 ÷ 4 = 19 → × 100', a: '1900' },
        { q: '72 × 125', steps: '72 ÷ 8 = 9 → × 1000', a: '9000' },
        { q: '354 × 11', steps: 'last digit 4 | 5 + 4 = 9 | 3 + 5 = 8 | first digit 3', a: '3894' },
        { q: '104 × 107', steps: 'excesses +4 and +7 → cross-add 104 + 7 = 111 | product of excesses 4 × 7 = 28', a: '11128' },
        { q: '17 × 18', steps: '17² + 17 = 289 + 17', a: '306' },
        { q: '27 × 33', steps: '(30 − 3)(30 + 3) = 900 − 9', a: '891' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      text: 'Before multiplying by 25 or 125, ask whether the number divides by 4 or 8. If it does, the answer is one division and a shift of the decimal. If not, split it: 25 × 38 = 25 × 40 − 25 × 2 = 1000 − 50 = 950.',
    },
  ],
}

export default doc
