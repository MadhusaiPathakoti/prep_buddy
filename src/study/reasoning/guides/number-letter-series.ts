import type { StudyDoc } from '../../types'

const doc: StudyDoc = {
  id: 'number-letter-series',
  title: 'Number & Letter Series',
  summary:
    'A series follows a hidden rule. Find the next term (3, 6, 12, 24, ?) or spot the wrong term (2, 5, 10, 17, 26, 36, 50), in numbers or in letters. Every question comes back with its rule.',
  practice: [{ label: 'Play Number & Letter Series', to: '/reasoning/number-letter-series' }],
  blocks: [
    { t: 'heading', text: 'How the game works' },
    {
      t: 'bullets',
      title: 'What you are shown',
      items: [
        '**Find the next term:** six numbers (or five letter terms) and a "?", with five options.',
        '**Find the wrong term:** seven numbers (or six letter terms) in which exactly one term breaks the rule; the options are five of the terms shown and you pick the odd one out. The first two terms are never the wrong one, so the rule stays recoverable.',
        'A letter term is one letter or a pair of letters (like BZ). Letters are read as positions, A = 1 to Z = 26.',
        'Afterwards each question is reviewed with the rule behind it, e.g. "Add 1², then 2², then 3² ..." and the next term or the correct value of the wrong term.',
      ],
    },
    {
      t: 'bullets',
      title: 'Settings',
      items: [
        '**Series type:** Numbers & letters, Number series, or Letter series.',
        '**Question type:** Next & wrong term, Find the next term, or Find the wrong term.',
        '**Number series by level.** Easy: steady steps (add / subtract the same number), ×2 or ×3, squares of consecutive numbers, differences that grow by a fixed amount. Medium: n² ± 1 to 3, cubes, ×2 or ×3 then ± a number, two interleaved series, consecutive primes. Hard: n² ± n, n³ ± n, n³ + n², ×1 + 1 then ×2 + 2 then ×3 + 3 ..., each term the sum of the previous two (± a constant), alternately ×2 and + a number, adding 1², 2², 3² ..., adding the primes 2, 3, 5, 7 ....',
        '**Letter series by level.** Easy: move 1 to 4 letters forward or backward each time, or two interleaved series (one forward, one backward). Medium: gaps that grow by 1, or two interleaved series both moving forward. Hard: letter pairs (each letter of the pair moves its own way), or alternately move forward then backward.',
        '**Difficulty:** Easy, Medium, Hard or Mixed. Number of questions: 10, 15, 20 or 30.',
      ],
    },

    { t: 'heading', text: 'Shortcuts & tips' },
    {
      t: 'bullets',
      title: 'The order to try (the game\'s own hint)',
      items: [
        '**Differences first.** Subtract each term from the next. Same difference: arithmetic series. Differences themselves forming a pattern (growing by a fixed amount, squares, primes): go one level deeper.',
        '**Then ratios.** If each term is about 2 or 3 times the last, test × a, then × a + b or × a − b.',
        '**Then squares and cubes.** Terms close to squares (n² ± c) or cubes (n³ ± n) are easy to spot if you know the tables below.',
        '**Still stuck?** Look at alternate terms (odd places and even places separately): an interleaved series often hides there. Then try "sum of the previous two".',
      ],
    },
    {
      t: 'bullets',
      title: 'Letter series',
      items: [
        '**Convert letters to positions** (A = 1 ... Z = 26) and look at the gaps, exactly as for numbers.',
        'For a pair of letters, treat the first letters as one series and the second letters as another.',
        'Positions wrap nowhere in this game: a term never goes below A or above Z.',
      ],
    },
    {
      t: 'bullets',
      title: 'Wrong-term questions',
      items: [
        '**Find the rule from the terms that agree with each other**; the odd one out is the wrong term. The first two terms are never the wrong one in this game, so use them to start.',
        'Check a stretch of three or four neighbouring terms: the wrong term spoils the difference (or ratio) on both its sides, so two consecutive differences look off.',
        'Once you have the rule, compute what that term should be: if your answer is not shown, you have the rule wrong.',
      ],
    },
    {
      t: 'table',
      title: 'Squares, cubes and primes to know',
      head: ['n', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'],
      rows: [
        ['n²', '1', '4', '9', '16', '25', '36', '49', '64', '81', '100'],
        ['n³', '1', '8', '27', '64', '125', '216', '343', '512', '729', '1000'],
      ],
      note: 'Primes: 2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47. Also handy: 11² = 121, 12² = 144, 13² = 169, 14² = 196, 15² = 225.',
    },
    {
      t: 'table',
      title: 'Common patterns at a glance',
      head: ['Pattern', 'Looks like', 'Rule'],
      rows: [
        ['Arithmetic', '5, 9, 13, 17', 'same difference each time'],
        ['Geometric', '3, 6, 12, 24', '× the same number'],
        ['Growing differences', '4, 5, 8, 13, 20', 'differences +1, +3, +5, +7 (grow by 2)'],
        ['n² + c', '10, 17, 26, 37', 'squares of 3, 4, 5, 6 plus 1'],
        ['× a ± b', '3, 7, 15, 31, 63', '× 2 + 1'],
        ['Interleaved', '5, 22, 9, 27, 13, 32', 'odd places +4, even places +5'],
        ['Sum of previous two', '2, 3, 5, 8, 13', 'each term is the sum of the two before (maybe ± 1)'],
        ['×1 + 1, ×2 + 2, ×3 + 3', '2, 3, 8, 27, 112', 'the multiplier and the added number both grow'],
        ['Add squares / primes', '3, 4, 8, 17, 33', 'add 1², 2², 3², 4² ...'],
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Letters: a quick toolkit',
      text: 'Learn EJOTY (E = 5, J = 10, O = 15, T = 20, Y = 25) and you can place any letter in a second. Opposite letters (A with Z, B with Y ...) always add up to 27, so the opposite of the letter at position p is 27 − p.',
    },
    {
      t: 'callout',
      kind: 'trap',
      title: 'Traps built into the options',
      text: 'The game puts the "keep adding the last gap" answer and the "keep applying the last ratio" answer among the options on purpose. If the differences were not constant, adding the last gap is wrong; if the ratio is not constant, multiplying by the last ratio is wrong.',
    },

    { t: 'heading', text: 'Worked examples' },
    {
      t: 'examples',
      items: [
        {
          q: 'Find the next term: 5, 9, 13, 17, 21, ?',
          steps: 'Differences: 4, 4, 4, 4. Arithmetic series, add 4.',
          a: '25',
        },
        {
          q: 'Find the next term: 4, 5, 8, 13, 20, 29, ?',
          steps: 'Differences: 1, 3, 5, 7, 9: the differences grow by 2. The next difference is 11.',
          a: '40 (29 + 11)',
        },
        {
          q: 'Find the next term: 10, 17, 26, 37, 50, 65, ?',
          steps: 'Differences 7, 9, 11, 13, 15: not constant, but each term is one more than a square: 3² + 1, 4² + 1 ... 8² + 1. Next is 9² + 1.',
          a: '82',
        },
        {
          q: 'Find the wrong term: 2, 5, 10, 17, 26, 36, 50',
          steps: 'Each term is n² + 1 for n = 1, 2, 3, 4, 5, 6, 7: 2, 5, 10, 17, 26, 37, 50. The sixth term should be 37, not 36.',
          a: '36',
        },
        {
          q: 'Find the next term: 3, 7, 15, 31, 63, 127, ?',
          steps: 'Ratios are close to 2, so try × 2 + b: 3 × 2 + 1 = 7, 7 × 2 + 1 = 15, 15 × 2 + 1 = 31 ... Rule: × 2 + 1. So 127 × 2 + 1.',
          a: '255',
        },
        {
          q: 'Find the wrong term: 7, 15, 31, 64, 127',
          steps: 'Rule × 2 + 1: 7 → 15 → 31 → 63 → 127. The fourth term should be 63; 64 is wrong (a square is not the rule).',
          a: '64',
        },
        {
          q: 'Find the next term: 5, 22, 9, 27, 13, 32, 17, ?',
          steps: 'The pattern is not steady, so split by place. Odd places: 5, 9, 13, 17 (+4). Even places: 22, 27, 32 (+5), so the next even-place term is 37.',
          a: '37',
        },
        {
          q: 'Find the next term: 2, 4, 7, 12, 20, 33, ?',
          steps: 'Differences: 2, 3, 5, 8, 13: they are Fibonacci-like. Equivalently each term is the sum of the previous two plus 1: 2 + 4 + 1 = 7, 4 + 7 + 1 = 12 ... 20 + 33 + 1.',
          a: '54',
        },
        {
          q: 'Find the next term: 2, 3, 8, 27, 112, ?',
          steps: '× 1 + 1 = 3; × 2 + 2 = 8; × 3 + 3 = 27; × 4 + 4 = 112; so the next is × 5 + 5.',
          a: '565',
        },
        {
          q: 'Find the next term: 3, 4, 8, 17, 33, 58, ?',
          steps: 'Differences: 1, 4, 9, 16, 25 are the squares 1², 2², 3², 4², 5². The next difference is 6² = 36.',
          a: '94 (58 + 36)',
        },
        {
          q: 'Find the next term: 5, 7, 10, 15, 22, 33, ?',
          steps: 'Differences: 2, 3, 5, 7, 11 are consecutive primes. The next prime is 13.',
          a: '46 (33 + 13)',
        },
        {
          q: 'Find the next term (letters): C, F, I, L, O, ?',
          steps: 'Positions: 3, 6, 9, 12, 15. Move 3 letters forward each time. 15 + 3 = 18.',
          a: 'R',
        },
        {
          q: 'Find the next term (letters): D, Y, E, W, F, U, ?',
          steps: 'Positions: 4, 25, 5, 23, 6, 21. Odd places 4, 5, 6 move 1 forward; even places 25, 23, 21 move 2 backward. The next odd-place term is 7.',
          a: 'G',
        },
        {
          q: 'Find the next term (letters): A, C, F, J, O, ?',
          steps: 'Positions: 1, 3, 6, 10, 15. The gaps are 2, 3, 4, 5, so the next gap is 6. 15 + 6 = 21.',
          a: 'U',
        },
        {
          q: 'Find the next term (letter pairs): BZ, DY, FX, HW, ?',
          steps: 'First letters: B, D, F, H move 2 forward, so the next is J. Second letters: Z, Y, X, W move 1 backward, so the next is V.',
          a: 'JV',
        },
        {
          q: 'Find the next term (letters): C, G, E, I, G, ?',
          steps: 'Positions: 3, 7, 5, 9, 7. The moves alternate +4, −2, +4, −2, so the next move is +4. 7 + 4 = 11.',
          a: 'K',
        },
      ],
    },
  ],
}

export default doc
