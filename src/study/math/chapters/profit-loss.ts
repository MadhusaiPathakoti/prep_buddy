import type { StudyDoc } from '../../types'

const doc: StudyDoc = {
  id: 'profit-loss',
  title: 'Profit & Loss',
  summary:
    'Profit and loss on cost price, the multiplier method, marked price and discounts, successive discounts, the equal-gain-and-loss traps, dishonest dealers and alligation of profits.',
  blocks: [
    { t: 'heading', text: 'Core formulas and multipliers' },
    {
      t: 'formulas',
      title: 'Profit and loss',
      rows: [
        { name: 'Profit', formula: 'Profit = SP − CP', note: 'When SP > CP' },
        { name: 'Loss', formula: 'Loss = CP − SP', note: 'When CP > SP' },
      ],
    },
    {
      t: 'formulas',
      title: 'Percentage basis (calculated on CP unless stated otherwise)',
      rows: [
        { name: 'Profit %', formula: 'Profit % = (Profit / CP) × 100' },
        { name: 'Loss %', formula: 'Loss % = (Loss / CP) × 100' },
      ],
    },
    {
      t: 'formulas',
      title: 'Fraction multiplier method (faster than percentages)',
      rows: [
        { name: 'Selling price', formula: 'SP = CP × (1 ± P/L / 100)', note: '+ for profit, − for loss' },
        { name: 'Cost price', formula: 'CP = SP / (1 ± P/L / 100)', note: 'P/L is the profit or loss percentage' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Multiplier shortcut',
      text: 'Turn the percentage into a multiplier: 25% profit is × 5/4, 20% loss is × 4/5, 12.5% profit is × 9/8. Then SP = CP × multiplier and CP = SP ÷ multiplier, with no percentage arithmetic.',
    },
    { t: 'heading', text: 'Marked price and discounts' },
    {
      t: 'formulas',
      rows: [
        { name: 'Discount', formula: 'Discount = MP − SP' },
        { name: 'Discount %', formula: 'Discount % = (Discount / MP) × 100', note: 'Always on the marked price' },
        { name: 'SP from MP', formula: 'SP = MP × (1 − D/100)' },
        {
          name: 'Master CP-to-MP ratio',
          formula: 'MP / CP = (100 + Profit %) / (100 − Discount %)',
          note: 'Relates markup, discount and net profit directly without computing SP. For a loss of L%, replace the numerator with (100 − L%)',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'trap',
      title: 'Which base?',
      text: 'Profit and loss percentages are on CP. Discount is on MP. Markup is on CP. A question that asks for profit on SP (e.g. “profit is 20% of the selling price”) changes the base: then CP = 80% of SP.',
    },
    { t: 'heading', text: 'Successive discounts' },
    {
      t: 'formulas',
      rows: [
        {
          name: 'Two successive discounts d₁% and d₂%',
          formula: 'D_eff = (d₁ + d₂ − d₁ × d₂ / 100) %',
          note: 'Equivalent single discount',
        },
        {
          name: 'Three discounts d₁, d₂, d₃',
          formula: 'Final SP = MP × (1 − d₁/100)(1 − d₂/100)(1 − d₃/100)',
        },
      ],
    },
    {
      t: 'formulas',
      title: '“Buy x, get y free”',
      rows: [
        {
          name: 'Discount %',
          formula: 'Discount % = (Free items / Total items given) × 100 = (y / (x + y)) × 100',
          note: 'Example: Buy 4, get 1 free ⟹ (1/5) × 100 = 20%',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'trap',
      title: 'Successive discounts do not add',
      text: '20% followed by 10% is 28%, not 30%. Never add the discounts; use d₁ + d₂ − d₁d₂/100 or multiply the factors 0.8 × 0.9 = 0.72.',
    },
    { t: 'heading', text: 'High-frequency exam shortcuts' },
    {
      t: 'formulas',
      title: 'Equal gain % and loss % (two articles)',
      rows: [
        {
          name: 'Same selling price, x% gain on one and x% loss on the other',
          formula: 'Overall result is ALWAYS a loss: Net loss % = (x² / 100) %',
        },
        {
          name: 'Total absolute loss (same SP)',
          formula: 'Total loss = 2 × SP × x² / (100² − x²)',
          note: 'SP is the selling price of each article',
        },
        {
          name: 'Same cost price, x% profit on one and x% loss on the other',
          formula: 'Net outcome = no profit, no loss (0%)',
        },
      ],
    },
    {
      t: 'formulas',
      title: 'Counting articles and price gaps',
      rows: [
        {
          name: 'CP of m articles = SP of n articles',
          formula: 'm × CP = n × SP  ⟹  SP / CP = m / n',
        },
        {
          name: 'Profit or loss % in that case',
          formula: '((m − n) / n) × 100',
          note: 'If positive it is a profit; if negative, a loss',
        },
        {
          name: 'Change in selling price (ΔSP)',
          formula: 'CP = (ΔSP / (x + y)) × 100',
          note: 'Article sold at x% loss instead of y% profit creates a price gap ΔSP. If both are profits or both losses, use |x − y| in the denominator',
        },
      ],
    },
    { t: 'heading', text: 'Dishonest dealer and false weight' },
    {
      t: 'formulas',
      rows: [
        {
          name: 'Trader claims to sell at cost price but uses a false weight',
          formula: 'Gain % = (Error / False weight used) × 100 = ((W_true − W_actual) / W_actual) × 100',
          note: 'W_true is the weight claimed, W_actual the weight really given. Example: 900 g instead of 1 kg ⟹ (100/900) × 100 = 11 1/9 %',
        },
        {
          name: 'Combined cheat: claimed profit P% and false weight',
          formula: 'Multiplier = ((100 + P) / 100) × (W_true / W_actual);  Overall profit % = (Multiplier − 1) × 100',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'trap',
      title: 'Divide by what he actually gives',
      text: 'In the false-weight formula the denominator is the weight the customer really gets (900 g), not the weight claimed (1000 g). Dividing by 1000 gives 10% instead of 11 1/9 %.',
    },
    { t: 'heading', text: 'Splitting parts of stock (weighted average and alligation)' },
    {
      t: 'formulas',
      rows: [
        {
          name: 'Overall profit on parts of a stock',
          formula: 'Overall profit % = (a/b × x) + (c/d × y) + (remaining fraction × z)',
          note: 'a/b of the stock is sold at x% profit, c/d at y% profit, and the remainder at z% profit (z may be a negative profit, i.e. a loss)',
        },
        {
          name: 'Alligation for two items',
          formula: 'CP₁ / CP₂ = (P₂ − P_net) / (P_net − P₁)',
          note: 'Items give profits P₁ and P₂ (P₁ < P_net < P₂) and the overall target profit is P_net. This is the ratio of their cost prices',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Derived shortcut for markup and discount',
      text: 'If an article is marked m% above cost and sold at d% discount, net profit % = m − d − (m × d)/100. This is the master ratio rearranged and is the same successive-percentage rule. For markup 25% and discount 12%: 25 − 12 − 3 = 10%.',
    },
    { t: 'heading', text: 'Worked examples' },
    {
      t: 'examples',
      items: [
        {
          q: 'An article bought for ₹800 is sold for ₹920. Find the profit and profit %.',
          steps: 'Profit = 920 − 800 = 120 → (120/800) × 100',
          a: 'Profit ₹120, profit 15%',
        },
        {
          q: 'A trader sells an item for ₹1,260 at a gain of 5%. Find CP. If another is sold for ₹1,620 at a loss of 10%, find its CP.',
          steps: 'CP = 1260 / 1.05 = 1200 → CP = 1620 / 0.9 = 1800',
          a: '₹1,200 and ₹1,800',
        },
        {
          q: 'A shopkeeper marks an article 40% above its cost price and allows 10% discount. Find his net profit %.',
          steps: 'MP/CP = (100 + P)/(100 − D) with MP/CP = 1.4 → 1.4 = (100 + P)/90 → 100 + P = 126',
          a: '26%',
        },
        {
          q: 'A shopkeeper marks goods 25% above cost and gives 12% discount. Find his profit %.',
          steps: 'Multiplier 1.25 × 0.88 = 1.10 (or 25 − 12 − 3 = 10)',
          a: '10%',
        },
        {
          q: 'Find the single discount equal to two successive discounts of 20% and 10%.',
          steps: 'd₁ + d₂ − d₁d₂/100 = 20 + 10 − 200/100 = 28',
          a: '28%',
        },
        {
          q: 'An article is marked at ₹1,000. Three successive discounts of 10%, 20% and 25% are given. Find the final price.',
          steps: '1000 × 0.9 × 0.8 × 0.75 = 1000 × 0.54',
          a: '₹540',
        },
        {
          q: 'A shop offers “Buy 4, get 1 free” on a product. What is the effective discount? What about “Buy 3, get 1 free”?',
          steps: 'y/(x + y) × 100: 1/5 × 100 = 20 → 1/4 × 100 = 25',
          a: '20% and 25%',
        },
        {
          q: 'Two articles are each sold at ₹1,980. One gives 10% gain, the other 10% loss. Find the overall result.',
          steps: 'Net loss % = 10²/100 = 1% → Total loss = 2 × 1980 × 100 / (10000 − 100) = 396000/9900. Check: CP₁ = 1980/1.1 = 1800, CP₂ = 1980/0.9 = 2200, total CP 4000, total SP 3960',
          a: 'Loss of 1%, i.e. ₹40',
        },
        {
          q: 'The cost price of 20 articles equals the selling price of 16 articles. Find the profit %. If the CP of 12 articles equals the SP of 15, find the result.',
          steps: '((m − n)/n) × 100: (20 − 16)/16 × 100 = 25 → (12 − 15)/15 × 100 = −20',
          a: 'Profit 25%; loss 20%',
        },
        {
          q: 'If an article is sold at an 8% loss instead of at a 12% profit, there is ₹400 less. Find CP.',
          steps: 'CP = ΔSP/(x + y) × 100 = 400/(8 + 12) × 100 = 20 × 100',
          a: '₹2,000',
        },
        {
          q: 'Selling at 15% profit instead of 10% profit brings ₹150 more. Find CP.',
          steps: 'Both profits → |x − y| = 5 → 150/5 × 100',
          a: '₹3,000',
        },
        {
          q: 'A dealer sells at cost price but uses a 900 g weight for 1 kg. Find his gain %. If he also marks the price 10% above cost, find his overall profit %.',
          steps: 'Gain = (1000 − 900)/900 × 100 = 11 1/9 % → Multiplier = 1.1 × 1000/900 = 11/9 → (11/9 − 1) × 100',
          a: '11 1/9 %; then 22 2/9 %',
        },
        {
          q: 'A trader sells 1/2 of his stock at 10% profit, 1/4 at 20% profit and the remaining 1/4 at 4% loss. Find the overall profit %.',
          steps: '(1/2) × 10 + (1/4) × 20 + (1/4) × (−4) = 5 + 5 − 1',
          a: '9% profit',
        },
        {
          q: 'A man sells two items at 10% and 20% profit. In what ratio must the cost prices be mixed to get an overall profit of 16%?',
          steps: 'CP₁ : CP₂ = (P₂ − P_net)/(P_net − P₁) = (20 − 16)/(16 − 10) = 4/6',
          a: '2 : 3',
        },
      ],
    },
  ],
  practice: [
    { label: 'Percentage of a number', to: '/maths/percentage-of-number' },
    { label: 'Successive percent changes', to: '/maths/successive-percent' },
    { label: 'Percent to ratio', to: '/speed-math/percent-to-ratio' },
    { label: 'Ratios', to: '/speed-math/ratios' },
    { label: 'Quant Question Bank: filter by Profit & Loss', to: '/quant/bank' },
  ],
}

export default doc
