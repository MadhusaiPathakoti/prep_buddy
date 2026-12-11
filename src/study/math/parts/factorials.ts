import type { StudyDoc } from '../../types'

const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1))

/** n!, written out as the product, and its value, for n = 1 to 10. */
const rows: string[][] = Array.from({ length: 10 }, (_, i) => {
  const n = i + 1
  const product = n === 1 ? '1' : Array.from({ length: n }, (_, k) => n - k).join(' × ')
  return [`${n}!`, product, String(fact(n))]
})

/** How each factorial grows from the one before: n! = n × (n − 1)!. */
const stepRows: string[][] = Array.from({ length: 9 }, (_, i) => {
  const n = i + 2
  return [`${n}!`, `${n} × ${n - 1}!`, `${n} × ${fact(n - 1)}`, String(fact(n))]
})

const trailing = (n: number): number => {
  let c = 0
  for (let p = 5; p <= n; p *= 5) c += Math.floor(n / p)
  return c
}

const doc: StudyDoc = {
  id: 'factorials',
  title: 'Factorials 1–10',
  summary: 'n! for n = 1 to 10 to learn by heart, how each one is built from the one before, and the shortcuts for ratios, trailing zeros and unit digits.',
  practice: [
    { label: 'Permutations & Combinations chapter', to: '/study/math/permutations-combinations' },
    { label: 'Number System chapter (powers in a factorial)', to: '/study/math/number-system' },
  ],
  blocks: [
    { t: 'heading', text: 'Factorials from 1 to 10' },
    {
      t: 'text',
      text: 'The factorial of n is the product of all the whole numbers from 1 up to n: **n! = n × (n − 1) × … × 2 × 1**. By definition **0! = 1**. They are the building blocks of Permutations & Combinations, Probability and Number Series, so learn these ten values until you do not have to calculate them.',
    },
    { t: 'table', title: 'n! for n = 1 to 10', head: ['n!', 'Product', 'Value'], rows },
    { t: 'heading', text: 'Build each from the one before' },
    {
      t: 'text',
      text: 'Never recompute from scratch: **n! = n × (n − 1)!**. Remember 5! = 120 and 7! = 5040 as anchors and walk from them.',
    },
    { t: 'table', title: 'n! = n × (n − 1)!', head: ['n!', 'Rule', 'With values', 'Value'], rows: stepRows },
    {
      t: 'bullets',
      title: 'Memory hooks',
      items: [
        '**3! = 6, 4! = 24, 5! = 120** are the ones you use every day; **6! = 720** and **7! = 5040** come next.',
        '**8! = 40320** is 8 × 5040, and **9! = 362880** is 9 × 40320. **10! = 3628800** is 10 × 362880, so it is 362880 with a zero written after it.',
        'From 5! on every factorial ends in 0, and 10! ends in two zeros.',
        'Every factorial from 2! up is even, and from 3! up is divisible by 6.',
      ],
    },
    { t: 'heading', text: 'Shortcuts' },
    {
      t: 'formulas',
      title: 'Ratios and combinations without multiplying everything',
      rows: [
        { name: 'Ratio of neighbours', formula: 'n!/(n − 1)! = n', note: '10!/9! = 10' },
        { name: 'Ratio two apart', formula: 'n!/(n − 2)! = n(n − 1)', note: '10!/8! = 90' },
        { name: 'Ratio k apart', formula: 'n!/(n − k)! = n(n − 1)…(n − k + 1)', note: '9!/6! = 9 × 8 × 7 = 504' },
        { name: 'Combination', formula: 'ⁿCᵣ = n!/(r!(n − r)!)', note: '⁸C₃ = 8!/(3! 5!) = 8 × 7 × 6 ÷ 6 = 56' },
        { name: 'Permutation', formula: 'ⁿPᵣ = n!/(n − r)!', note: '⁷P₃ = 7 × 6 × 5 = 210' },
        { name: 'Take a factorial out', formula: 'n! + (n − 1)! = (n − 1)!(n + 1)', note: '6! + 5! = 5!(6 + 1) = 840' },
      ],
    },
    {
      t: 'table',
      title: 'Trailing zeros in n! (the number of 5s in the factors)',
      head: ['n', ...Array.from({ length: 10 }, (_, i) => String(i + 1))],
      rows: [['Zeros at the end of n!', ...Array.from({ length: 10 }, (_, i) => String(trailing(i + 1)))]],
      note: 'Count the multiples of 5 up to n (and of 25, 125 … for bigger n). Up to 10 only 5 and 10 are multiples of 5, so 5! to 9! end in one zero and 10! in two.',
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Unit digit of 1! + 2! + 3! + …',
      text: 'From 5! onward every factorial ends in 0, so only the first four matter: 1! + 2! + 3! + 4! = 1 + 2 + 6 + 24 = 33. A sum of factorials with five or more terms always has unit digit **3**.',
    },
    {
      t: 'examples',
      title: 'Worked examples',
      items: [
        { q: 'Find 8!/6!.', steps: '8!/6! = 8 × 7', a: '56' },
        { q: 'Find 7!/(4! × 3!).', steps: '7! = 5040, 4! = 24, 3! = 6 → 5040 ÷ 144. Or 7 × 6 × 5 ÷ 6 = 35.', a: '35' },
        { q: 'How many trailing zeros does 10! have?', steps: 'Multiples of 5 up to 10: 5 and 10 → 2.', a: '2 (10! = 3628800)' },
        { q: 'Simplify 9! − 8!.', steps: '8!(9 − 1) = 40320 × 8.', a: '322560' },
        { q: 'What is the unit digit of 1! + 2! + 3! + … + 10!?', steps: '1 + 2 + 6 + 24 = 33, and every term after that ends in 0.', a: '3' },
      ],
    },
  ],
}

export default doc
