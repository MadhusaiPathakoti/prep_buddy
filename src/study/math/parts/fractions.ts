import type { Block, StudyDoc } from '../../types'

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b))

/** Decimal expansion of p/q: 0.5, 0.(3), 0.08(3), or a rounded 6-place value when the repeating block is long. */
function decimalOf(p: number, q: number): string {
  let rem = p % q
  const whole = Math.floor(p / q)
  const seen = new Map<number, number>()
  const digits: number[] = []
  while (rem !== 0 && !seen.has(rem)) {
    seen.set(rem, digits.length)
    rem *= 10
    digits.push(Math.floor(rem / q))
    rem %= q
  }
  if (rem === 0) return `${whole}${digits.length ? '.' + digits.join('') : ''}`
  const start = seen.get(rem) as number
  const cycle = digits.slice(start)
  if (cycle.length > 6) return `≈ ${(p / q).toFixed(6)}`
  return `${whole}.${digits.slice(0, start).join('')}(${cycle.join('')})`
}

/** 100p/q as a mixed number: 33 1/3, 12 1/2, 4. */
function mixedPercent(p: number, q: number): string {
  const num = 100 * p
  const whole = Math.floor(num / q)
  const r = num % q
  if (r === 0) return `${whole}%`
  const g = gcd(r, q)
  return `${whole} ${r / g}/${q / g}%`
}

function percent2(p: number, q: number): string {
  return `${Number(((100 * p) / q).toFixed(2))}%`
}

const RANGES: [number, number][] = [
  [2, 6],
  [7, 10],
  [11, 13],
  [14, 17],
  [18, 21],
  [22, 25],
]

function fractionTable(from: number, to: number): Block {
  const rows: string[][] = []
  for (let q = from; q <= to; q++) {
    for (let p = 1; p < q; p++) {
      if (gcd(p, q) !== 1) continue
      rows.push([`${p}/${q}`, mixedPercent(p, q), percent2(p, q), decimalOf(p, q)])
    }
  }
  return { t: 'table', title: `Denominators ${from} to ${to}`, head: ['Fraction', 'Exact %', 'Percent (2 dp)', 'Decimal'], rows }
}

const doc: StudyDoc = {
  id: 'fractions',
  title: 'Fractions, Decimals & Percentages',
  summary: 'All 199 fractions in lowest terms for denominators 2 to 25, as exact mixed-number percentages, decimals and rounded percentages, with the patterns that make them easy to remember.',
  practice: [
    { label: 'Ratios to Percentage', to: '/speed-math/ratios' },
    { label: 'Percentage to Ratio', to: '/speed-math/percent-to-ratio' },
    { label: 'Percentage of a Number', to: '/maths/percentage-of-number' },
    { label: 'Compare Fractions', to: '/maths/compare-fractions' },
    { label: 'Percentage ↔ Degree', to: '/quant/percent-degree' },
  ],
  blocks: [
    { t: 'heading', text: 'The fraction matrix' },
    {
      t: 'text',
      text: 'Essential for Data Interpretation (pie charts, line graphs, tables) and Profit & Loss. Only fractions in lowest terms are listed: 2/4 or 6/9 are left out because they equal 1/2 and 2/3. In the decimal column, **0.1(6)** means 0.1666… and **0.(142857)** means 0.142857142857…; a value marked ≈ has a long repeating block and is rounded to six places.',
    },
    ...RANGES.map(([a, b]) => fractionTable(a, b)),
    { t: 'heading', text: 'Patterns that make them easy' },
    {
      t: 'bullets',
      items: [
        '**The 1/7 cycle.** 1/7 = 14.28%, 2/7 = 28.57%, 3/7 = 42.86%, 4/7 = 57.14%, 5/7 = 71.43%, 6/7 = 85.71%. The same six digits 142857 rotate: 14-28-57-71-85-42 repeats for ever.',
        '**1/9 versus 1/11.** 1/9 = 11.11% (multiples of 11) and 1/11 = 9.09% (multiples of 9). If you see 44.44% think 4/9; if you see 45.45% think 5/11.',
        '**The halving rule.** 1/2 = 50%, 1/4 = 25%, 1/8 = 12.5%, 1/16 = 6.25%, 1/32 = 3.125%.',
        '**Splitting percentages.** 56.25% of 640 = (50% + 6.25%) of 640 = 320 + (1/16 × 640) = 320 + 40 = 360.',
      ],
    },
    {
      t: 'bullets',
      title: 'Recurring-decimal patterns',
      items: [
        '**Sevenths.** Every k/7 is the same six digits rotated: 1/7 = 0.(142857), 2/7 = 0.(285714), 3/7 = 0.(428571), 4/7 = 0.(571428), 5/7 = 0.(714285), 6/7 = 0.(857142).',
        '**Thirteenths** come in two families. 1/13 = 0.(076923), and 3/13, 4/13, 9/13, 10/13, 12/13 rotate it. 2/13 = 0.(153846), and 5/13, 6/13, 7/13, 8/13, 11/13 rotate that.',
        '**Terminating or repeating?** A fraction in lowest terms terminates only if its denominator has no prime factor other than 2 and 5 (2, 4, 5, 8, 10, 16, 20 and 25 here). Any other prime factor makes it repeat.',
      ],
    },
    {
      t: 'examples',
      items: [
        { q: 'Write 5/8 as a percentage.', steps: '1/8 = 12.5%, so 5/8 = 5 × 12.5%', a: '62.5%' },
        { q: 'What fraction is 63.64%?', steps: '63.64 is a multiple of 9.09: 7 × 9.09 = 63.64', a: '7/11' },
        { q: '37.5% of 480', steps: '37.5% = 3/8 → 480 ÷ 8 = 60 → 3 × 60', a: '180' },
        { q: 'Does 7/40 terminate?', steps: '40 = 2³ × 5, only primes 2 and 5', a: 'Yes: 0.175' },
        { q: 'Does 5/12 terminate?', steps: '12 = 2² × 3, the factor 3 makes it repeat', a: 'No: 0.41(6)' },
      ],
    },
  ],
}

export default doc
