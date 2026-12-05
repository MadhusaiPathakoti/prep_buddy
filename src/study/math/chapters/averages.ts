import type { StudyDoc } from '../../types'

const doc: StudyDoc = {
  id: 'averages',
  title: 'Averages',
  summary:
    'Average and sum identity, AP and consecutive-number shortcuts, the deviation method, inclusion/exclusion/replacement, weighted averages, overlap and missing items, cricket averages and error correction.',
  blocks: [
    { t: 'heading', text: 'Core definition and sum identity' },
    {
      t: 'formulas',
      rows: [
        { name: 'Average', formula: 'A = Sum of all observations (S) ÷ Number of observations (n)' },
        { name: 'Sum', formula: 'S = A × n' },
        { name: 'Uniform change property', formula: 'A ± k, A × k or A ÷ k', note: 'if every observation is increased, decreased, multiplied or divided by k, the average changes the same way' },
      ],
    },

    { t: 'heading', text: 'Arithmetic progressions and consecutive numbers' },
    {
      t: 'text',
      text: 'For any symmetric sequence or AP with common difference d: **Average = (First term + Last term)/2 = the exact middle term.**',
    },
    {
      t: 'bullets',
      items: [
        'If n is odd, the average is the single central term at position (n + 1)/2.',
        'If n is even, the average is the mean of the two central terms.',
      ],
    },
    {
      t: 'formulas',
      title: 'Standard direct formulas',
      rows: [
        { name: 'First n natural numbers', formula: 'Average = (n + 1)/2' },
        { name: 'First n even numbers', formula: 'Average = n + 1' },
        { name: 'First n odd numbers', formula: 'Average = n' },
        { name: 'Squares of first n natural numbers', formula: 'Average = (n + 1)(2n + 1)/6' },
        { name: 'Cubes of first n natural numbers', formula: 'Average = n(n + 1)²/4' },
      ],
    },
    {
      t: 'formulas',
      title: 'Related sums (handy for the above)',
      rows: [
        { name: 'Sum of first n natural numbers', formula: 'n(n + 1)/2' },
        { name: 'Sum of first n even numbers', formula: 'n(n + 1)' },
        { name: 'Sum of first n odd numbers', formula: 'n²' },
        { name: 'First n multiples of k', formula: 'Average = k(n + 1)/2' },
      ],
    },

    { t: 'heading', text: 'Deviation method (net deviation = 0)' },
    {
      t: 'formulas',
      rows: [
        { name: 'True average', formula: 'A = A_assumed + Σ(xᵢ − A_assumed)/n', note: 'pick an assumed mean close to the numbers' },
        { name: 'Fundamental law', formula: 'Σ(xᵢ − A) = 0', note: 'deviations from the actual mean always cancel' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Avoid big sums',
      text: 'For numbers clustered near 100, 500 and so on, pick the round number as the assumed mean, add up the small plus and minus deviations, and divide by n. It is faster and much less error-prone than adding the originals.',
    },

    { t: 'heading', text: 'Inclusion, exclusion and replacement' },
    {
      t: 'text',
      text: 'Let the initial number of items be n, the old average A_old, and the change in average ΔA (+ for an increase, − for a decrease).',
    },
    {
      t: 'formulas',
      rows: [
        { name: 'One joins (inclusion)', formula: 'New entrant = A_old + (n + 1) × ΔA' },
        { name: 'One leaves (exclusion)', formula: 'Departing person = A_old − (n − 1) × ΔA' },
        { name: 'One replaces another (count stays n)', formula: 'New − Old = n × ΔA', note: 'so New value = Replaced value + n × ΔA' },
      ],
    },
    {
      t: 'callout',
      kind: 'trap',
      title: 'Signs and counts',
      text: 'For a joiner use (n + 1), the new count. For a leaver use (n − 1), the new count. Keep ΔA signed: if the average falls when someone leaves, ΔA is negative, so the leaver’s value is ABOVE the old average.',
    },

    { t: 'heading', text: 'Weighted averages' },
    {
      t: 'formulas',
      title: 'Groups of sizes n₁ … n_k with averages A₁ … A_k',
      rows: [
        { name: 'Combined average', formula: 'A_combined = (n₁A₁ + n₂A₂ + … + n_kA_k)/(n₁ + n₂ + … + n_k)' },
        { name: 'Two groups (alligation link)', formula: 'n₁/n₂ = (A₂ − A_combined)/(A_combined − A₁)', note: 'you need only the ratio of group sizes' },
      ],
    },

    { t: 'heading', text: 'Overlapping and missing items' },
    {
      t: 'formulas',
      title: 'Given the average of N items is A',
      rows: [
        { name: 'Overlapping case (first p and last q with p + q = N + 1)', formula: 'Overlapping middle term = (Sum of first p) + (Sum of last q) − (N × A)' },
        { name: 'Missing case (first p and last q with p + q = N − 1)', formula: 'Excluded middle term = (N × A) − [(Sum of first p) + (Sum of last q)]' },
      ],
    },

    { t: 'heading', text: 'Batting and bowling averages' },
    {
      t: 'formulas',
      rows: [
        { name: 'Batting average', formula: 'Total runs scored ÷ Number of times dismissed', note: 'not total innings played, if there are not-out innings' },
        { name: 'After the nth innings of R runs raises the average by x: new average', formula: 'R − (n − 1) × x' },
        { name: 'Same situation: old average', formula: 'R − n × x' },
        { name: 'Bowling average', formula: 'Total runs conceded ÷ Total wickets taken', note: 'a decrease means improved performance' },
      ],
    },
    {
      t: 'text',
      text: 'Bowler-improvement questions are alligation questions: put the old bowling average and the last-match average on the outside and the new average in the middle. The ratio you get is **old wickets : wickets in the last match**.',
    },

    { t: 'heading', text: 'Error correction (misread data)' },
    {
      t: 'formulas',
      rows: [
        { name: 'One wrong value', formula: 'Correct average = Wrong average + (Correct value − Wrong value)/n' },
        { name: 'Several wrong values', formula: 'Correct average = Wrong average + (Σ Correct − Σ Incorrect)/n' },
      ],
    },

    { t: 'heading', text: 'Worked examples' },
    {
      t: 'examples',
      title: 'Formulas and consecutive numbers',
      items: [
        {
          q: 'Find the average of the first 20 even numbers, the first 15 odd numbers, and the squares of the first 10 natural numbers.',
          steps: 'Even: n + 1 = 21 → Odd: n = 15 → Squares: (11 × 21)/6 = 231/6',
          a: '21, 15 and 38.5',
        },
        {
          q: 'Find the average of the cubes of the first 5 natural numbers.',
          steps: 'n(n + 1)²/4 = 5 × 36/4 (check: 1 + 8 + 27 + 64 + 125 = 225, 225/5 = 45)',
          a: '45',
        },
        {
          q: 'The average of five consecutive numbers is 30. Write them down.',
          steps: 'Odd count, so 30 is the middle term',
          a: '28, 29, 30, 31, 32',
        },
        {
          q: 'The average of 5 numbers is 12. Each is multiplied by 3 and then 4 is added. Find the new average.',
          steps: 'Uniform change property: 12 × 3 + 4',
          a: '40',
        },
        {
          q: 'Find the average of 38, 42, 45, 47 and 43 using the deviation method.',
          steps: 'Assume 45 → deviations −7, −3, 0, +2, −2 → sum −10 → 45 − 10/5 (check: 215/5 = 43)',
          a: '43',
        },
      ],
    },
    {
      t: 'examples',
      title: 'Inclusion, exclusion, replacement and weighted average',
      items: [
        {
          q: 'The average age of 11 players is 25. When a new player joins, the average rises by 1. Find the new player’s age.',
          steps: 'A_old + (n + 1) × ΔA = 25 + 12 × 1 (check: (275 + 37)/12 = 26)',
          a: '37 years',
        },
        {
          q: 'The average of 12 persons is 30. When one person leaves, the average becomes 28. Find the age of the person who left.',
          steps: 'ΔA = −2 → A_old − (n − 1) × ΔA = 30 − 11 × (−2) (check: (360 − 52)/11 = 28)',
          a: '52 years',
        },
        {
          q: 'The average weight of 8 men rises by 2.5 kg when a man weighing 65 kg is replaced by a new man. Find the new man’s weight.',
          steps: 'New = Old + n × ΔA = 65 + 8 × 2.5',
          a: '85 kg',
        },
        {
          q: 'Class A has 30 students averaging 60 and class B has 20 students averaging 70. Find the combined average, and the ratio of sizes by alligation.',
          steps: '(30 × 60 + 20 × 70)/50 = 3200/50 = 64 → n₁ : n₂ = (70 − 64) : (64 − 60) = 6 : 4',
          a: 'Average 64; sizes 3 : 2',
        },
      ],
    },
    {
      t: 'examples',
      title: 'Overlap, cricket and error correction',
      items: [
        {
          q: 'The average of 11 numbers is 50. The average of the first 6 is 49 and of the last 6 is 52. Find the 6th number.',
          steps: 'p + q = 12 = N + 1 → overlap = 6 × 49 + 6 × 52 − 11 × 50 = 294 + 312 − 550',
          a: '56',
        },
        {
          q: 'The average of 10 numbers is 20. The average of the first 4 is 15 and of the last 5 is 22. Find the 5th number.',
          steps: 'p + q = 9 = N − 1 → excluded = 10 × 20 − (4 × 15 + 5 × 22) = 200 − (60 + 110)',
          a: '30',
        },
        {
          q: 'A batsman scores 85 in his 17th innings and raises his average by 3. Find his new and old averages.',
          steps: 'New = R − (n − 1)x = 85 − 16 × 3 = 37 → Old = R − nx = 85 − 17 × 3 = 34 (check: 16 × 34 = 544, 544 + 85 = 629, 629/17 = 37)',
          a: 'New 37, old 34',
        },
        {
          q: 'A bowler’s average is 12.4 runs per wicket. In his last match he takes 5 wickets for 26 runs and his average drops to 12.0. How many wickets had he taken before?',
          steps: 'Last-match average = 26/5 = 5.2 → old wickets : last wickets = (12.0 − 5.2) : (12.4 − 12.0) = 6.8 : 0.4 = 17 : 1 → old = 17 × 5 (check: 85 × 12.4 = 1054, +26 = 1080, 1080/90 = 12)',
          a: '85 wickets',
        },
        {
          q: 'The average of 10 numbers is wrongly taken as 40 because 52 was read as 25. Find the correct average.',
          steps: 'Wrong avg + (correct − wrong)/n = 40 + (52 − 25)/10 = 40 + 2.7',
          a: '42.7',
        },
        {
          q: 'The average of 15 numbers is 30. By mistake 63 was read for 36 and 54 for 45. Find the correct average.',
          steps: 'Σ correct − Σ incorrect = (36 + 45) − (63 + 54) = −36 → 30 − 36/15 = 30 − 2.4',
          a: '27.6',
        },
      ],
    },
  ],
  practice: [
    { label: 'Percentage of a number', to: '/maths/percentage-of-number' },
    { label: 'Successive percent', to: '/maths/successive-percent' },
    { label: 'Ratios (speed maths)', to: '/speed-math/ratios' },
    { label: 'Quant Question Bank (filter by topic)', to: '/quant/bank' },
  ],
}

export default doc
