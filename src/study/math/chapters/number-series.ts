import type { StudyDoc } from '../../types'

const doc: StudyDoc = {
  id: 'number-series',
  title: 'Number Series',
  summary:
    'A four-step method for cracking missing-term and wrong-term series: growth rate, differences, near-squares and cubes, then recursive or digit logic. Includes the standard pattern families and a table of visual cues.',
  blocks: [
    { t: 'heading', text: 'The 4-step diagnostic method' },
    {
      t: 'bullets',
      title: 'Work through these in order',
      items: [
        '**1. Check the growth rate.** Slow, gradual growth means addition or subtraction (a difference series). Sharp, explosive growth means multiplication, powers (n², n³) or factorials. Bouncing up and down means alternating arithmetic (+a, −b) or an interleaved series (two independent sequences woven together). Starting slow and then escalating rapidly means mixed operations: (×k) ± c or (×0.5, ×1, ×1.5 …).',
        '**2. Compute the Level-1 differences (D1).** If they are not obvious, compute Level-2 (D2) and Level-3 (D3). If D2 is constant, the terms follow a quadratic pattern (an² + bn + c).',
        '**3. Check special number proximities.** Compare the terms with squares (n² ± k), cubes (n³ ± k) and primes.',
        '**4. Inspect structure and digit logic.** Look for the sum of the preceding terms (Fibonacci style) or internal digit operations (sum or product of digits).',
      ],
    },
    {
      t: 'table',
      title: 'Growth rate to likely pattern',
      head: ['What you see', 'Likely pattern'],
      rows: [
        ['Slow, steady growth', 'Addition or subtraction: look at D1, D2, D3'],
        ['Sharp or explosive growth', 'Multiplication, powers (n², n³) or factorials'],
        ['Bouncing up and down', 'Alternating arithmetic (+a, −b) or an interleaved (twin) series'],
        ['Starts slow, then escalates rapidly', 'Mixed operations: (×k) ± c, or the multipliers ×0.5, ×1, ×1.5 …'],
      ],
    },

    { t: 'heading', text: 'Difference and polynomial patterns' },
    {
      t: 'formulas',
      title: 'Progressions',
      rows: [
        { name: 'Arithmetic progression (AP)', formula: 'Tₙ = a + (n − 1)d', note: 'a = first term, d = common difference.' },
        { name: 'Geometric progression (GP)', formula: 'Tₙ = a × rⁿ⁻¹', note: 'r = common ratio.' },
      ],
    },
    {
      t: 'table',
      title: 'Single, double and triple differences',
      head: ['Which difference is constant', 'Type of rule'],
      rows: [
        ['Level 1 (D1)', 'Linear: an + b'],
        ['Level 2 (D2)', 'Quadratic: an² + bn + c'],
        ['Level 3 (D3)', 'Cubic: an³ + bn² + cn + d'],
      ],
    },

    { t: 'heading', text: 'Near-square and near-cube patterns' },
    {
      t: 'table',
      title: 'Forms to test against (n = 1, 2, 3 …)',
      head: ['Form', 'Series', 'Also written'],
      rows: [
        ['n² − n', '0, 2, 6, 12, 20, 30, 42 …', 'n(n − 1)'],
        ['n² + n', '2, 6, 12, 20, 30, 42, 56 …', 'n(n + 1)'],
        ['n³ − n', '0, 6, 24, 60, 120, 210, 336 …', '(n − 1) n (n + 1)'],
        ['n³ + n', '2, 10, 30, 68, 130, 222, 350 …', 'n(n² + 1)'],
        ['n³ − n²', '0, 4, 18, 48, 100, 180, 294 …', 'n²(n − 1)'],
        ['n³ + n²', '2, 12, 36, 80, 150, 252, 392 …', 'n²(n + 1)'],
      ],
      note: 'Also test n² ± 1 and n³ ± 1 directly against the squares and cubes you know.',
    },
    {
      t: 'table',
      title: 'Squares and cubes to have ready',
      head: ['n', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15'],
      rows: [
        ['n²', '1', '4', '9', '16', '25', '36', '49', '64', '81', '100', '121', '144', '169', '196', '225'],
        ['n³', '1', '8', '27', '64', '125', '216', '343', '512', '729', '1000', '1331', '1728', '2197', '2744', '3375'],
      ],
    },

    { t: 'heading', text: 'Mixed multiplication and addition patterns' },
    {
      t: 'formulas',
      title: 'Common in banking, SSC and CAT papers',
      rows: [
        {
          name: 'Constant multiplier, changing addend',
          formula: 'Tₙ = (Tₙ₋₁ × k) ± cₙ',
          note: 'e.g. ×2 + 1, ×2 + 2, ×2 + 3 …  4, 9, 20, 43, 90',
        },
        {
          name: 'Progressive multiplier, constant addend',
          formula: 'Tₙ = (Tₙ₋₁ × n) ± c',
          note: 'e.g. ×1 + 2, ×2 + 2, ×3 + 2 …  2, 4, 10, 32, 130',
        },
        {
          name: 'Simultaneous scaling',
          formula: 'Tₙ = (Tₙ₋₁ × n) ± n   or   Tₙ = (Tₙ₋₁ × n) ± n²',
          note: 'e.g. ×2 + 2, ×3 + 3, ×4 + 4 …  1, 4, 15, 64, 325',
        },
        {
          name: 'Fractional or decimal multipliers',
          formula: '×0.5, ×1, ×1.5, ×2, ×2.5 …',
          note: 'Trigger: the first step halves or repeats the term, e.g. 16, 8, 8, 12, 24, 60.',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Estimate the multiplier',
      text: 'When the terms jump suddenly, divide each term by the one before (Tₙ ÷ Tₙ₋₁). If the ratio is close to a whole number k, the rule is (×k) plus or minus a small adjustment. The leftover from Tₙ − k × Tₙ₋₁ is the addend: look at how it changes.',
    },

    { t: 'heading', text: 'Recursive and accumulation patterns' },
    {
      t: 'formulas',
      title: 'Each term built from earlier terms',
      rows: [
        { name: 'Standard Fibonacci', formula: 'Tₙ = Tₙ₋₁ + Tₙ₋₂', note: '1, 1, 2, 3, 5, 8, 13 …' },
        { name: 'Scaled Fibonacci (constant added)', formula: 'Tₙ = Tₙ₋₁ + Tₙ₋₂ + k', note: 'k = 2: 2, 3, 7, 12, 21 …' },
        { name: 'Weighted Fibonacci', formula: 'Tₙ = (Tₙ₋₁ × a) + (Tₙ₋₂ × b)', note: 'a = 2, b = 1: 1, 2, 5, 12, 29 …, or 3, 8, 19, 46, 111, 268 (19 = 2 × 8 + 3)' },
        { name: 'Tribonacci', formula: 'Tₙ = Tₙ₋₁ + Tₙ₋₂ + Tₙ₋₃', note: '1, 1, 2, 4, 7, 13, 24 …' },
      ],
    },
    {
      t: 'bullets',
      title: 'Other families worth recognising',
      items: [
        '**Prime-number difference:** the differences are consecutive primes, 2, 3, 5, 7, 11, 13 … (2, 4, 7, 12, 19, 30, 43).',
        '**Digit operations:** the next term adds or multiplies the digits of the previous term, e.g. add the digit sum: 1, 2, 4, 8, 16, 23, 28, 38, 49. Or add the product of the digits: 12, 14, 18, 26, 38, 62.',
        '**Alternating operations:** two different rules applied in turn, such as +3, ×2, +3, ×2.',
        '**Interleaved (twin) series:** odd-position terms form one pattern and even-position terms form another.',
      ],
    },

    { t: 'heading', text: 'Crucial shortcut identification rules' },
    {
      t: 'table',
      title: 'Visual cue, likely pattern, first step',
      head: ['Visual cue in the series', 'Likely underlying pattern', 'First step to test'],
      rows: [
        ['7 or more terms, or it fluctuates up and down', 'Interleaved (twin) series', 'Split into odd-position terms (T₁, T₃, T₅ …) and even-position terms (T₂, T₄, T₆ …)'],
        ['A term repeats early on (e.g. 8, 4, 4, 6, 12)', 'Point-five (×0.5) factor', 'Multiply by 0.5, 1, 1.5, 2 …'],
        ['Terms such as 24, 60, 120, 210, 336', 'n³ − n', 'Factor each term into three consecutive integers: (n − 1) × n × (n + 1)'],
        ['Large, sudden jumps (e.g. 4, 9, 20, 43, 90)', 'Multiplication with an offset', 'Divide Tₙ by Tₙ₋₁ to estimate the multiplier'],
        ['Differences form primes (2, 3, 5, 7, 11 …)', 'Prime-number difference', 'Watch for the missing 9: the differences skip it, since 9 is not prime'],
        ['Standard differences fail completely', 'Digit-level operation', 'Test the product or the sum of the digits of the preceding term'],
      ],
    },
    {
      t: 'callout',
      kind: 'trap',
      title: 'Factorials are rarer than they look',
      text: 'Only 24 and 120 in the list 24, 60, 120, 210, 336 are factorials (4! and 5!). The whole list is n³ − n. Check the intermediate terms before you decide the series is a factorial series.',
    },

    { t: 'heading', text: 'How to crack "wrong term in the series"' },
    {
      t: 'bullets',
      title: 'Method',
      items: [
        '**1.** Write out the Level-1 differences between consecutive terms.',
        '**2.** One erroneous term corrupts two adjacent differences: … Tₐ, (Δ₁ corrupted), T_wrong, (Δ₂ corrupted), T_b …',
        '**3.** Find the two adjacent differences that break the trend of the series. The term sitting directly between those two broken differences is almost always the wrong one.',
        '**4.** Work out the value that restores the pattern and check that both differences now fit.',
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'The two bad differences still add up correctly',
      text: 'The two corrupted differences add up to the same total as the two correct ones, because the terms on either side are right. If you see 12 and 12 where the trend wanted 11 and 13 (24 either way), the middle term is off, and the correct value is the one that gives 11 then 13.',
    },
    {
      t: 'callout',
      kind: 'trap',
      title: 'First or last term wrong',
      text: 'If the first or the last term is the wrong one, only one difference is corrupted, so the "two broken differences" signal does not appear. When the series looks fine in the middle but a single end difference is off, suspect the end term.',
    },

    {
      t: 'examples',
      title: 'Worked examples: finding the missing term',
      items: [
        {
          q: '3, 7, 15, 31, 63, ?',
          steps: 'Each term is double the previous plus 1: 3 × 2 + 1 = 7, 7 × 2 + 1 = 15, 15 × 2 + 1 = 31, 31 × 2 + 1 = 63 → 63 × 2 + 1',
          a: '127',
        },
        {
          q: '7, 9, 13, 19, 27, ?',
          steps: 'D1: 2, 4, 6, 8 → D2 is constant at 2, so next D1 = 10 → 27 + 10',
          a: '37',
        },
        {
          q: '5, 6, 9, 14, 21, 30, ?',
          steps: 'D1: 1, 3, 5, 7, 9 → next D1 = 11 (also n² + 5 with n = 0, 1, 2 …) → 30 + 11',
          a: '41',
        },
        {
          q: '2, 12, 36, 80, 150, ?',
          steps: 'Matches n³ + n² = n²(n + 1): 1 × 2, 4 × 3, 9 × 4, 16 × 5, 25 × 6 → next is 36 × 7',
          a: '252',
        },
        {
          q: '120, 99, 80, 63, 48, ?',
          steps: 'Each is a square minus 1 in reverse: 11² − 1, 10² − 1, 9² − 1, 8² − 1, 7² − 1 → next 6² − 1',
          a: '35',
        },
        {
          q: '2, 5, 4, 10, 6, 15, 8, ?',
          steps: 'Odd positions: 2, 4, 6, 8 (+2). Even positions: 5, 10, 15, … (+5) → the 8th term is the next even-position term',
          a: '20',
        },
        {
          q: '16, 8, 8, 12, 24, 60, ?',
          steps: 'The first step halves and the second repeats → multipliers ×0.5, ×1, ×1.5, ×2, ×2.5, then ×3 → 60 × 3',
          a: '180',
        },
        {
          q: '3, 4, 7, 11, 18, 29, ?',
          steps: 'Each term is the sum of the two before it: 3 + 4 = 7, 4 + 7 = 11, 7 + 11 = 18, 11 + 18 = 29 → 18 + 29',
          a: '47',
        },
        {
          q: '2, 4, 7, 12, 19, 30, ?',
          steps: 'D1: 2, 3, 5, 7, 11 are consecutive primes → the next prime is 13 → 30 + 13',
          a: '43',
        },
        {
          q: '2, 4, 10, 32, 130, ?',
          steps: 'Progressive multiplier with constant addend: ×1 + 2, ×2 + 2, ×3 + 2, ×4 + 2 → next ×5 + 2 → 130 × 5 + 2',
          a: '652',
        },
        {
          q: '1, 4, 15, 64, 325, ?',
          steps: 'Simultaneous scaling: ×2 + 2, ×3 + 3, ×4 + 4, ×5 + 5 → next ×6 + 6 → 325 × 6 + 6',
          a: '1956',
        },
        {
          q: '12, 14, 18, 26, 38, ?',
          steps: 'Add the product of the digits of the previous term: 12 + (1 × 2) = 14, 14 + 4 = 18, 18 + 8 = 26, 26 + 12 = 38 → 38 + (3 × 8) = 38 + 24',
          a: '62',
        },
        {
          q: '0, 6, 24, 60, 120, 210, ?',
          steps: 'Three consecutive integers each time, (n − 1) × n × (n + 1): 0 × 1 × 2 = 0, 1 × 2 × 3 = 6, 2 × 3 × 4 = 24, 3 × 4 × 5 = 60, 4 × 5 × 6 = 120, 5 × 6 × 7 = 210 → next 6 × 7 × 8',
          a: '336',
        },
      ],
    },
    {
      t: 'examples',
      title: 'Worked examples: wrong term in the series',
      items: [
        {
          q: 'Find the wrong term: 2, 5, 10, 17, 26, 38, 50.',
          steps: 'D1: 3, 5, 7, 9, 12, 12. The trend of odd numbers 3, 5, 7, 9, 11, 13 breaks at the last two differences, so the term between them, 38, is wrong → the correct value is 26 + 11 = 37 (and 37 + 13 = 50). These are n² + 1.',
          a: '38 should be 37',
        },
        {
          q: 'Find the wrong term: 2, 6, 18, 54, 160, 486.',
          steps: 'Each term should be 3 times the one before: 2, 6, 18, 54, 162, 486. Ratios 3, 3, 3, then 160/54 and 486/160 break the pattern → the term between them is wrong',
          a: '160 should be 162',
        },
        {
          q: 'Find the wrong term: 3, 7, 15, 31, 64, 127.',
          steps: 'Each term should be double the previous plus 1. D1: 4, 8, 16, 33, 63 should be 4, 8, 16, 32, 64 → the broken differences surround 64',
          a: '64 should be 63',
        },
      ],
    },
  ],
  practice: [
    { label: 'Number series warm-up', to: '/maths/series-warmup' },
    { label: 'Missing number series (MCQ)', to: '/maths/missing-number-series' },
    { label: 'Wrong number series (MCQ)', to: '/maths/wrong-number-series' },
    { label: 'Quant Question Bank (filter by topic)', to: '/quant/bank' },
  ],
}

export default doc
