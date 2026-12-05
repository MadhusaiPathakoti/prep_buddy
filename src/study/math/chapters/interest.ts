import type { StudyDoc } from '../../types'

const doc: StudyDoc = {
  id: 'interest',
  title: 'Simple & Compound Interest',
  summary:
    'Every SI and CI formula in one sheet: n-times rules, two-amount trick, half-yearly and fractional years, effective rates, CI − SI differences and instalment problems.',
  blocks: [
    { t: 'heading', text: 'Simple interest (SI) formulas' },
    {
      t: 'formulas',
      rows: [
        { name: 'Simple interest', formula: 'SI = (P × R × T) / 100', note: 'P = principal, R = rate % per year, T = years' },
        { name: 'Amount', formula: 'A = P + SI = P(1 + RT/100)' },
        {
          name: 'Linear growth law',
          formula: 'SI per year = (P × R) / 100',
          note: 'SI is the same every year because it is charged only on the original principal',
        },
      ],
    },

    { t: 'heading', text: 'SI speed shortcuts' },
    {
      t: 'formulas',
      rows: [
        {
          name: 'Sum becomes n times itself',
          formula: 'SI = (n − 1)P ⟹ R × T = (n − 1) × 100',
        },
        {
          name: 'Two different multipliers',
          formula: 'T₁ / T₂ = (n₁ − 1) / (n₂ − 1)',
          note: 'Same principal and rate; sum becomes n₁ times in T₁ years and n₂ times in T₂ years',
        },
        {
          name: 'Amounts at two different times (T₂ > T₁)',
          formula: 'SI for (T₂ − T₁) years = A₂ − A₁',
        },
        { name: 'SI for 1 year', formula: '(A₂ − A₁) / (T₂ − T₁)' },
        { name: 'Principal', formula: 'P = A₁ − (SI for 1 year × T₁)' },
      ],
    },
    {
      t: 'formulas',
      title: 'Splitting a sum P into parts P₁, P₂, P₃ at rates R₁, R₂, R₃ for times T₁, T₂, T₃',
      rows: [
        {
          name: 'Equal interest from each part',
          formula: 'P₁ : P₂ : P₃ = 1/(R₁T₁) : 1/(R₂T₂) : 1/(R₃T₃)',
        },
        {
          name: 'Equal final amounts',
          formula: 'P₁ : P₂ : P₃ = 1/(100 + R₁T₁) : 1/(100 + R₂T₂) : 1/(100 + R₃T₃)',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Rate × time is all that matters',
      text: 'In SI only the product R × T counts. 6% for 5 years is the same as 10% for 3 years (both 30). For "becomes n times" questions, simply keep R × T = (n − 1) × 100 and solve for the missing one.',
    },

    { t: 'heading', text: 'Compound interest (CI) formulas' },
    {
      t: 'formulas',
      rows: [
        { name: 'Amount', formula: 'A = P(1 + R/100)ᵀ' },
        { name: 'Compound interest', formula: 'CI = A − P = P[(1 + R/100)ᵀ − 1]' },
      ],
    },
    {
      t: 'table',
      title: 'Non-annual compounding',
      head: ['Compounding', 'Rate used', 'Time used', 'Amount'],
      rows: [
        ['Yearly', 'R%', 'T years', 'A = P(1 + R/100)ᵀ'],
        ['Half-yearly', 'R/2 %', '2T periods', 'A = P(1 + R/200)²ᵀ'],
        ['Quarterly', 'R/4 %', '4T periods', 'A = P(1 + R/400)⁴ᵀ'],
      ],
      note: 'The rate R is always the nominal annual rate stated in the question.',
    },
    {
      t: 'formulas',
      title: 'Fractional years',
      rows: [
        {
          name: 'T = a b/c years (a whole years plus b/c of a year)',
          formula: 'A = P(1 + R/100)ᵃ × (1 + (b/c × R)/100)',
          note: 'Compound for the whole years, then simple interest for the leftover fraction',
        },
      ],
    },

    { t: 'heading', text: 'CI speed shortcuts and modern methods' },
    {
      t: 'formulas',
      title: 'Successive-percentage method (effective rate)',
      rows: [
        { name: 'Effective rate for 2 years', formula: 'R_eff = 2R + R²/100 %', note: 'At 5%: 10 + 25/100 = 10.25%' },
        { name: 'Effective rate for 3 years (equal rates)', formula: 'R_eff = 3R + 3R²/100 + R³/10000 %' },
      ],
    },
    {
      t: 'formulas',
      title: 'Constant growth factor',
      rows: [
        {
          name: 'Ratio property',
          formula: 'A₁/P = A₂/A₁ = A₃/A₂ = … = (1 + R/100)ᵗ',
          note: 'In equal intervals of time the amount is multiplied by the same factor',
        },
        {
          name: 'Equal-intervals shortcut',
          formula: 'A₁ in t years and A₂ in 2t years ⟹ P/A₁ = A₁/A₂ ⟹ P = A₁² / A₂',
        },
        {
          name: 'Sum becomes n times in T years',
          formula: 'It becomes nᵏ times in k × T years',
          note: 'Doubles in 3 years ⟹ 8 (= 2³) times in 9 years, 16 times in 12 years',
        },
      ],
    },
    {
      t: 'bullets',
      title: 'The tree (Pascal unit) method, fastest for 2 and 3 years',
      items: [
        'Write the rate as a fraction 1/x (10% = 1/10, 5% = 1/20, 20% = 1/5).',
        '**2 years** (coefficient ratio 2 : 1): let P = x² units. Year 1 interest = x, year 2 interest = x + 1. So CI = 2x + 1, SI = 2x, and CI − SI = 1 unit.',
        '**3 years** (coefficient ratio 3 : 3 : 1): let P = x³ units. Year 1 interest = x², year 2 = x² + x, year 3 = x² + 2x + 1. So CI = 3x² + 3x + 1, SI = 3x², and CI − SI = 3x + 1 units.',
        'Convert the units back to rupees using the principal given: P = x² (or x³) units equals the actual sum.',
      ],
    },

    { t: 'heading', text: 'Difference between CI and SI (Δ = CI − SI)' },
    {
      t: 'formulas',
      rows: [
        { name: 'For 2 years', formula: 'Δ₂ = P(R/100)² = (SI × R) / 200', note: 'SI here is the 2-year simple interest' },
        { name: 'Principal from the 2-year difference', formula: 'P = Δ₂ × 10⁴ / R²' },
        { name: 'For 3 years', formula: 'Δ₃ = P(R/100)² × ((300 + R)/100)' },
        { name: 'Ratio of the differences', formula: 'Δ₃ / Δ₂ = (300 + R)/100 = 3 + R/100' },
      ],
    },
    {
      t: 'callout',
      kind: 'trap',
      title: 'Where the 2-year difference comes from',
      text: 'The extra in CI over SI for 2 years is exactly the interest on the first year’s interest: (P × R/100) × R/100 = P(R/100)². In a 3-year question the difference is **not** 3 times Δ₂; use Δ₃ = Δ₂ × (300 + R)/100.',
    },

    { t: 'heading', text: 'Instalments (loan repayment)' },
    {
      t: 'formulas',
      title: 'Simple interest instalments (n equal annual instalments x, first paid after one year)',
      rows: [
        {
          name: 'Debt A due in n years at R%',
          formula: 'A = n·x + x × (R/100) × n(n − 1)/2',
          note: 'Each earlier instalment earns SI for the years it is paid before the due date',
        },
        { name: 'Instalment', formula: 'x = 100 × A / (100n + R × n(n − 1)/2)' },
      ],
    },
    {
      t: 'formulas',
      title: 'Compound interest instalments (n equal annual instalments x)',
      rows: [
        {
          name: 'Loan P repaid in n instalments',
          formula: 'P = x/(1 + R/100) + x/(1 + R/100)² + … + x/(1 + R/100)ⁿ',
          note: 'Each instalment is discounted back to today',
        },
        {
          name: 'Two instalments (k = 1 + R/100)',
          formula: 'P = x/k + x/k² = x(k + 1)/k²',
        },
      ],
    },

    {
      t: 'callout',
      kind: 'trap',
      title: 'Common traps',
      text: 'For half-yearly compounding halve the rate **and** double the time, not just one of them. For SI, if the time is given in months or days, convert to years first. Do not use the 2-year difference formula when the interest is compounded half-yearly (the periods change). In "becomes n times" CI questions the time multiplies by k only when the amount multiplies by nᵏ.',
    },

    {
      t: 'examples',
      title: 'Worked examples',
      items: [
        {
          q: 'Find the simple interest on ₹8,000 at 7.5% per annum for 4 years.',
          steps: 'SI = 8000 × 7.5 × 4 / 100 = 80 × 30',
          a: '₹2,400',
        },
        {
          q: 'A sum becomes 3 times itself in 8 years at simple interest. Find the rate. In how many years will it become 5 times?',
          steps: 'R × T = (3 − 1) × 100 = 200 → R = 200 / 8 = 25%. For 5 times: R × T = 400 → T = 400 / 25',
          a: '25% per annum; 16 years',
        },
        {
          q: 'A sum doubles in 6 years at simple interest. In how many years will it become triple?',
          steps: 'T₁ / T₂ = (2 − 1) / (3 − 1) = 1/2 → T₂ = 2 × 6',
          a: '12 years',
        },
        {
          q: 'At simple interest a sum amounts to ₹5,600 in 2 years and ₹6,200 in 4 years. Find the sum and the rate.',
          steps: 'SI for 2 years = 6200 − 5600 = 600 → SI per year = 300 → P = 5600 − 2 × 300 = 5000 → R = 300 / 5000 × 100',
          a: 'Sum ₹5,000, rate 6%',
        },
        {
          q: '₹2,500 is divided into two parts lent at 6% for 5 years and at 5% for 4 years so that both give equal interest. Find the parts.',
          steps: 'R₁T₁ = 30, R₂T₂ = 20 → P₁ : P₂ = 1/30 : 1/20 = 2 : 3 → 1000 and 1500. Check: 1000 × 30/100 = 300 and 1500 × 20/100 = 300 ✓',
          a: '₹1,000 and ₹1,500',
        },
        {
          q: 'Find the compound interest on ₹10,000 at 10% per annum for 2 years, compounded (a) yearly, (b) half-yearly at the same nominal rate.',
          steps: '(a) 10000 × (1.1² − 1) = 10000 × 0.21 = 2100. (b) Rate 5%, 4 periods: 10000 × (1.05⁴ − 1) = 10000 × 0.21550625',
          a: '(a) ₹2,100; (b) ≈ ₹2,155.06',
        },
        {
          q: 'The difference between CI and SI on a sum for 2 years at 10% per annum is ₹36. Find the sum.',
          steps: 'P = Δ₂ × 10⁴ / R² = 36 × 10000 / 100 = 3600. Check: 3600 × 0.01 = 36 ✓',
          a: '₹3,600',
        },
        {
          q: 'On ₹5,000 at 10%, the CI − SI for 2 years is ₹50. Find CI − SI for 3 years.',
          steps: 'Δ₃ = Δ₂ × (300 + R)/100 = 50 × 310 / 100 = 155. Check: CI = 5000 × (1.331 − 1) = 1655, SI = 1500 → 155 ✓',
          a: '₹155',
        },
        {
          q: 'A sum amounts to ₹1,200 in t years and ₹1,440 in 2t years at compound interest. Find the sum.',
          steps: 'P = A₁² / A₂ = 1200² / 1440 = 1440000 / 1440',
          a: '₹1,000',
        },
        {
          q: 'A sum of money doubles itself in 3 years at compound interest. In how many years will it become 16 times?',
          steps: '16 = 2⁴ → time = 4 × 3',
          a: '12 years',
        },
        {
          q: 'Find the CI on ₹8,000 for 2 years at 5% using the effective rate.',
          steps: 'R_eff = 2 × 5 + 25/100 = 10.25% → CI = 8000 × 10.25% = 820',
          a: '₹820',
        },
        {
          q: 'Use the tree method to find the CI on ₹4,000 for 2 years at 5%.',
          steps: '5% = 1/20, so x = 20 and P = x² = 400 units. CI = 2x + 1 = 41 units. 400 units = ₹4,000 → 1 unit = ₹10 → CI = 41 × 10',
          a: '₹410',
        },
        {
          q: 'Find the amount on ₹5,000 for 2 1/2 years at 10% per annum compound interest.',
          steps: 'A = 5000 × 1.1² × (1 + (1/2 × 10)/100) = 5000 × 1.21 × 1.05 = 6352.5',
          a: '₹6,352.50 (CI = ₹1,352.50)',
        },
        {
          q: 'A debt of ₹3,300 due in 3 years at 10% simple interest is paid in 3 equal annual instalments. Find each instalment.',
          steps: 'x = 100A / (100n + R × n(n − 1)/2) = 330000 / (300 + 10 × 3) = 330000 / 330 = 1000. Check: 3000 + 1000 × 0.1 × (2 + 1) = 3300 ✓',
          a: '₹1,000',
        },
        {
          q: 'A loan is repaid in 2 equal annual instalments of ₹2,420 each at 10% compound interest. Find the loan.',
          steps: 'k = 1.1 → P = x(k + 1)/k² = 2420 × 2.1 / 1.21 = 2000 × 2.1',
          a: '₹4,200',
        },
      ],
    },
  ],
  practice: [
    { label: 'Simple Interest game', to: '/maths/arithmetic/simple-interest' },
    { label: 'Compound Interest game', to: '/maths/arithmetic/compound-interest' },
    { label: 'Successive percent', to: '/maths/successive-percent' },
    { label: 'Percentage of a number', to: '/maths/percentage-of-number' },
    { label: 'Powers speed drills', to: '/speed-math/powers' },
    { label: 'Quant Question Bank (filter by Interest)', to: '/quant/bank' },
  ],
}

export default doc
