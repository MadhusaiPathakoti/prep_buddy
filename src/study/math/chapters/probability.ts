import type { StudyDoc } from '../../types'

const doc: StudyDoc = {
  id: 'probability',
  title: 'Probability',
  summary:
    'Definitions, addition and multiplication rules, Bayes, binomial trials and the standard dice, cards, urn and calendar setups that bank exams keep repeating.',
  blocks: [
    { t: 'heading', text: 'Foundations' },
    {
      t: 'formulas',
      title: 'Definitions and properties',
      rows: [
        {
          name: 'Classical probability',
          formula: 'P(A) = n(A) / n(S) = Favourable outcomes / Total possible outcomes',
          note: 'Outcomes must be equally likely',
        },
        { name: 'Range and bounds', formula: '0 ≤ P(A) ≤ 1,  P(∅) = 0,  P(S) = 1' },
        { name: 'Complementary event', formula: "P(A′) = P(Ā) = 1 − P(A)", note: 'Use it whenever “at least one” is asked' },
        {
          name: 'Odds in favour',
          formula: 'If favourable = a and unfavourable = b:  odds in favour of A = a : b,  P(A) = a / (a + b)',
        },
        { name: 'Odds against', formula: 'Odds against A = b : a,  P(Ā) = b / (a + b)' },
      ],
    },
    { t: 'heading', text: 'Addition rules (union of events)' },
    {
      t: 'formulas',
      rows: [
        { name: 'Any two events', formula: 'P(A ∪ B) = P(A) + P(B) − P(A ∩ B)' },
        { name: 'Mutually exclusive (A ∩ B = ∅)', formula: 'P(A ∪ B) = P(A) + P(B)' },
        {
          name: 'Three events',
          formula: 'P(A ∪ B ∪ C) = ΣP(A) − ΣP(A ∩ B) + P(A ∩ B ∩ C)',
          note: 'ΣP(A) is the sum of the three single probabilities; ΣP(A ∩ B) the sum over the three pairs',
        },
        { name: 'De Morgan: neither A nor B', formula: 'P(Ā ∩ B̄) = 1 − P(A ∪ B)' },
        { name: 'De Morgan: at least one does not happen', formula: 'P(Ā ∪ B̄) = 1 − P(A ∩ B)' },
      ],
    },
    { t: 'heading', text: 'Multiplication rules and independence' },
    {
      t: 'formulas',
      rows: [
        { name: 'Conditional probability', formula: 'P(A | B) = P(A ∩ B) / P(B)', note: 'P(B) ≠ 0' },
        {
          name: 'General multiplication theorem',
          formula: 'P(A ∩ B) = P(B) · P(A | B) = P(A) · P(B | A)',
        },
        {
          name: 'Independent events',
          formula: 'P(A | B) = P(A)  ⟹  P(A ∩ B) = P(A) · P(B)',
          note: 'One event happening does not change the chance of the other',
        },
        {
          name: '“At least one” for independent events',
          formula: 'P(at least one of A₁, A₂, …, Aₙ) = 1 − P(Ā₁) · P(Ā₂) · … · P(Āₙ)',
          note: 'A₁, A₂, …, Aₙ are mutually independent',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'At least one = 1 minus none',
      text: 'Whenever the question says “at least one”, find the chance that none happens (multiply the complements) and subtract from 1. It is almost always shorter than adding the cases.',
    },
    {
      t: 'callout',
      kind: 'trap',
      title: 'Exclusive is not independent',
      text: 'Mutually exclusive events (cannot happen together) use P(A) + P(B). Independent events (do not affect each other) use P(A) × P(B). Two events with non-zero probabilities cannot be both.',
    },
    { t: 'heading', text: 'High-frequency setups' },
    {
      t: 'bullets',
      title: 'Two dice (total outcomes = 6² = 36)',
      items: [
        'The number of ways to get a sum S (2 to 12) forms a symmetric triangle that peaks at 7.',
        'Ways for sum S = 6 − |7 − S|, so P(sum = S) = (6 − |7 − S|) / 36.',
      ],
    },
    {
      t: 'table',
      title: 'Ways to get each sum with two dice',
      head: ['Sum (S)', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'],
      rows: [['Number of ways', '1', '2', '3', '4', '5', '6', '5', '4', '3', '2', '1']],
    },
    {
      t: 'bullets',
      title: 'Three dice (total outcomes = 6³ = 216)',
      items: [
        'The sum ranges from 3 to 18 and peaks at 10 and 11 (27 ways each).',
        'Symmetry rule: ways for sum S = ways for sum (21 − S). For example, ways for 12 = ways for 9 = 25; ways for 3 = ways for 18 = 1.',
      ],
    },
    {
      t: 'bullets',
      title: 'Deck of 52 cards: mental map',
      items: [
        '4 suits of 13 cards: Spades and Clubs (black, 26 cards); Hearts and Diamonds (red, 26 cards).',
        '12 face cards: 4 Kings, 4 Queens, 4 Jacks.',
        '16 honour cards: 4 Aces + 12 face cards.',
        '**With replacement** the events are independent (the denominator stays 52).',
        '**Without replacement** the events are dependent (the denominator shrinks: 52, 51, 50, …).',
      ],
    },
    {
      t: 'formulas',
      title: 'Urn / ball drawing',
      rows: [
        {
          name: 'k white and (r − k) black',
          formula: 'P = [ C(w, k) × C(b, r − k) ] / C(N, r)',
          note: 'Urn has w white and b black balls (N = w + b); r balls drawn together. C(n, k) means n choose k',
        },
      ],
    },
    { t: 'heading', text: 'Bayes’ theorem and total probability' },
    {
      t: 'formulas',
      title: 'Backward (inverse) probability',
      rows: [
        {
          name: 'Theorem of total probability',
          formula: 'P(A) = Σ P(Eᵢ) · P(A | Eᵢ),  i = 1 to n',
          note: 'E₁, …, Eₙ are mutually exclusive and cover every case',
        },
        {
          name: "Bayes' formula",
          formula: 'P(Eₖ | A) = P(Eₖ) · P(A | Eₖ) / Σ P(Eᵢ) · P(A | Eᵢ)',
          note: 'Used to find, e.g., the chance that a defective bolt came from Machine 1',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Bayes as a fraction of a whole',
      text: 'Treat it as a share: (the case you want) ÷ (all the ways the event can happen). Compute each branch P(Eᵢ) × P(A | Eᵢ), then divide the wanted branch by the sum of all branches.',
    },
    { t: 'heading', text: 'Binomial distribution (repeated trials)' },
    {
      t: 'formulas',
      title: 'n independent trials, success p, failure q = 1 − p',
      rows: [
        { name: 'Exactly r successes', formula: 'P(X = r) = ⁿC_r · pʳ · qⁿ⁻ʳ' },
        { name: 'Mean', formula: 'μ = n · p' },
        { name: 'Variance', formula: 'σ² = n · p · q' },
        { name: 'Standard deviation', formula: 'σ = √(n · p · q)' },
      ],
    },
    {
      t: 'callout',
      kind: 'note',
      title: 'Key property',
      text: 'In a binomial distribution the variance is always less than the mean, because q < 1 gives npq < np.',
    },
    { t: 'heading', text: 'Classic problem templates' },
    {
      t: 'formulas',
      title: 'Speaking the truth (two persons A and B)',
      rows: [
        {
          name: 'They contradict each other',
          formula: 'P(A) · P(B̄) + P(Ā) · P(B)',
        },
        {
          name: 'They agree on a statement',
          formula: 'P(A) · P(B) + P(Ā) · P(B̄)',
        },
      ],
    },
    {
      t: 'formulas',
      title: 'Target shooting / problem solving (A, B, C hit with independent probabilities p₁, p₂, p₃)',
      rows: [
        { name: 'Target is hit (at least one hits)', formula: '1 − (1 − p₁)(1 − p₂)(1 − p₃)' },
        {
          name: 'Exactly one hits',
          formula: 'p₁(1 − p₂)(1 − p₃) + (1 − p₁)p₂(1 − p₃) + (1 − p₁)(1 − p₂)p₃',
        },
      ],
    },
    {
      t: 'table',
      title: 'Leap year and calendar shortcuts',
      head: ['Year', 'Extra days', 'Event', 'Probability'],
      rows: [
        ['Non-leap (365 = 52 weeks + 1 day)', '1', '53 Sundays', '1/7'],
        ['Leap (366 = 52 weeks + 2 days)', '2', '53 Sundays', '2/7'],
        ['Leap', '2', '53 Sundays AND 53 Mondays', '1/7'],
        ['Leap', '2', '53 Sundays OR 53 Mondays', '3/7'],
      ],
      note: 'The two extra days of a leap year are one of 7 consecutive pairs: (Sun, Mon), (Mon, Tue), …, (Sat, Sun).',
    },
    {
      t: 'callout',
      kind: 'trap',
      title: 'Replacement and ordering',
      text: 'Read whether cards or balls are drawn with or without replacement. Without replacement, multiply fractions with shrinking numerators and denominators, or use combinations. Mixing the two methods in one question gives wrong answers.',
    },
    { t: 'heading', text: 'Worked examples' },
    {
      t: 'examples',
      items: [
        {
          q: 'Two fair dice are thrown. What is the probability that the sum is 9?',
          steps: 'Ways for sum 9 = 6 − |7 − 9| = 4 → total outcomes 36 → 4/36',
          a: '1/9',
        },
        {
          q: 'Three fair dice are thrown. Find P(sum = 12).',
          steps: 'Ways for 12 = ways for (21 − 12) = 9 → ways for 9 = 25 → total 216',
          a: '25/216',
        },
        {
          q: 'A card is drawn from a pack of 52. Find P(king or heart).',
          steps: 'P(K) = 4/52, P(H) = 13/52, P(K ∩ H) = 1/52 → 4/52 + 13/52 − 1/52 = 16/52',
          a: '4/13',
        },
        {
          q: 'The odds in favour of an event are 3 : 5. Find P(event) and P(not event).',
          steps: 'a = 3, b = 5 → P = 3/(3 + 5) → P(not) = 5/8',
          a: 'P = 3/8, P(not) = 5/8',
        },
        {
          q: 'P(A) = 0.4, P(B) = 0.5, P(A ∩ B) = 0.2. Find P(neither A nor B) and say whether A and B are independent.',
          steps: 'P(A ∪ B) = 0.4 + 0.5 − 0.2 = 0.7 → neither = 1 − 0.7 = 0.3. P(A | B) = 0.2/0.5 = 0.4 = P(A), and 0.4 × 0.5 = 0.2',
          a: 'Neither = 0.3; A and B are independent',
        },
        {
          q: 'An urn has 4 white and 5 black balls. Three balls are drawn together. Find P(2 white and 1 black).',
          steps: '⁴C₂ × ⁵C₁ = 6 × 5 = 30 → ⁹C₃ = 84 → 30/84',
          a: '5/14',
        },
        {
          q: 'Two cards are drawn one after another without replacement. Find P(both are aces).',
          steps: '4/52 × 3/51 = 12/2652',
          a: '1/221',
        },
        {
          q: 'A, B and C can solve a problem with probabilities 1/2, 1/3 and 1/4 independently. Find P(the problem is solved).',
          steps: 'P(none solves) = (1/2)(2/3)(3/4) = 1/4 → 1 − 1/4',
          a: '3/4',
        },
        {
          q: 'For the same A, B and C, find P(exactly one solves it).',
          steps: '(1/2)(2/3)(3/4) + (1/2)(1/3)(3/4) + (1/2)(2/3)(1/4) = 1/4 + 1/8 + 1/12 = 6/24 + 3/24 + 2/24',
          a: '11/24',
        },
        {
          q: 'A speaks the truth 3 times out of 4, B 4 times out of 5. Find P(they contradict each other) and P(they agree).',
          steps: 'Contradict = (3/4)(1/5) + (1/4)(4/5) = 3/20 + 4/20 → Agree = (3/4)(4/5) + (1/4)(1/5) = 12/20 + 1/20',
          a: 'Contradict 7/20; agree 13/20',
        },
        {
          q: 'Machine 1 makes 60% of the bolts (2% defective); Machine 2 makes 40% (3% defective). A bolt is found defective. Find P(it came from Machine 1).',
          steps: 'Branch 1 = 0.6 × 0.02 = 0.012 → branch 2 = 0.4 × 0.03 = 0.012 → P(defective) = 0.024 → 0.012/0.024',
          a: '1/2',
        },
        {
          q: 'A fair coin is tossed 5 times. Find P(exactly 3 heads). For 100 tosses, find the mean and standard deviation of the number of heads.',
          steps: '⁵C₃ × (1/2)³ × (1/2)² = 10/32 → n = 100, p = q = 1/2 → μ = 50, σ² = 100 × 1/2 × 1/2 = 25',
          a: '5/16; mean 50, SD 5',
        },
        {
          q: 'A leap year is chosen at random. Find P(53 Sundays or 53 Mondays).',
          steps: 'P(Sun) = 2/7, P(Mon) = 2/7, P(both) = 1/7 → 2/7 + 2/7 − 1/7',
          a: '3/7',
        },
      ],
    },
  ],
  practice: [
    { label: 'Compare fractions (probabilities are fractions)', to: '/maths/compare-fractions' },
    { label: 'Quant Question Bank: filter by Probability', to: '/quant/bank' },
  ],
}

export default doc
