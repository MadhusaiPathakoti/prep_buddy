import type { StudyDoc } from '../../types'

const doc: StudyDoc = {
  id: 'exponents',
  title: 'Exponents (Indices)',
  summary:
    'The laws for multiplying, dividing and raising powers, plus zero, negative and fractional exponents. Most simplification and "find x" questions reduce to making the bases equal and comparing exponents.',
  blocks: [
    { t: 'heading', text: 'Laws of exponents' },
    {
      t: 'formulas',
      title: 'Fundamental laws (same base, a ≠ 0)',
      rows: [
        { name: 'Product of powers', formula: 'aᵐ × aⁿ = aᵐ⁺ⁿ', note: 'Same base: add the exponents.' },
        { name: 'Quotient of powers', formula: 'aᵐ ÷ aⁿ = aᵐ⁻ⁿ', note: 'a ≠ 0. Same base: subtract the exponents.' },
        { name: 'Power of a power', formula: '(aᵐ)ⁿ = aᵐⁿ', note: 'Multiply the exponents.' },
        { name: 'Power of a product', formula: '(ab)ⁿ = aⁿ × bⁿ' },
        { name: 'Power of a quotient', formula: '(a/b)ⁿ = aⁿ/bⁿ', note: 'b ≠ 0' },
      ],
    },
    { t: 'heading', text: 'Special and inverse exponents' },
    {
      t: 'formulas',
      title: 'Zero, negative and unit exponents',
      rows: [
        { name: 'Zero exponent', formula: 'a⁰ = 1', note: 'a ≠ 0. The value of 0⁰ is indeterminate.' },
        { name: 'Negative exponent', formula: 'a⁻ⁿ = 1/aⁿ and 1/a⁻ⁿ = aⁿ', note: 'a ≠ 0. A negative exponent flips the base to the other side of the fraction bar.' },
        { name: 'Negative exponent of a fraction', formula: '(a/b)⁻ⁿ = (b/a)ⁿ = bⁿ/aⁿ', note: 'a, b ≠ 0. Invert the fraction, then use the positive power.' },
        { name: 'Unit and one', formula: 'a¹ = a, 1ⁿ = 1', note: 'Any power of 1 is 1.' },
        { name: 'Powers of −1', formula: '(−1)ⁿ = 1 if n is even, −1 if n is odd' },
      ],
    },
    { t: 'heading', text: 'Fractional (rational) exponents' },
    {
      t: 'formulas',
      title: 'Exponents and roots',
      rows: [
        { name: 'Root as an exponent', formula: 'a^(1/n) = ⁿ√a', note: '√a = a^(1/2), ∛a = a^(1/3)' },
        { name: 'General fractional exponent', formula: 'a^(m/n) = ⁿ√(aᵐ) = (ⁿ√a)ᵐ', note: 'Take the root first: the numbers stay small.' },
      ],
    },
    { t: 'heading', text: 'Equations with exponents' },
    {
      t: 'formulas',
      title: 'Comparing and factoring powers',
      rows: [
        { name: 'Equal bases', formula: 'aˣ = aʸ ⟹ x = y', note: 'a > 0 and a ≠ 1. Make the bases equal first.' },
        { name: 'Equal exponents', formula: 'aˣ = bˣ ⟹ a = b', note: 'a, b > 0 and x ≠ 0.' },
        { name: 'Take out the common power', formula: 'aⁿ⁺ᵏ ± aⁿ = aⁿ(aᵏ ± 1)', note: 'e.g. 2ⁿ⁺³ − 2ⁿ = 2ⁿ × 7' },
      ],
    },
    {
      t: 'table',
      title: 'Powers worth memorising',
      head: ['Base', 'Powers'],
      rows: [
        ['2', '2, 4, 8, 16, 32, 64, 128, 256, 512, 1024 (2¹ to 2¹⁰)'],
        ['3', '3, 9, 27, 81, 243, 729 (3¹ to 3⁶)'],
        ['5', '5, 25, 125, 625, 3125 (5¹ to 5⁵)'],
        ['7', '7, 49, 343, 2401 (7¹ to 7⁴)'],
      ],
      note: 'Recognising 64 = 2⁶ = 4³ = 8² and 81 = 3⁴ = 9² makes it easy to give two expressions the same base.',
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Make the bases equal',
      text: 'Write every number as a power of a prime (4 = 2², 8 = 2³, 9 = 3², 27 = 3³, 0.04 = 1/25 = 5⁻²). Then the product and quotient laws turn the whole question into addition and subtraction of exponents.',
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Factor out the smallest power',
      text: 'In sums such as 2ⁿ⁺⁴ − 2ⁿ or 3ⁿ⁺¹ + 3ⁿ, pull out the lowest power first: 2ⁿ(16 − 1) and 3ⁿ(3 + 1). The common 2ⁿ or 3ⁿ then cancels with the rest of the fraction.',
    },
    {
      t: 'callout',
      kind: 'trap',
      title: 'Sign and bracket traps',
      text: '−2² = −4 but (−2)² = +4. Also (a + b)ⁿ is not aⁿ + bⁿ, and aᵐ + aⁿ cannot be combined into one power. The laws only join products and quotients.',
    },
    {
      t: 'callout',
      kind: 'trap',
      title: 'Tower of powers',
      text: 'a^(mⁿ) means a^(m^n) and is not (aᵐ)ⁿ: 2^(2³) = 2⁸ = 256 whereas (2²)³ = 64. Work a tower from the top downwards.',
    },
    {
      t: 'callout',
      kind: 'note',
      title: 'Zero and negative bases',
      text: 'a⁰ = 1 holds for every nonzero a, including negative a. A negative base with a fractional exponent, such as (−4)^(1/2), is not a real number, so such questions will not appear.',
    },
    {
      t: 'examples',
      title: 'Worked examples',
      items: [
        {
          q: 'Simplify (2³ × 2⁵) ÷ 2⁴.',
          steps: 'Product law: 2³ × 2⁵ = 2⁸ → quotient law: 2⁸ ÷ 2⁴ = 2⁴',
          a: '16',
        },
        {
          q: 'Find the value of 25^(3/2).',
          steps: '25^(1/2) = 5 (root first) → 5³',
          a: '125',
        },
        {
          q: 'Find the value of (16/81)^(−3/4).',
          steps: 'Negative exponent: invert → (81/16)^(3/4) → fourth root of 81/16 is 3/2 → (3/2)³ = 27/8',
          a: '27/8',
        },
        {
          q: 'Find the value of (0.04)^(−3/2).',
          steps: '0.04 = 1/25 → (1/25)^(−3/2) = 25^(3/2) → 5³',
          a: '125',
        },
        {
          q: 'Find the value of 32^(−2/5).',
          steps: '32^(1/5) = 2 → 2⁻² = 1/4',
          a: '1/4',
        },
        {
          q: 'If 3^(x − 1) = 81, find x.',
          steps: '81 = 3⁴ → equal bases, so x − 1 = 4',
          a: 'x = 5',
        },
        {
          q: 'If 4ˣ × 2^(x + 1) = 128, find x.',
          steps: '4ˣ = 2²ˣ → 2²ˣ × 2ˣ⁺¹ = 2³ˣ⁺¹ → 128 = 2⁷ → 3x + 1 = 7',
          a: 'x = 2',
        },
        {
          q: 'Simplify (2ⁿ⁺⁴ − 2 × 2ⁿ) ÷ (2 × 2ⁿ⁺³).',
          steps: 'Numerator = 2ⁿ(16 − 2) = 14 × 2ⁿ → denominator = 2ⁿ⁺⁴ = 16 × 2ⁿ → 14/16',
          a: '7/8',
        },
        {
          q: 'Simplify (xᵃ⁻ᵇ)ᵃ⁺ᵇ × (xᵇ⁻ᶜ)ᵇ⁺ᶜ × (xᶜ⁻ᵃ)ᶜ⁺ᵃ.',
          steps: 'Multiply exponents: x^(a² − b²) × x^(b² − c²) × x^(c² − a²) → add them: the sum is 0 → x⁰',
          a: '1',
        },
        {
          q: 'Which is larger, √2 or ∛3?',
          steps: 'Write with the common exponent 1/6: 2^(1/2) = 2^(3/6) = ⁶√8 and 3^(1/3) = 3^(2/6) = ⁶√9 → 9 > 8',
          a: '∛3 is larger (about 1.442 against 1.414)',
        },
        {
          q: 'Which is larger, ⁴√5 or ∛3?',
          steps: 'Common index 12: 5^(1/4) = ¹²√(5³) = ¹²√125 and 3^(1/3) = ¹²√(3⁴) = ¹²√81 → 125 > 81',
          a: '⁴√5 is larger (about 1.495 against 1.442)',
        },
      ],
    },
  ],
  practice: [
    { label: 'Powers drill', to: '/speed-math/powers' },
    { label: 'Squares and cubes', to: '/speed-math/squares-cubes' },
    { label: 'Quant Question Bank (filter by topic)', to: '/quant/bank' },
  ],
}

export default doc
