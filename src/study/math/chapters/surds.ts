import type { StudyDoc } from '../../types'

const doc: StudyDoc = {
  id: 'surds',
  title: 'Surds & Roots',
  summary:
    'Laws for multiplying, dividing and simplifying irrational roots, the expansion identities and how to rationalise a denominator. Needed for simplification, comparing roots and many algebra questions.',
  blocks: [
    { t: 'heading', text: 'What is a surd?' },
    {
      t: 'text',
      text: 'A **surd** is an irrational root that cannot be written as a rational number, for example √2, ∛5, ⁴√7. Roots such as √9 = 3 or ∛27 = 3 are not surds. In ⁿ√a, **n** is the order (index) and **a** is the radicand. The rules below assume a, b > 0 and positive integers m, n.',
    },
    {
      t: 'bullets',
      title: 'Terms',
      items: [
        '**Pure surd:** no rational factor outside the root, e.g. √12.',
        '**Mixed surd:** a rational factor times a surd, e.g. 2√3 (the same number as √12).',
        '**Like surds:** same index and same radicand, e.g. 3√2 and 5√2. Only like surds can be added or subtracted.',
        '**Conjugate:** of (a + √b) is (a − √b), and of (√a + √b) is (√a − √b).',
      ],
    },
    {
      t: 'table',
      title: 'Approximate values to remember',
      head: ['√2', '√3', '√5', '√6', '√7', '√10', '∛2', '∛3'],
      rows: [['1.414', '1.732', '2.236', '2.449', '2.646', '3.162', '1.260', '1.442']],
    },
    { t: 'heading', text: 'Laws of surds' },
    {
      t: 'formulas',
      title: 'Core rules (a, b > 0)',
      rows: [
        { name: 'Product rule', formula: 'ⁿ√a × ⁿ√b = ⁿ√(ab)', note: 'Square roots: √a × √b = √(ab)' },
        { name: 'Quotient rule', formula: 'ⁿ√a ÷ ⁿ√b = ⁿ√(a/b)', note: 'Square roots: √a/√b = √(a/b)' },
        { name: 'Power of a surd', formula: '(ⁿ√a)ᵐ = ⁿ√(aᵐ) = a^(m/n)' },
        { name: 'Surd of a surd (nested roots)', formula: 'ᵐ√(ⁿ√a) = ᵐⁿ√a', note: 'e.g. √(∛a) = ⁶√a' },
        { name: 'Cancellation', formula: '(ⁿ√a)ⁿ = a and ⁿ√(aⁿ) = a', note: 'e.g. (√5)² = 5' },
      ],
    },
    {
      t: 'bullets',
      title: 'Surds of different orders',
      items: [
        'The product and quotient rules need the **same order**. To multiply √a and ∛b, rewrite both with order lcm(2, 3) = 6: √a = ⁶√(a³) and ∛b = ⁶√(b²), so the product is ⁶√(a³b²).',
        'The same idea compares surds: convert to a common order, then compare the radicands (the larger radicand is the larger surd).',
      ],
    },
    { t: 'heading', text: 'Addition and subtraction (like surds only)' },
    {
      t: 'formulas',
      title: 'Like surds',
      rows: [
        {
          name: 'Same radicand and same index',
          formula: 'c√a ± d√a = (c ± d)√a',
          note: 'Example: 3√2 + 5√2 = 8√2, but √2 + √3 cannot be written as a single surd.',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'trap',
      title: 'Roots do not split over addition',
      text: '√(a + b) ≠ √a + √b. For example √(9 + 16) = 5, not 3 + 4 = 7. Also (√a)² = a, but √(a²) = |a| (take the positive value).',
    },
    { t: 'heading', text: 'Simplifying: pure and mixed surds' },
    {
      t: 'formulas',
      title: 'Moving a factor in or out of the root',
      rows: [
        { name: 'Mixed to pure', formula: 'a√b = √(a²b)', note: 'e.g. 3√2 = √18' },
        { name: 'Pure to mixed', formula: '√(a²b) = a√b', note: 'e.g. √72 = √(36 × 2) = 6√2' },
        { name: 'Cube-root version', formula: 'a ∛b = ∛(a³b)', note: 'e.g. ∛54 = ∛(27 × 2) = 3∛2' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Always reduce to simplest surds first',
      text: 'Pull the largest perfect square (4, 9, 16, 25, 36, 49 …) out of every square root before adding or subtracting. Terms that look unlike, such as √50 and √8, turn into 5√2 and 2√2 and then combine.',
    },
    { t: 'heading', text: 'Expansion identities' },
    {
      t: 'formulas',
      title: 'Identities with square roots',
      rows: [
        { name: 'Square of a sum', formula: '(√a + √b)² = a + 2√(ab) + b' },
        { name: 'Square of a difference', formula: '(√a − √b)² = a − 2√(ab) + b' },
        { name: 'Conjugate product (difference of two squares)', formula: '(√a + √b)(√a − √b) = a − b' },
        { name: 'Conjugate with a rational part', formula: '(c + √a)(c − √a) = c² − a' },
        { name: 'Sum of the two squares', formula: '(√a + √b)² + (√a − √b)² = 2(a + b)', note: 'Follows from the first two rows.' },
      ],
    },
    { t: 'heading', text: 'Rationalisation of denominators' },
    {
      t: 'formulas',
      title: 'Monomial denominator',
      rows: [
        { name: 'Square root', formula: '1/√a = (1 × √a)/(√a × √a) = √a/a' },
        { name: 'General root (m < n)', formula: '1/ⁿ√(aᵐ) = ⁿ√(aⁿ⁻ᵐ)/a', note: 'e.g. 1/∛(a) = ∛(a²)/a' },
      ],
    },
    {
      t: 'formulas',
      title: 'Binomial denominator (multiply top and bottom by the conjugate)',
      rows: [
        { name: 'Sum of two roots', formula: '1/(√a + √b) = (√a − √b)/(a − b)' },
        { name: 'Difference of two roots', formula: '1/(√a − √b) = (√a + √b)/(a − b)' },
        { name: 'Rational plus root', formula: '1/(c + √a) = (c − √a)/(c² − a)' },
        { name: 'Rational minus root', formula: '1/(c − √a) = (c + √a)/(c² − a)' },
      ],
    },
    { t: 'heading', text: 'Square root of a surd and infinite roots' },
    {
      t: 'formulas',
      title: 'Denesting and infinite surds',
      rows: [
        {
          name: 'Square root of a ± 2√b',
          formula: '√(a ± 2√b) = √x ± √y',
          note: 'Choose x and y with x + y = a and xy = b (for the minus sign put the larger one first).',
        },
        { name: 'Infinite surd, plus', formula: '√(n(n + 1) + √(n(n + 1) + √(n(n + 1) + …))) = n + 1', note: 'e.g. √(12 + √(12 + …)) = 4 because 12 = 3 × 4' },
        { name: 'Infinite surd, minus', formula: '√(n(n + 1) − √(n(n + 1) − …)) = n', note: 'e.g. √(20 − √(20 − …)) = 4 because 20 = 4 × 5' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Denesting in two steps',
      text: 'To find √(7 + 4√3): write 4√3 as 2√12, so a = 7 and b = 12. Look for two numbers with sum 7 and product 12: they are 4 and 3. The answer is √4 + √3 = 2 + √3.',
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'x and 1/x pairs',
      text: 'For x = a + √b with a² − b = 1 (such as 2 + √3 or 3 + 2√2), the reciprocal is simply the conjugate, 1/x = a − √b, so x + 1/x = 2a. This turns many "find x² + 1/x²" questions into one line.',
    },
    {
      t: 'callout',
      kind: 'trap',
      title: 'Rationalise correctly',
      text: 'Multiply the numerator and the denominator by the same conjugate, and flip only the sign between the terms. Multiplying (√a + √b) by itself instead of by (√a − √b) leaves a surd in the denominator (a + b + 2√(ab)) rather than the clean number a − b.',
    },
    {
      t: 'examples',
      title: 'Worked examples',
      items: [
        {
          q: 'Simplify √288.',
          steps: '288 = 144 × 2 → √144 × √2',
          a: '12√2',
        },
        {
          q: 'Simplify 3√2 + 5√2 − √50 + √8.',
          steps: '√50 = 5√2 and √8 = 2√2 → (3 + 5 − 5 + 2)√2',
          a: '5√2',
        },
        {
          q: 'Rationalise 1/(√5 − √3).',
          steps: 'Multiply by the conjugate (√5 + √3) → denominator 5 − 3 = 2',
          a: '(√5 + √3)/2',
        },
        {
          q: 'Simplify 7/(3 + √2).',
          steps: 'Multiply by (3 − √2) → denominator 9 − 2 = 7 → 7(3 − √2)/7',
          a: '3 − √2',
        },
        {
          q: 'Find the value of √(7 + 4√3).',
          steps: '4√3 = 2√12, so find x + y = 7 and xy = 12 → x = 4, y = 3 → √4 + √3',
          a: '2 + √3',
        },
        {
          q: 'Find the value of √(8 − 2√15).',
          steps: 'x + y = 8 and xy = 15 → 5 and 3 → √5 − √3 (larger first, so the result is positive)',
          a: '√5 − √3',
        },
        {
          q: 'If x = 3 + 2√2, find x + 1/x.',
          steps: '1/x = 1/(3 + 2√2) = (3 − 2√2)/(9 − 8) = 3 − 2√2 → add',
          a: '6',
        },
        {
          q: 'Find the value of (√3 + √2)².',
          steps: 'a + 2√(ab) + b with a = 3, b = 2 → 3 + 2√6 + 2',
          a: '5 + 2√6',
        },
        {
          q: 'Which is larger, 2√3 or 3√2?',
          steps: 'Move the factor inside: 2√3 = √12 and 3√2 = √18 → 18 > 12',
          a: '3√2 is larger',
        },
        {
          q: 'Given √3 = 1.732 and √2 = 1.414, find 1/(√3 − √2) to three decimal places.',
          steps: 'Rationalise: 1/(√3 − √2) = (√3 + √2)/(3 − 2) = √3 + √2 → 1.732 + 1.414',
          a: '3.146',
        },
        {
          q: 'Simplify ∛54.',
          steps: '54 = 27 × 2 → ∛27 × ∛2',
          a: '3∛2',
        },
        {
          q: 'Evaluate √(12 + √(12 + √(12 + …))).',
          steps: 'Let the value be x → x² = 12 + x → x² − x − 12 = 0 → (x − 4)(x + 3) = 0 → x is positive',
          a: '4',
        },
        {
          q: 'Find the value of 1/(√2 + 1) and use √2 = 1.414.',
          steps: 'Multiply by (√2 − 1): (√2 − 1)/(2 − 1)',
          a: '√2 − 1 = 0.414',
        },
      ],
    },
  ],
  practice: [
    { label: 'Surds game', to: '/maths/surds' },
    { label: 'Square and cube roots', to: '/maths/square-cube-roots' },
    { label: 'Squares and cubes', to: '/speed-math/squares-cubes' },
    { label: 'Quant Question Bank (filter by topic)', to: '/quant/bank' },
  ],
}

export default doc
