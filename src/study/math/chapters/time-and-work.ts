import type { StudyDoc } from '../../types'

const doc: StudyDoc = {
  id: 'time-and-work',
  title: 'Time & Work',
  summary:
    'The LCM (efficiency) method, two- and three-worker shortcuts, extra-days pattern, MDH/W chain rule, wages, leaving/joining, alternate-day work and pipes & cisterns.',
  blocks: [
    { t: 'heading', text: 'Core principle: the LCM method' },
    {
      t: 'text',
      text: 'Avoid adding fractions like 1/a + 1/b. Instead assume the **total work = LCM of the individual days**, then every worker gets a whole-number efficiency.',
    },
    {
      t: 'formulas',
      rows: [
        { name: 'Total work', formula: 'Total work = LCM of individual days taken' },
        { name: 'Efficiency (work per day)', formula: 'Efficiency = Total work ÷ Days taken' },
        { name: 'Time taken', formula: 'Time = Remaining work ÷ Combined efficiency of active workers' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Always start with the LCM',
      text: 'A takes 12 days and B takes 18 days: take 36 units of work. A does 3 per day, B does 2 per day, together 5 per day, so the job takes 36/5 = 7.2 days. No fractions needed.',
    },

    { t: 'heading', text: 'Two and three workers' },
    {
      t: 'formulas',
      title: 'Two workers',
      rows: [
        { name: 'A takes x days, B takes y days: together', formula: 'T(A+B) = xy/(x + y)' },
        { name: 'A + B take T days, A alone takes x days: B alone', formula: 'T(B) = xT/(x − T)', note: 'x > T' },
      ],
    },
    {
      t: 'formulas',
      title: 'Three workers',
      rows: [
        { name: 'A, B, C take x, y, z days: together', formula: 'T(A+B+C) = xyz/(xy + yz + zx)' },
        { name: 'Pair-wise: (A+B) take x, (B+C) take y, (C+A) take z days: efficiency of all three', formula: 'E(A+B+C) = ½ × (1/x + 1/y + 1/z)' },
        { name: 'Pair-wise: time for all three', formula: 'T(A+B+C) = 2xyz/(xy + yz + zx)' },
        { name: 'Individual efficiency from pair-wise data', formula: 'E(A) = E(A+B+C) − E(B+C)', note: 'similarly for B and C' },
      ],
    },
    {
      t: 'formulas',
      title: 'The extra-days pattern (classic)',
      rows: [
        { name: 'A + B finish in T days; A alone takes (T + a), B alone takes (T + b)', formula: 'T = √(a × b)' },
        { name: 'Days for A alone', formula: '√(ab) + a' },
        { name: 'Days for B alone', formula: '√(ab) + b' },
      ],
    },

    { t: 'heading', text: 'Chain rule: the M D H / W formula' },
    {
      t: 'formulas',
      title: 'For groups working across days, hours and efficiencies',
      rows: [
        { name: 'Chain rule', formula: '(M₁ × D₁ × H₁ × E₁)/W₁ = (M₂ × D₂ × H₂ × E₂)/W₂' },
        { name: 'Wages / cost', formula: '(M₁ × D₁ × H₁)/R₁ = (M₂ × D₂ × H₂)/R₂', note: 'earnings R are proportional to work done' },
      ],
    },
    {
      t: 'bullets',
      title: 'Symbols',
      items: [
        'M = number of workers (men)',
        'D = number of days',
        'H = hours worked per day',
        'E = efficiency rating per person',
        'W = work done (volume, length of wall, food consumed, books bound, and so on)',
      ],
    },

    { t: 'heading', text: 'Men, women and children' },
    {
      t: 'formulas',
      rows: [
        { name: '"OR" condition: m men OR w women finish in D days', formula: '1 man’s work = (w/m) women’s work' },
        { name: '"OR" then "AND": a men OR b women take D days; x men AND y women together take', formula: 'T = D/(x/a + y/b) = (a × b × D)/((b × x) + (a × y))' },
        { name: 'Men, women and boys (a men, b women, c boys each OR)', formula: 'T = D/(x/a + y/b + z/c)', note: 'x men, y women, z boys together' },
      ],
    },

    { t: 'heading', text: 'Efficiency and wages' },
    {
      t: 'formulas',
      rows: [
        { name: 'Inverse proportionality', formula: 'E ∝ 1/T, so E₁/E₂ = T₂/T₁' },
        { name: 'A is k% more efficient than B', formula: 'E_A/E_B = (100 + k)/100 and T_A/T_B = 100/(100 + k)' },
        { name: 'Same number of days worked', formula: 'Wages ∝ Efficiency' },
        { name: 'Different durations', formula: 'Wages ∝ (Efficiency × Days worked)', note: 'divide by actual work done' },
      ],
    },

    { t: 'heading', text: 'Leaving and joining' },
    {
      t: 'bullets',
      title: 'Two standard cases',
      items: [
        '**Case 1: a worker leaves x days BEFORE completion.** Do not let them leave. Add x days of that worker’s output to the total work, then divide by the combined efficiency of all workers: Total time = (Total work + Efficiency of departing worker × x) ÷ Combined efficiency of all.',
        '**Case 2: a worker leaves x days AFTER starting.** Subtract the work done by all active workers in the first x days from the total work, then divide the remaining work by the efficiency of the remaining workers.',
      ],
    },

    { t: 'heading', text: 'Alternate-day (rotation) work' },
    {
      t: 'bullets',
      items: [
        'Group the work into complete cycles (A works day 1, B works day 2 means a cycle is 2 days).',
        'Work in one cycle = E_A + E_B.',
        'Whole cycles needed: k = ⌊Total work ÷ Work per cycle⌋; time elapsed = k × cycle length.',
        'Remaining work R = Total work − k × Work per cycle is carried to the next worker in the sequence.',
      ],
    },
    {
      t: 'callout',
      kind: 'trap',
      title: 'Exact multiples',
      text: 'If the total work is an exact multiple of the work per cycle, the job ends at the end of the LAST worker of the k-th cycle, so the time is exactly k × cycle length. Otherwise the leftover goes to the next worker in order, who may need only a fraction of a day.',
    },

    { t: 'heading', text: 'Pipes and cisterns' },
    {
      t: 'bullets',
      items: [
        'Inlet pipe = positive efficiency (+E).',
        'Outlet or leakage pipe = negative efficiency (−E).',
        'Net efficiency = sum of all signed efficiencies; time = capacity ÷ net efficiency.',
      ],
    },
    {
      t: 'formulas',
      rows: [
        { name: 'Pipe fills in x h, but takes y h with a leak (y > x): leak alone empties in', formula: 'xy/(y − x) hours' },
        { name: 'Alternating filling and emptying', formula: 'Net output per cycle, run whole cycles only until the level reaches (Capacity − Inlet rate)', note: 'then the next inlet turn fills the rest' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Alternating pipes',
      text: 'Compute the net gain per cycle, then stop the whole cycles when the level reaches Capacity − Inlet rate. The very next inlet turn completes the tank before the drain gets a chance to act, so add only that one turn.',
    },

    { t: 'heading', text: 'Worked examples' },
    {
      t: 'examples',
      title: 'Two and three workers',
      items: [
        {
          q: 'A can do a job in 12 days and B in 18 days. How long will they take together?',
          steps: 'LCM = 36 → A = 3/day, B = 2/day → together 5/day → 36/5 (formula: 12 × 18/30)',
          a: '7.2 days',
        },
        {
          q: 'A and B together finish a job in 6 days; A alone needs 10 days. How long does B alone need?',
          steps: 'T(B) = xT/(x − T) = 10 × 6/(10 − 6) = 60/4 (check: 1/10 + 1/15 = 1/6)',
          a: '15 days',
        },
        {
          q: 'A, B and C can do a job in 10, 15 and 30 days. How long will all three take together?',
          steps: 'xyz = 4500 → xy + yz + zx = 150 + 450 + 300 = 900 → 4500/900',
          a: '5 days',
        },
        {
          q: '(A+B) take 12 days, (B+C) take 15 days, (C+A) take 20 days. Find the time for A + B + C together and for each alone.',
          steps: 'LCM = 60 → pair efficiencies 5, 4, 3 → sum 12 → all three 6/day → 60/6 = 10 days → A = 6 − 4 = 2 → 30 days, B = 6 − 3 = 3 → 20 days, C = 6 − 5 = 1 → 60 days',
          a: 'Together 10 days; A 30, B 20, C 60 days',
        },
        {
          q: 'A and B together do a job in T days. Alone, A takes 16 days more and B takes 9 days more. Find T and the days each needs alone.',
          steps: 'T = √(16 × 9) = 12 → A = 12 + 16 = 28 → B = 12 + 9 = 21 (check: 1/28 + 1/21 = 7/84 = 1/12)',
          a: 'T = 12 days; A 28 days; B 21 days',
        },
      ],
    },
    {
      t: 'examples',
      title: 'Chain rule, efficiency and wages',
      items: [
        {
          q: '12 men working 8 hours a day build a 60 m wall in 15 days. How many days will 20 men working 6 hours a day take to build a 150 m wall of the same kind?',
          steps: '(12 × 15 × 8)/60 = (20 × D × 6)/150 → 24 = 0.8 D',
          a: '30 days',
        },
        {
          q: 'A is 25% more efficient than B. B alone takes 20 days. How long does A alone take, and how long do they take together?',
          steps: 'E_A : E_B = 125 : 100 = 5 : 4 → total work = 4 × 20 = 80 → A alone 80/5 = 16 days → together 80/9',
          a: 'A 16 days; together 80/9 ≈ 8.9 days',
        },
        {
          q: 'A can do a job in 12 days and B in 18 days. They are paid ₹4000 for completing it together. Find each one’s share.',
          steps: 'Efficiencies 3 : 2 (same days worked) → shares 3/5 and 2/5 of 4000',
          a: 'A ₹2400, B ₹1600',
        },
        {
          q: 'With efficiencies 3 and 2 per day, A works 8 days and B works 6 days for a total of ₹3600. Find each share.',
          steps: 'Work done: 3 × 8 = 24 and 2 × 6 = 12 → ratio 2 : 1 → ₹100 per unit',
          a: 'A ₹2400, B ₹1200',
        },
        {
          q: 'If 15 men OR 20 women can finish a job in 12 days, how long will 6 men AND 10 women take together?',
          steps: 'T = D/(x/a + y/b) = 12/(6/15 + 10/20) = 12/(0.4 + 0.5) = 12/0.9 (check: 1 man = 4/3 women)',
          a: '40/3 = 13⅓ days',
        },
      ],
    },
    {
      t: 'examples',
      title: 'Leaving, alternate days and pipes',
      items: [
        {
          q: 'A and B can do a job in 12 and 18 days. They start together but A leaves 4 days before completion. In how many days is the job done?',
          steps: 'LCM = 36, A = 3, B = 2 → (36 + 3 × 4)/5 = 48/5 (check: B works 9.6 days = 19.2, A works 5.6 days = 16.8, total 36)',
          a: '9.6 days',
        },
        {
          q: 'A and B (12 and 18 days) work together for 4 days and then B leaves. In how many days is the entire job completed?',
          steps: 'Work in 4 days = 4 × 5 = 20 → remaining 16 → A alone 16/3 = 5⅓ days → total 4 + 5⅓',
          a: '9⅓ days',
        },
        {
          q: 'A (12 days) and B (18 days) work on alternate days, starting with A. When is the job finished?',
          steps: 'Total 36, A = 3, B = 2 → cycle = 5 per 2 days → ⌊36/5⌋ = 7 cycles = 14 days, 35 units done → remaining 1 → A needs 1/3 day',
          a: '14⅓ days',
        },
        {
          q: 'A and B (10 and 15 days) work on alternate days, starting with A. When is the job finished?',
          steps: 'LCM = 30, A = 3, B = 2 → cycle 5 → 30/5 = 6 whole cycles exactly → 6 × 2',
          a: '12 days',
        },
        {
          q: 'A pipe fills a tank in 6 hours but, because of a leak, takes 8 hours. How long does the leak alone take to empty the full tank?',
          steps: 'xy/(y − x) = 6 × 8/2 (check: 1/6 − 1/8 = 1/24)',
          a: '24 hours',
        },
        {
          q: 'A tank holds 24 units. Pipe A fills 4 units per hour and pipe B drains 3 units per hour. They work alternately, A first. When does the tank fill?',
          steps: 'Net per 2-hour cycle = +1 → run cycles until the level reaches 24 − 4 = 20 → 20 cycles = 40 hours → the next A hour fills the last 4',
          a: '41 hours',
        },
      ],
    },
  ],
  practice: [
    { label: 'Time & Work game', to: '/maths/arithmetic/time-work' },
    { label: 'Compare Fractions (speed with fractions)', to: '/maths/compare-fractions' },
    { label: 'Quant Question Bank (filter by topic)', to: '/quant/bank' },
  ],
}

export default doc
