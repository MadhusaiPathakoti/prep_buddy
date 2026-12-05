import type { StudyDoc } from '../../types'

const doc: StudyDoc = {
  id: 'mixture-alligation',
  title: 'Mixture & Alligation',
  summary:
    'The alligation (cross) rule, repeated replacement, mixing vessels, the milkman and water profit shortcut, and how alligation solves profit, interest, speed and average questions.',
  blocks: [
    { t: 'heading', text: 'The core alligation rule' },
    {
      t: 'text',
      text: 'Used to find the ratio in which two ingredients at given prices or concentrations must be mixed to get a mixture at a required mean value.',
    },
    {
      t: 'formulas',
      rows: [
        { name: 'Alligation rule', formula: 'Q_cheaper/Q_dearer = (d − m)/(m − c)' },
        { name: 'c', formula: 'price or concentration of the cheaper ingredient' },
        { name: 'd', formula: 'price or concentration of the dearer ingredient' },
        { name: 'm', formula: 'mean price or desired concentration', note: 'always c < m < d' },
        { name: 'Mean CP from SP of mixture', formula: 'Mean CP = SP of mixture ÷ (1 + Profit%/100)', note: 'convert SP to CP before using alligation' },
      ],
    },
    {
      t: 'text',
      text: 'Cross diagram: write c on the left and d on the right, the mean m in the middle. Subtract diagonally. The right-hand gap (d − m) is the share of the cheaper one, and the left-hand gap (m − c) is the share of the dearer one.',
    },
    {
      t: 'callout',
      kind: 'trap',
      title: 'Rule of consistency',
      text: 'All three values c, d and m must be in the same unit and the same reference frame. If the ingredients are given at cost price but the mixture is given at selling price with a profit, first convert the mixture to its cost price. The cheaper quantity goes with the FAR gap (d − m), which is the commonest slip.',
    },

    { t: 'heading', text: 'Repeated dilution / replacement' },
    {
      t: 'text',
      text: 'A container holds x units of pure liquid A. y units are taken out and replaced by liquid B (for example water). This is repeated n times.',
    },
    {
      t: 'formulas',
      rows: [
        { name: 'Pure A remaining', formula: 'Remaining A = x × (1 − y/x)ⁿ' },
        { name: 'Fraction of A in the mixture', formula: 'A remaining/x = (1 − y/x)ⁿ' },
        { name: 'Finding the original volume x from a final ratio A : B = p : q', formula: '(1 − y/x)ⁿ = p/(p + q)', note: 'then solve for x' },
      ],
    },

    { t: 'heading', text: 'Mixing vessels (fraction method)' },
    {
      t: 'bullets',
      title: 'For vessels with different milk : water ratios',
      items: [
        'Express each vessel by the fraction of one constituent (say milk). Vessel 1 with ratio a₁ : b₁ has milk fraction c = a₁/(a₁ + b₁).',
        'Vessel 2 with ratio a₂ : b₂ has milk fraction d = a₂/(a₂ + b₂).',
        'The required final ratio a_m : b_m has mean milk fraction m = a_m/(a_m + b_m).',
        'Apply the cross-alligation rule to c, d and m to get the volumetric mixing ratio of vessel 1 to vessel 2.',
      ],
    },
    {
      t: 'formulas',
      title: 'Dumping vessels together',
      rows: [
        { name: 'Vessels of volumes V₁, V₂, V₃ with milk fractions f₁, f₂, f₃', formula: 'Final milk concentration = (V₁f₁ + V₂f₂ + V₃f₃)/(V₁ + V₂ + V₃)' },
      ],
    },

    { t: 'heading', text: 'Water added to milk' },
    {
      t: 'formulas',
      title: 'Milkman sells at cost price but gains P% by adding free water',
      rows: [
        { name: 'Water : Milk', formula: 'Quantity of water/Quantity of milk = P/100' },
        { name: 'Percentage of water in the final mixture', formula: 'Water % = P/(100 + P) × 100' },
      ],
    },
    {
      t: 'text',
      text: 'Example: a 25% profit means Water : Milk = 25 : 100 = 1 : 4, so the mixture is 20% water.',
    },

    { t: 'heading', text: 'Withdrawal and addition of a pure component' },
    {
      t: 'text',
      text: 'A mixture of milk and water in the ratio M : W has a volume V removed and replaced by the same volume V of pure water.',
    },
    {
      t: 'formulas',
      rows: [
        { name: 'New milk', formula: 'New milk = Initial milk − V × M/(M + W)', note: 'milk lost with the removed volume' },
        { name: 'Milk ratio (total volume unchanged)', formula: 'New milk/Initial milk = 1 − V/Total volume' },
      ],
    },

    { t: 'heading', text: 'Cross-topic applications of alligation' },
    {
      t: 'text',
      text: 'Alligation works for any weighted average of the form Mean = (w₁A₁ + w₂A₂)/(w₁ + w₂). The ratio it gives is the ratio of the weights w₁ : w₂.',
    },
    {
      t: 'table',
      title: 'What to put in the cross and what ratio you get',
      head: ['Topic', 'Values placed in the alligation (c, d, m)', 'Ratio obtained (w₁ : w₂)'],
      rows: [
        ['Profit & Loss', 'Profit or loss % (profit +, loss −)', 'Ratio of cost prices (CP₁ : CP₂)'],
        ['Simple Interest', 'Interest rate per annum (R₁%, R₂%)', 'Ratio of principal amounts (P₁ : P₂)'],
        ['Speed & Distance', 'Speeds (S₁, S₂) and average speed (S_avg)', 'Ratio of times taken (T₁ : T₂)'],
        ['Averages / Weights', 'Average marks or weights of the two groups', 'Ratio of number of persons (N₁ : N₂)'],
      ],
      note: 'In the speed case the weights are times, not distances. The distance ratio is then S₁T₁ : S₂T₂.',
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Spot an alligation question',
      text: 'Whenever two groups, rates or prices are combined to a given overall average and you need the ratio of the two parts, draw the cross. Negative values are fine (for example a loss of 5% is −5).',
    },

    { t: 'heading', text: 'Worked examples' },
    {
      t: 'examples',
      title: 'Alligation basics',
      items: [
        {
          q: 'In what ratio must rice at ₹30/kg be mixed with rice at ₹45/kg to get a mixture worth ₹35/kg?',
          steps: 'c = 30, d = 45, m = 35 → cheaper : dearer = (45 − 35) : (35 − 30) = 10 : 5',
          a: '2 : 1',
        },
        {
          q: 'Tea at ₹20/kg and ₹25/kg is mixed and the mixture is sold at ₹27.6/kg to earn 20% profit. In what ratio were they mixed?',
          steps: 'Mean CP = 27.6/1.2 = 23 → cheaper : dearer = (25 − 23) : (23 − 20) = 2 : 3',
          a: '2 : 3',
        },
        {
          q: 'Vessel A has milk : water = 2 : 3 and vessel B has 5 : 3. In what ratio should they be mixed to get 1 : 1?',
          steps: 'c = 2/5 = 0.4, d = 5/8 = 0.625, m = 1/2 → A : B = (0.625 − 0.5) : (0.5 − 0.4) = 0.125 : 0.1 = 5 : 4 (check: 5 units of A give 2 milk, 4 units of B give 2.5 milk: 4.5 of 9)',
          a: '5 : 4',
        },
        {
          q: 'Vessels of 10 L, 20 L and 30 L hold milk fractions 1/2, 1/4 and 1/3. They are poured together. Find the fraction of milk.',
          steps: 'Milk = 10 × 1/2 + 20 × 1/4 + 30 × 1/3 = 5 + 5 + 10 = 20 L → total 60 L',
          a: '1/3 (milk is 20 L of 60 L)',
        },
      ],
    },
    {
      t: 'examples',
      title: 'Replacement, water and milk',
      items: [
        {
          q: 'A 40 L vessel is full of pure milk. 4 L is removed and replaced by water, and this is done 3 times in all. How much milk is left?',
          steps: 'Remaining = 40 × (1 − 4/40)³ = 40 × 0.9³ = 40 × 0.729',
          a: '29.16 L',
        },
        {
          q: 'A vessel is full of milk. 10 L is removed and replaced by water, and the process is repeated once more. The milk : water ratio is now 16 : 9. Find the vessel’s capacity.',
          steps: 'Milk fraction = 16/25 → (1 − 10/x)² = 16/25 → 1 − 10/x = 4/5 → x = 50',
          a: '50 L',
        },
        {
          q: 'A milkman sells milk at cost price but still gains 25% by adding water. Find the percentage of water in the mixture.',
          steps: 'Water : Milk = 25 : 100 = 1 : 4 → water % = 25/125 × 100 (check: 4 L milk costs 4, 5 L sold at 5 gives 25% profit)',
          a: '20%',
        },
        {
          q: 'A vessel holds 60 L of milk and water in the ratio 2 : 1. 12 L of the mixture is replaced by water. Find the new ratio of milk to water.',
          steps: 'Initial milk = 40 L → milk removed = 12 × 2/3 = 8 L → new milk 32 L, water 28 L (check: 40 × (1 − 12/60) = 32)',
          a: '8 : 7',
        },
      ],
    },
    {
      t: 'examples',
      title: 'Alligation in other topics',
      items: [
        {
          q: 'A trader sells part of his goods at 10% profit and the rest at 20% profit, gaining 16% overall. Find the ratio of the cost prices of the two parts.',
          steps: 'c = 10, d = 20, m = 16 → (20 − 16) : (16 − 10) = 4 : 6',
          a: '2 : 3',
        },
        {
          q: '₹12000 is invested in two parts at 6% and 10% simple interest and earns 9% on the whole. Find each part.',
          steps: 'P₁ : P₂ = (10 − 9) : (9 − 6) = 1 : 3 → ₹3000 and ₹9000 (check: 180 + 900 = 1080 = 9% of 12000)',
          a: '₹3000 at 6% and ₹9000 at 10%',
        },
        {
          q: 'A car travels partly at 40 km/h and partly at 60 km/h with an average speed of 48 km/h. Find the ratio of times and distances.',
          steps: 'T₁ : T₂ = (60 − 48) : (48 − 40) = 12 : 8 = 3 : 2 → distances 40 × 3 : 60 × 2 = 120 : 120',
          a: 'Times 3 : 2, distances 1 : 1',
        },
        {
          q: 'Boys average 70 marks, girls average 80 and the class average is 76. Find the ratio of boys to girls.',
          steps: 'Boys : girls = (80 − 76) : (76 − 70) = 4 : 6',
          a: '2 : 3',
        },
      ],
    },
  ],
  practice: [
    { label: 'Mixtures & Alligation game', to: '/maths/arithmetic/mixtures-alligation' },
    { label: 'Ratios (speed maths)', to: '/speed-math/ratios' },
    { label: 'Percent to Ratio (speed maths)', to: '/speed-math/percent-to-ratio' },
    { label: 'Quant Question Bank (filter by topic)', to: '/quant/bank' },
  ],
}

export default doc
