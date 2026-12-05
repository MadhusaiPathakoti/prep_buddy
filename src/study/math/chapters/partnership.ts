import type { StudyDoc } from '../../types'

const doc: StudyDoc = {
  id: 'partnership',
  title: 'Partnership',
  summary:
    'Profit is shared in the ratio of capital × time. Learn the money-months method, mid-year changes, active partners, commission and grazing-rent problems.',
  blocks: [
    { t: 'heading', text: 'The fundamental law' },
    {
      t: 'text',
      text: 'Profit (or loss) is directly proportional to the **capital invested** and the **time** for which it stays invested. So every partnership question reduces to one ratio: **capital × time** for each partner.',
    },
    {
      t: 'formulas',
      title: 'Core ratio',
      rows: [
        { name: 'Law of partnership', formula: 'Profit ∝ Capital × Time' },
        { name: 'Two partners', formula: 'Profit of A : Profit of B = (C₁ × T₁) : (C₂ × T₂)' },
        { name: 'n partners', formula: 'P₁ : P₂ : P₃ : … : Pₙ = (C₁T₁) : (C₂T₂) : (C₃T₃) : … : (CₙTₙ)' },
        {
          name: 'Share of one partner',
          formula: 'Share of A = (C₁T₁ / (C₁T₁ + C₂T₂ + …)) × Total profit',
        },
      ],
    },
    {
      t: 'bullets',
      title: 'Working backwards (when the profit ratio is given)',
      items: [
        '**Ratio of capitals** (profit ratio and time ratio known): C₁ : C₂ : C₃ = (P₁ / T₁) : (P₂ / T₂) : (P₃ / T₃).',
        '**Ratio of times** (profit ratio and capital ratio known): T₁ : T₂ : T₃ = (P₁ / C₁) : (P₂ / C₂) : (P₃ / C₃).',
        'If time is equal for everyone, profit ratio = capital ratio. If capital is equal, profit ratio = time ratio.',
      ],
    },

    { t: 'heading', text: 'Capital changes in the middle of the year' },
    {
      t: 'text',
      text: 'When a partner adds, withdraws or joins later, convert every investment into **money-months** (capital × months it stayed) and add the pieces. Compare the totals.',
    },
    {
      t: 'formulas',
      rows: [
        { name: 'Total capital-time product', formula: 'Σ(Cᵢ × tᵢ)', note: 'Sum over every period the capital was constant' },
        {
          name: 'Partner adds x after t₁ months',
          formula: 'Equivalent investment = (C₁ × t₁) + [(C₁ + x) × t₂]',
          note: 't₁ + t₂ = total duration',
        },
        {
          name: 'Partner withdraws y after t₁ months',
          formula: 'Equivalent investment = (C₁ × t₁) + [(C₁ − y) × t₂]',
        },
        { name: 'Partner joins late', formula: 'Equivalent investment = C × (months remaining)', note: 'No money-months for the months before joining' },
      ],
    },

    { t: 'heading', text: 'Active (working) and sleeping partners' },
    {
      t: 'text',
      text: 'An active partner manages the business and first takes a salary or management fee of k% of the total profit. The rest is split by the normal capital × time ratio, and the active partner also gets his normal share of that remainder.',
    },
    {
      t: 'formulas',
      rows: [
        { name: 'Fee to active partner', formula: 'Fee = (k / 100) × Total profit' },
        { name: 'Remaining profit', formula: 'Remaining = Total profit − Fee' },
        { name: 'Active partner’s final take', formula: 'Fee + (his ratio share of Remaining)' },
        { name: 'Sleeping partner’s take', formula: 'His ratio share of Remaining only' },
      ],
    },

    { t: 'heading', text: 'Commission on profit' },
    {
      t: 'text',
      text: 'Check whether a commission or manager’s percentage is on the **gross profit** or on the **profit left after the commission is charged**. The two give different answers.',
    },
    {
      t: 'table',
      head: ['Wording of the question', 'Commission', 'Why'],
      rows: [
        ['r% of the profit (before charging commission)', 'Total profit × r / 100', 'Plain percentage of the total'],
        ['r% of the profit after charging the commission', 'Total profit × r / (100 + r)', 'Profit is split as (100 + r) parts, r of which are commission'],
      ],
    },

    { t: 'heading', text: 'Rent and asset sharing (pasture problems)' },
    {
      t: 'formulas',
      rows: [
        { name: 'Rent ratio', formula: 'Rent ratio = (U₁ × T₁) : (U₂ × T₂) : (U₃ × T₃)', note: 'U = units used (cows, oxen, cores, slots), T = duration (months, hours, weeks)' },
      ],
    },
    {
      t: 'text',
      text: 'This is the same capital × time idea: the number of animals plays the role of capital and the months they graze play the role of time.',
    },

    { t: 'heading', text: 'Shortcuts and speed hacks' },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Drop the zeroes first',
      text: 'If investments are ₹12,000, ₹18,000 and ₹24,000, reduce them at once to 2 : 3 : 4 (divide by the HCF, 6,000) before multiplying by time. Reduce the time ratio too (12 months and 8 months is 3 : 2).',
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Fractional investments',
      text: 'A invests 1/x of the capital for 1/y of the time, B invests 1/m for 1/n of the time, and C the rest for the full time. Assume total capital = LCM(x, m) and total time = LCM(y, n), then every contribution is a clean integer. Remember C’s capital is the remaining part, not a fraction given in the question.',
    },
    {
      t: 'formulas',
      title: 'Profit difference shortcut',
      rows: [
        {
          name: 'Total profit from a difference',
          formula: 'Total profit = ΔP × Σ(CᵢTᵢ) / |C₁T₁ − C₂T₂|',
          note: 'ΔP is the gap between the two partners’ shares; Σ is over all partners',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'trap',
      title: 'Common traps',
      text: 'Convert years to months before comparing (1 year = 12 months, not 1). A partner who joins after 4 months in a 12-month year has only 8 months. If a partner withdraws, use the **reduced** capital for the later months, not zero. Never forget that the active partner’s fee is taken **before** the split.',
    },
    {
      t: 'callout',
      kind: 'note',
      text: 'Loss is shared in the same capital × time ratio as profit. In a loss, an active partner’s salary is still paid out of the business, so check whether the question says the fee is charged before the loss is shared.',
    },

    {
      t: 'examples',
      title: 'Worked examples',
      items: [
        {
          q: 'A, B and C invest ₹12,000, ₹18,000 and ₹24,000 for one year. The profit is ₹6,300. Find each share.',
          steps: 'Ratio 12 : 18 : 24 = 2 : 3 : 4 → total 9 parts → 1 part = 6300 / 9 = 700 → shares 2 × 700, 3 × 700, 4 × 700',
          a: 'A ₹1,400, B ₹2,100, C ₹2,800',
        },
        {
          q: 'A starts a business with ₹30,000. After 4 months B joins with ₹40,000. At the end of the year the profit is ₹8,500. Find the shares.',
          steps: 'A: 30000 × 12 = 360000; B: 40000 × 8 = 320000 → ratio 360 : 320 = 9 : 8 → 1 part = 8500 / 17 = 500',
          a: 'A ₹4,500, B ₹4,000',
        },
        {
          q: 'A invests ₹20,000 and adds ₹10,000 more after 6 months. B invests ₹24,000 for the whole year. The year’s profit is ₹14,700. Find the shares.',
          steps: 'A: 20000 × 6 + 30000 × 6 = 300000; B: 24000 × 12 = 288000 → ratio 25 : 24 → 1 part = 14700 / 49 = 300',
          a: 'A ₹7,500, B ₹7,200',
        },
        {
          q: 'A invests ₹50,000 and B invests ₹60,000. After 8 months A withdraws ₹10,000. Profit at the end of 12 months is ₹8,000. Find the shares.',
          steps: 'A: 50000 × 8 + 40000 × 4 = 560000; B: 60000 × 12 = 720000 → ratio 7 : 9 → 1 part = 8000 / 16 = 500',
          a: 'A ₹3,500, B ₹4,500',
        },
        {
          q: 'A invests ₹40,000 and B invests ₹60,000 for the same period. A manages the business and takes 10% of the profit as a fee. The total profit is ₹50,000. How much does each get?',
          steps: 'Fee = 10% of 50000 = 5000 → remaining 45000 split 2 : 3 → 18000 and 27000 → A’s total = 5000 + 18000',
          a: 'A ₹23,000, B ₹27,000',
        },
        {
          q: 'A manager gets a commission of 10% of the profit remaining after charging his commission. The total profit is ₹11,000. Find his commission.',
          steps: 'Commission = 11000 × 10 / (100 + 10) = 110000 / 110 → 1000',
          a: '₹1,000 (check: 10% of the remaining ₹10,000 is ₹1,000)',
        },
        {
          q: 'A, B and C graze 12 oxen for 8 months, 16 oxen for 9 months and 18 oxen for 6 months in a field. The rent is ₹2,900. Find each share of rent.',
          steps: 'Ratio = 12 × 8 : 16 × 9 : 18 × 6 = 96 : 144 : 108 = 8 : 12 : 9 → total 29 parts → 1 part = 2900 / 29 = 100',
          a: 'A ₹800, B ₹1,200, C ₹900',
        },
        {
          q: 'A, B and C invest ₹5,000, ₹6,000 and ₹8,000 for equal time. The difference between the shares of A and C is ₹600. Find the total profit.',
          steps: 'Ratio 5 : 6 : 8 (total 19) → A and C differ by 3 parts = 600 → 1 part = 200. Formula: 600 × 19 / |5 − 8| = 3800',
          a: '₹3,800',
        },
        {
          q: 'A invests 1/3 of the capital for 1/4 of the time, B invests 1/4 of the capital for 1/3 of the time, and C invests the rest of the capital for the full time. Profit is ₹8,400. Find each share.',
          steps: 'Capital = LCM(3, 4) = 12 units, time = LCM(4, 3) = 12 → A: 4 × 3 = 12; B: 3 × 4 = 12; C: 5 × 12 = 60 → ratio 1 : 1 : 5 (7 parts, 1 part = 1200)',
          a: 'A ₹1,200, B ₹1,200, C ₹6,000',
        },
        {
          q: 'A and B invest in the ratio 3 : 5. A’s money stays for 8 months and B’s for 6 months. If A’s profit is ₹960, what is B’s?',
          steps: 'Profit ratio = 3 × 8 : 5 × 6 = 24 : 30 = 4 : 5 → 4 parts = 960 → 1 part = 240',
          a: '₹1,200',
        },
      ],
    },
  ],
  practice: [
    { label: 'Ratio speed drills', to: '/speed-math/ratios' },
    { label: 'Percentage of a number', to: '/maths/percentage-of-number' },
    { label: 'Compare fractions', to: '/maths/compare-fractions' },
    { label: 'Quant Question Bank (filter by Partnership)', to: '/quant/bank' },
  ],
}

export default doc
