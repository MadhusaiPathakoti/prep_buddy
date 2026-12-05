import type { StudyDoc } from '../../types'

const doc: StudyDoc = {
  id: 'permutations-combinations',
  title: 'Permutations & Combinations',
  summary:
    'Counting rules, nPr and nCr, identities, repeated letters, together / not-together, circular tables, stars and bars, grouping, geometry counts and derangements.',
  blocks: [
    { t: 'heading', text: 'Fundamental counting principles' },
    {
      t: 'formulas',
      rows: [
        { name: 'Product rule (AND)', formula: 'm × n', note: 'Task 1 in m ways and then task 2 in n ways: both in sequence = m × n' },
        { name: 'Addition rule (OR)', formula: 'm + n', note: 'Mutually exclusive events in m or n ways: either one = m + n' },
      ],
    },

    { t: 'heading', text: 'Core formulas' },
    {
      t: 'formulas',
      title: 'Factorials, permutations, combinations',
      rows: [
        { name: 'Factorial', formula: '0! = 1, 1! = 1, n! = n × (n − 1)!' },
        { name: 'Permutation (order matters)', formula: 'nPr = n! / (n − r)!' },
        { name: 'Special permutations', formula: 'nPn = n!, nP0 = 1, nP1 = n' },
        { name: 'Combination (selection only)', formula: 'nCr = n! / (r!(n − r)!) = nPr / r!' },
        { name: 'Special combinations', formula: 'nC0 = nCn = 1, nC1 = n' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Permutation or combination?',
      text: 'Ask: "does swapping two chosen items give a different outcome?" If yes (arranging, forming numbers or words, seating, ranks) use permutation. If no (committee, team, hand of cards, choosing) use combination. Selection first, then arrangement, is nCr × r!.',
    },

    { t: 'heading', text: 'Essential combinatorial identities' },
    {
      t: 'formulas',
      rows: [
        { name: 'Symmetry', formula: 'nCr = nC(n − r)', note: 'e.g. 20C18 = 20C2 = (20 × 19)/2 = 190' },
        { name: 'Pascal’s identity', formula: 'nCr + nC(r − 1) = (n + 1)Cr' },
        { name: 'Sum of all subsets', formula: 'nC0 + nC1 + nC2 + … + nCn = 2ⁿ' },
        { name: 'Selecting at least one object', formula: 'nC1 + nC2 + … + nCn = 2ⁿ − 1' },
        { name: 'Even and odd sums', formula: 'nC0 + nC2 + nC4 + … = nC1 + nC3 + nC5 + … = 2ⁿ⁻¹' },
      ],
    },

    { t: 'heading', text: 'High-frequency arrangement techniques' },
    {
      t: 'formulas',
      rows: [
        {
          name: 'Repeated items',
          formula: 'Ways = n! / (p! × q! × r!)',
          note: 'n objects where p are of one kind, q of a second kind and r of a third',
        },
        {
          name: 'Together (tie / string method)',
          formula: 'Total ways = (n − k + 1)! × k!',
          note: 'k items stay together: treat them as one unit, arrange (n − k + 1) things, then arrange the k inside',
        },
        {
          name: 'Not together (gap method)',
          formula: 'Total ways = m! × (m + 1)Pk',
          note: 'Arrange the m unrestricted items first (m! ways); they leave (m + 1) gaps including both ends; place the k restricted items in different gaps',
        },
        {
          name: '"At least one" shortcut',
          formula: 'Valid cases = Total unrestricted cases − Cases where the condition never happens',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'trap',
      title: 'Together and not-together traps',
      text: 'For "together" never forget the internal arrangement k!. For "no two together" use the **gap method**, not total − together (that works only for exactly 2 items; with 3 or more it also counts cases where just two of them touch). If the restricted items are identical, use (m + 1)Ck for placing them instead of (m + 1)Pk.',
    },

    { t: 'heading', text: 'Circular permutations' },
    {
      t: 'formulas',
      rows: [
        { name: 'Distinct objects in a circle', formula: 'Ways = (n − 1)!', note: 'Clockwise and anticlockwise count as different' },
        {
          name: 'Necklace, garland, keyring',
          formula: 'Ways = (n − 1)! / 2',
          note: 'Clockwise and anticlockwise look the same (turn it over); needs n ≥ 3',
        },
        { name: 'k specific people together at a round table', formula: 'Ways = (n − k)! × k!', note: 'Treat the k as one unit: (n − k + 1) units in a circle give (n − k)!' },
      ],
    },

    { t: 'heading', text: 'Stars and bars (distributing identical objects)' },
    {
      t: 'text',
      text: 'Number of ways to distribute n identical objects among r distinct recipients (equivalently, integer solutions of x₁ + x₂ + … + xᵣ = n).',
    },
    {
      t: 'table',
      head: ['Condition', 'Number of ways'],
      rows: [
        ['Each gets ≥ 0 (non-negative solutions)', '(n + r − 1)C(r − 1)'],
        ['Each gets ≥ 1 (positive solutions)', '(n − 1)C(r − 1)'],
        ['Each gets at least k', 'Give k to everyone first (r × k used), then (n − rk + r − 1)C(r − 1)'],
      ],
      note: 'For "at least k": distribute rk items first, then apply the ≥ 0 formula to the remaining n − rk objects.',
    },

    { t: 'heading', text: 'Division and distribution into groups' },
    {
      t: 'table',
      head: ['Case', 'Formula'],
      rows: [
        ['(m + n) distinct items into two unequal groups of sizes m and n', '(m + n)! / (m! × n!)'],
        ['2m distinct items into two equal groups, groups unnamed', '(2m)! / ((m!)² × 2!)'],
        ['2m distinct items into two equal groups given to 2 distinct people (named)', '(2m)! / (m!)²'],
        ['mp items into p equal groups of m, unnamed', '(mp)! / ((m!)ᵖ × p!)'],
        ['mp items into p equal groups given to p distinct persons', '(mp)! / (m!)ᵖ'],
      ],
      note: 'Unnamed equal groups are divided by p! because the groups are interchangeable.',
    },

    { t: 'heading', text: 'Geometry-based counting' },
    {
      t: 'formulas',
      title: 'Given n points in a plane',
      rows: [
        { name: 'Straight lines (no 3 collinear)', formula: 'nC2' },
        { name: 'Lines when m points are collinear', formula: 'nC2 − mC2 + 1' },
        { name: 'Triangles (no 3 collinear)', formula: 'nC3' },
        { name: 'Triangles when m points are collinear', formula: 'nC3 − mC3' },
        { name: 'Diagonals of an n-sided polygon', formula: 'nC2 − n = n(n − 3)/2' },
        { name: 'Intersection points of n non-parallel, non-concurrent lines (maximum)', formula: 'nC2' },
      ],
    },
    {
      t: 'formulas',
      title: 'An m × n grid (m rows, n columns of unit squares, m ≤ n)',
      rows: [
        { name: 'Rectangles', formula: '(m + 1)C2 × (n + 1)C2 = [m(m + 1)/2] × [n(n + 1)/2]' },
        { name: 'Squares', formula: 'Σ (m − k + 1)(n − k + 1) for k = 1 to m = mn + (m − 1)(n − 1) + …' },
      ],
    },

    { t: 'heading', text: 'Derangements (nobody in their own place)' },
    {
      t: 'formulas',
      rows: [
        { name: 'Derangements of n items', formula: 'Dₙ = n!(1 − 1/1! + 1/2! − 1/3! + … + (−1)ⁿ/n!)' },
        { name: 'Recursion', formula: 'Dₙ = (n − 1)(Dₙ₋₁ + Dₙ₋₂)' },
      ],
    },
    {
      t: 'table',
      title: 'Values to memorise',
      head: ['n', '1', '2', '3', '4', '5', '6'],
      rows: [['Dₙ', '0', '1', '2', '9', '44', '265']],
      note: 'Check with the recursion: D₄ = 3 × (2 + 1) = 9, D₅ = 4 × (9 + 2) = 44, D₆ = 5 × (44 + 9) = 265.',
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Letters and envelopes',
      text: '"All letters go to the wrong envelopes" is Dₙ. "Exactly r letters are correct" is nCr × D(n − r): choose the r that are correct, then derange the rest. For 5 letters with exactly 2 correct: 5C2 × D₃ = 10 × 2 = 20.',
    },

    {
      t: 'examples',
      title: 'Worked examples',
      items: [
        {
          q: 'Find the value of 20C18.',
          steps: '20C18 = 20C2 (symmetry) = (20 × 19) / 2',
          a: '190',
        },
        {
          q: 'In how many ways can the letters of the word MISSISSIPPI be arranged?',
          steps: '11 letters: I × 4, S × 4, P × 2, M × 1 → 11! / (4! × 4! × 2!) = 39916800 / 1152',
          a: '34,650',
        },
        {
          q: 'How many arrangements of the letters of the word BANKING are there?',
          steps: '7 letters with N repeated twice → 7! / 2! = 5040 / 2',
          a: '2,520',
        },
        {
          q: 'How many 3-digit numbers can be formed with distinct digits (0 to 9)?',
          steps: 'Hundreds digit: 9 choices (not 0); tens: 9 (any digit except the one used, 0 allowed); units: 8 → 9 × 9 × 8',
          a: '648',
        },
        {
          q: 'How many 3-digit even numbers can be formed from the digits 1, 2, 3, 4, 5 with no repetition?',
          steps: 'Units digit must be 2 or 4: 2 ways. Then the other two places from the remaining 4 digits: 4 × 3 = 12 → 2 × 12',
          a: '24',
        },
        {
          q: '5 boys and 3 girls stand in a row. In how many ways can they stand if the 3 girls are always together?',
          steps: 'Girls as one block: (8 − 3 + 1)! = 6! = 720 → girls inside: 3! = 6 → 720 × 6',
          a: '4,320',
        },
        {
          q: 'In how many ways can the letters of LOGARITHM be arranged so that the vowels are together?',
          steps: '9 letters, 3 vowels (O, A, I) → (9 − 3 + 1)! × 3! = 7! × 6 = 5040 × 6',
          a: '30,240',
        },
        {
          q: 'In how many ways can 5 boys and 3 girls stand in a row so that no two girls are together?',
          steps: 'Boys: 5! = 120 → 6 gaps → girls: 6P3 = 6 × 5 × 4 = 120 → 120 × 120',
          a: '14,400',
        },
        {
          q: 'In how many ways can the letters of the word DAUGHTER be arranged so that no two vowels are together?',
          steps: 'Consonants D, G, H, T, R: 5! = 120 → 6 gaps → vowels A, U, E in them: 6P3 = 120 → 120 × 120',
          a: '14,400',
        },
        {
          q: 'A committee of 5 is to be formed from 6 men and 4 women. How many committees have at least 2 women?',
          steps: 'Total = 10C5 = 252. Subtract 0 women: 6C5 = 6; subtract 1 woman: 4C1 × 6C4 = 4 × 15 = 60 → 252 − 6 − 60',
          a: '186 (and with at least 1 woman: 252 − 6 = 246)',
        },
        {
          q: 'In how many ways can 8 people sit around a round table? How many if two particular people must sit together?',
          steps: 'All: (8 − 1)! = 5040. Together: (8 − 2)! × 2! = 720 × 2',
          a: '5,040 and 1,440',
        },
        {
          q: 'How many different necklaces can be made from 6 distinct beads?',
          steps: '(6 − 1)! / 2 = 120 / 2',
          a: '60',
        },
        {
          q: 'In how many ways can 10 identical toys be given to 4 children if (a) any child may get none, (b) each gets at least 1, (c) each gets at least 2?',
          steps: '(a) (10 + 4 − 1)C3 = 13C3 = 286. (b) (10 − 1)C3 = 9C3 = 84. (c) give 2 each (8 used), 2 left → (2 + 3)C3 = 5C3 = 10',
          a: '(a) 286, (b) 84, (c) 10',
        },
        {
          q: 'In how many ways can 12 distinct books be divided into 3 equal groups (a) unnamed, (b) given to 3 different students?',
          steps: '(a) 12! / ((4!)³ × 3!) = 479001600 / 82944 = 5775. (b) 12! / (4!)³ = 34650',
          a: '(a) 5,775, (b) 34,650',
        },
        {
          q: '12 points lie in a plane, 5 of them on one straight line and no other 3 collinear. How many lines and how many triangles can be formed?',
          steps: 'Lines = 12C2 − 5C2 + 1 = 66 − 10 + 1 = 57. Triangles = 12C3 − 5C3 = 220 − 10 = 210',
          a: '57 lines, 210 triangles',
        },
        {
          q: 'How many diagonals does a decagon (10 sides) have?',
          steps: 'n(n − 3)/2 = 10 × 7 / 2 (or 10C2 − 10 = 45 − 10)',
          a: '35',
        },
        {
          q: 'How many rectangles and how many squares are there on an 8 × 8 chessboard?',
          steps: 'Rectangles = 9C2 × 9C2 = 36 × 36 = 1296. Squares = 8² + 7² + … + 1² = 204',
          a: '1,296 rectangles and 204 squares',
        },
        {
          q: '5 letters are to be put in 5 addressed envelopes. In how many ways can all of them go into the wrong envelopes?',
          steps: 'D₅ = 4 × (D₄ + D₃) = 4 × (9 + 2)',
          a: '44',
        },
      ],
    },
  ],
  practice: [
    { label: 'Factor pairs drill', to: '/maths/factor-pairs' },
    { label: 'Powers speed drills', to: '/speed-math/powers' },
    { label: 'Quant Question Bank (filter by Permutation & Combination)', to: '/quant/bank' },
  ],
}

export default doc
