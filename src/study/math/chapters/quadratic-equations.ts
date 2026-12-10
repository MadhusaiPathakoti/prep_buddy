import type { StudyDoc } from '../../types'

const doc: StudyDoc = {
  id: 'quadratic-equations',
  title: 'Quadratic Equations',
  summary:
    'Roots, discriminant and the nature of roots, how the signs of the terms tell you the signs of the roots, sum and product of roots, symmetric expressions, and quick tips for the "x and y" comparison questions.',
  blocks: [
    { t: 'heading', text: 'Standard form and the roots' },
    {
      t: 'text',
      text: 'A quadratic equation is **ax² + bx + c = 0** with a ≠ 0. It has two roots (they may be equal). Before anything else, move every term to one side so that the equation is in this form, and if a is negative multiply the whole equation by −1 so that **a > 0**. Everything below assumes a > 0.',
    },
    {
      t: 'formulas',
      title: 'Core formulas (roots α and β)',
      rows: [
        { name: 'Quadratic formula', formula: 'x = [−b ± √(b² − 4ac)] / 2a' },
        { name: 'Discriminant', formula: 'D = b² − 4ac' },
        { name: 'Sum of roots', formula: 'α + β = −b/a' },
        { name: 'Product of roots', formula: 'αβ = c/a' },
        { name: 'Difference of roots', formula: '|α − β| = √D / a', note: 'for a > 0' },
        { name: 'Equation from its roots', formula: 'x² − (α + β)x + αβ = 0', note: 'roots 3 and −5: x² + 2x − 15 = 0' },
        { name: 'Factorised form', formula: 'a(x − α)(x − β) = 0' },
      ],
    },
    { t: 'heading', text: 'Nature of the roots (from the discriminant)' },
    {
      t: 'table',
      title: 'What D tells you (a, b, c rational)',
      head: ['Condition', 'Nature of roots', 'Example'],
      rows: [
        ['D > 0 and D is a perfect square', 'Real, distinct and rational', 'x² − 5x + 6 = 0: D = 1, roots 2, 3'],
        ['D > 0 and D is not a perfect square', 'Real, distinct and irrational (a pair p ± √q)', 'x² − 2x − 1 = 0: D = 8, roots 1 ± √2'],
        ['D = 0', 'Real and equal, x = −b/2a (a repeated root)', 'x² − 6x + 9 = 0: root 3 twice'],
        ['D < 0', 'No real roots (a complex pair)', '2x² + x + 3 = 0: D = −23'],
      ],
      note: 'In an "x and y" question, an equation with no real roots makes the relation impossible to establish.',
    },
    { t: 'heading', text: 'Nature of the roots by the signs between the terms' },
    {
      t: 'text',
      text: 'You can tell the **signs** of the roots without solving. Write the equation with a > 0, then look at the signs of the terms in the order x², x, constant. The product of the roots is c/a (the sign of the constant) and the sum is −b/a (the OPPOSITE of the sign of the x term).',
    },
    {
      t: 'table',
      title: 'Sign pattern (x², x, constant) to the roots',
      head: ['Signs', 'Product c/a', 'Sum −b/a', 'The roots', 'Example'],
      rows: [
        ['+ + +', 'positive', 'negative', 'Both negative', 'x² + 5x + 6 = 0 → −2, −3'],
        ['+ − +', 'positive', 'positive', 'Both positive', 'x² − 5x + 6 = 0 → 2, 3'],
        ['+ + −', 'negative', 'negative', 'One positive, one negative; the NEGATIVE root is larger in size', 'x² + x − 6 = 0 → 2, −3'],
        ['+ − −', 'negative', 'positive', 'One positive, one negative; the POSITIVE root is larger in size', 'x² − x − 6 = 0 → 3, −2'],
        ['+ 0 −', 'negative', 'zero', 'Equal in size, opposite in sign (±√(−c/a))', 'x² − 9 = 0 → 3, −3'],
        ['+ 0 +', 'positive', 'zero', 'No real roots', 'x² + 9 = 0'],
        ['+ ± 0', 'zero', '−b/a', 'One root is 0, the other is −b/a', 'x² − 5x = 0 → 0, 5'],
      ],
    },
    {
      t: 'bullets',
      title: 'The same thing as a rule of thumb',
      items: [
        '**Constant has the same sign as x² (c > 0):** both roots have the same sign, and that sign is the **opposite of the sign of the x term** (x term +, roots −; x term −, roots +).',
        '**Constant has the opposite sign (c < 0):** the roots are of opposite signs, and the root that is larger in size has the **opposite sign to the x term**.',
        '**Counting sign changes** in the row of signs (+ + +: none, + − +: two, + + −: one, + − −: one) gives the number of positive roots (when the roots are real): none, two, one and one. Replace x by −x to count the negative roots the same way.',
        'Signs alone often decide an "x and y" question: if both roots of x are positive and both roots of y are negative, then x > y without finding a single root.',
      ],
    },
    { t: 'heading', text: 'Sum and product of the roots' },
    {
      t: 'bullets',
      title: 'Using sum and product',
      items: [
        '**To find the roots fast:** look for two numbers whose sum is −b/a and product is c/a. For x² − 7x + 12 = 0 the numbers are 3 and 4 (sum 7, product 12), so the roots are 3 and 4 (sign of the roots = sign of the sum).',
        '**To check an answer:** the roots you found must add up to −b/a and multiply to c/a. It takes five seconds and catches sign slips.',
        '**To build an equation:** x² − (sum)x + (product) = 0.',
      ],
    },
    {
      t: 'formulas',
      title: 'Expressions you can find without solving (S = α + β, P = αβ)',
      rows: [
        { name: 'α² + β²', formula: 'S² − 2P', note: 'roots of x² − 5x + 6 = 0: 25 − 12 = 13' },
        { name: '(α − β)²', formula: 'S² − 4P = D/a²' },
        { name: 'α³ + β³', formula: 'S³ − 3PS' },
        { name: 'α³ − β³', formula: '(α − β)(S² − P)' },
        { name: '1/α + 1/β', formula: 'S/P = −b/c' },
        { name: 'α/β + β/α', formula: '(S² − 2P)/P' },
        { name: 'α⁴ + β⁴', formula: '(S² − 2P)² − 2P²' },
      ],
    },
    {
      t: 'table',
      title: 'Special conditions on the coefficients (a, b, c)',
      head: ['Condition', 'What it means'],
      rows: [
        ['a + b + c = 0', 'x = 1 is a root; the other root is c/a'],
        ['a − b + c = 0', 'x = −1 is a root; the other root is −c/a'],
        ['b = 0', 'The roots are equal in size and opposite in sign'],
        ['c = 0', 'One root is zero, the other is −b/a'],
        ['a = c', 'The roots are reciprocals of each other (product 1)'],
        ['One root is k times the other', 'k·b² = (k + 1)²·ac'],
        ['One root is the square of the other', 'b³ + a²c + ac² = 3abc'],
        ['Both roots are equal (D = 0)', 'b² = 4ac'],
      ],
    },
    { t: 'heading', text: 'Quick tips to solve in the exam' },
    {
      t: 'bullets',
      title: 'Method for factorising',
      items: [
        '**Step 1:** get it to ax² + bx + c = 0 with a > 0 (move terms, multiply by −1 if needed, clear fractions).',
        '**Step 2:** read the signs (table above) so you know whether you are looking for two positive roots, two negative roots or one of each.',
        '**Step 3 (a = 1):** find two numbers with product c and sum −b. The roots are those numbers with their signs set by Step 2.',
        '**Step 3 (a > 1):** split the middle term: find two numbers with product ac and sum b. 6x² − 5x − 6: ac = −36, numbers −9 and 4 → 6x² − 9x + 4x − 6 = 3x(2x − 3) + 2(2x − 3) = (3x + 2)(2x − 3), roots −2/3 and 3/2.',
        '**Step 4:** check with the sum and product of roots.',
      ],
    },
    {
      t: 'bullets',
      title: 'Faster routes',
      items: [
        'Try a + b + c = 0 and a − b + c = 0 first: 5x² − 8x + 3 = 0 has 5 − 8 + 3 = 0, so the roots are 1 and 3/5.',
        'Perfect squares: x² − 6x + 9 = (x − 3)² gives the repeated root 3 (D = 0). x² = 49 gives ±7.',
        'Rearranged forms (x² = 13x − 36, x² + 5x = 14): move everything to one side first; the sign table works only after that.',
        'Fractions or an equation like 5/x + x = 6: multiply through by the denominator, solve, and reject any root that makes a denominator zero.',
        'Surd equations such as 12x² − 36√3x − 360 = 0: divide by the leading coefficient to get x² − 3√3x − 30 = 0. The roots are multiples of √3, say p√3 and q√3, so p + q = 3 and 3pq = −30, which gives p = 5 and q = −2. The roots are 5√3 and −2√3.',
      ],
    },
    {
      t: 'table',
      title: 'Deciding the relation between x and y',
      head: ['What you find', 'Relation'],
      rows: [
        ['Every root of x is larger than every root of y', 'x > y'],
        ['Every root of x is smaller than every root of y', 'x < y'],
        ['Smallest root of x equals the largest root of y (they touch), the rest of x is above', 'x ≥ y'],
        ['Largest root of x equals the smallest root of y, the rest of x is below', 'x ≤ y'],
        ['The ranges overlap, or one equation has no real roots', 'No relation can be established'],
      ],
      note: 'Compare the smallest and largest root of each variable, never just one root against one root. When both variables are always equal (single repeated roots that are the same), the answer is x = y, which is also the "no relation" option.',
    },
    {
      t: 'callout',
      kind: 'trap',
      title: 'Common slips',
      text: 'The factor (x − 3) gives the root +3 and (x + 4) gives −4: the sign flips. In 2x² − 7x + 3 the product is 3/2, not 3. Do not forget to divide the constant by a when you use sum and product. A negative D means there are no real roots at all: do not try to take its square root.',
    },
    {
      t: 'examples',
      title: 'Worked examples',
      items: [
        {
          q: 'Without solving, what are the signs of the roots of x² + 2x − 15 = 0?',
          steps: 'Signs + + −, so the product is −15 (opposite signs). The sum is −2 (negative), so the larger root in size is the negative one. Numbers with product 15 and difference 2: 5 and 3.',
          a: '−5 and 3',
        },
        {
          q: 'Find the roots of 2x² + 7x + 3 = 0.',
          steps: 'Signs + + +: both roots negative. ac = 6 and b = 7, so the split numbers are 1 and 6 → 2x² + x + 6x + 3 = x(2x + 1) + 3(2x + 1) = (2x + 1)(x + 3). Check: sum = −7/2 ✓, product = 3/2 ✓.',
          a: '−1/2 and −3',
        },
        {
          q: 'Form the equation whose roots are 3 and −5.',
          steps: 'Sum = −2 and product = −15 → x² − (−2)x + (−15).',
          a: 'x² + 2x − 15 = 0',
        },
        {
          q: 'α and β are the roots of x² − 5x + 6 = 0. Find α² + β².',
          steps: 'S = 5, P = 6 → S² − 2P = 25 − 12.',
          a: '13',
        },
        {
          q: 'What is the nature of the roots of 3x² − 2x + 5 = 0?',
          steps: 'D = (−2)² − 4 × 3 × 5 = 4 − 60 = −56 < 0.',
          a: 'No real roots',
        },
        {
          q: 'I. x² − 9x + 20 = 0 and II. y² − 5y + 6 = 0. Find the relation between x and y.',
          steps: 'Both have the signs + − +, so all four roots are positive. x = 4, 5 and y = 2, 3. Smallest x = 4 is above the largest y = 3.',
          a: 'x > y',
        },
        {
          q: 'I. x² + 7x + 12 = 0 and II. y² − 3y + 2 = 0. Find the relation between x and y.',
          steps: 'I has the signs + + + so both roots are negative; II has + − + so both are positive. No solving needed: every root of x is below every root of y. (x = −3, −4 and y = 1, 2.)',
          a: 'x < y',
        },
      ],
    },
  ],
  practice: [
    { label: 'Quadratic Equations game', to: '/maths/quadratic-equations' },
    { label: 'Quadratic Question Bank', to: '/maths/quadratic-bank' },
    { label: 'Quant Question Bank (filter by topic)', to: '/quant/bank' },
  ],
}

export default doc
