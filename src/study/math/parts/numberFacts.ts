import type { Block, StudyDoc } from '../../types'

const isPrime = (n: number): boolean => {
  if (n < 2) return false
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false
  return true
}

const PRIMES = Array.from({ length: 100 }, (_, i) => i + 1).filter(isPrime)

const primeRows: string[][] = Array.from({ length: 10 }, (_, i) => {
  const lo = i * 10 + 1
  const hi = i * 10 + 10
  const inBand = PRIMES.filter((p) => p >= lo && p <= hi)
  return [`${lo}–${hi}`, inBand.join(', '), String(inBand.length)]
})

const PERFECT: { p: number }[] = [{ p: 2 }, { p: 3 }, { p: 5 }, { p: 7 }, { p: 13 }]

const perfectRows: string[][] = PERFECT.map(({ p }) => {
  const a = 2 ** (p - 1)
  const b = 2 ** p - 1
  return [String(a * b), `2^${p - 1} × (2^${p} − 1) = ${a} × ${b}`, String(p)]
})

function chunkTable(title: string, items: string[][], per: number): Block {
  const sets = Math.ceil(items.length / per)
  const width = items[0].length
  const head: string[] = []
  for (let s = 0; s < sets; s++) head.push(...(width === 2 ? ['n × (n + 1)', 'Product'] : ['n', 'n²']))
  const rows: string[][] = []
  for (let r = 0; r < per; r++) {
    const row: string[] = []
    for (let s = 0; s < sets; s++) row.push(...(items[s * per + r] ?? ['', '']))
    rows.push(row)
  }
  return { t: 'table', title, head, rows }
}

const consecutive = Array.from({ length: 49 }, (_, i) => [`${i + 1} × ${i + 2}`, String((i + 1) * (i + 2))])

const powersOf2: string[][] = Array.from({ length: 10 }, (_, i) => [`2^${i + 1}`, String(2 ** (i + 1))])

const powerGrid: string[][] = [3, 4, 5, 6, 7, 8, 9, 10].map((b) => [String(b), ...[1, 2, 3, 4, 5].map((e) => String(b ** e))])

const doc: StudyDoc = {
  id: 'number-facts',
  title: 'Numbers to Know by Heart',
  summary: 'Primes to 100, the first five perfect numbers, powers of 2 to 10, powers of 3–10 to the fifth, and every consecutive product from 1 × 2 to 49 × 50.',
  practice: [
    { label: 'Powers', to: '/speed-math/powers' },
    { label: 'Twin Number Products', to: '/speed-math/twin-number-products' },
    { label: 'Factor Pairs', to: '/maths/factor-pairs' },
    { label: 'Series Warm-up', to: '/maths/series-warmup' },
  ],
  blocks: [
    { t: 'heading', text: 'Prime numbers from 1 to 100' },
    {
      t: 'text',
      text: 'There are **25** primes below 100: ' + PRIMES.join(', ') + '.',
    },
    { t: 'table', title: 'Primes by tens', head: ['Range', 'Primes', 'Count'], rows: primeRows },
    {
      t: 'callout',
      kind: 'tip',
      title: '💡 Is it prime? (under 100)',
      text: 'A number below 100 that is not divisible by 2, 3, 5 or 7 is prime (7 × 7 = 49 and 11 × 11 = 121 is already past 100). 1 is not prime, and 2 is the only even prime.',
    },
    { t: 'heading', text: 'The first five perfect numbers' },
    {
      t: 'text',
      text: 'A perfect number equals the sum of its proper divisors. Every known even perfect number has the form **2^(p−1) × (2^p − 1)**, where both p and 2^p − 1 (a Mersenne prime) are prime (Euclid–Euler theorem).',
    },
    { t: 'table', head: ['Perfect number', 'Formula', 'p'], rows: perfectRows },
    {
      t: 'examples',
      items: [
        { q: 'Show that 28 is perfect.', steps: 'Proper divisors: 1, 2, 4, 7, 14 → 1 + 2 + 4 + 7 + 14', a: '28' },
        { q: 'Show that 496 is perfect.', steps: 'Proper divisors: 1, 2, 4, 8, 16, 31, 62, 124, 248 → sum', a: '496' },
      ],
    },
    { t: 'heading', text: 'Powers' },
    { t: 'table', title: 'Powers of 2 (up to 2¹⁰)', head: ['Power', 'Value'], rows: powersOf2 },
    { t: 'table', title: 'Powers of 3 to 10 (up to the fifth power)', head: ['Base', 'n¹', 'n²', 'n³', 'n⁴', 'n⁵'], rows: powerGrid },
    { t: 'heading', text: 'Consecutive products 1 × 2 to 49 × 50' },
    {
      t: 'text',
      text: 'Each product is **n × (n + 1) = n² + n**, so 17 × 18 = 289 + 17 = 306. The reverse is just as useful: a number like 756 is 27 × 28, because √756 is a little above 27.',
    },
    chunkTable('Consecutive products', consecutive, 10),
    {
      t: 'examples',
      items: [
        { q: 'Which two consecutive numbers multiply to 1190?', steps: '√1190 ≈ 34.5, so try 34 × 35', a: '34 and 35' },
        { q: '45 × 46', steps: '45² + 45 = 2025 + 45', a: '2070' },
      ],
    },
  ],
}

export default doc
