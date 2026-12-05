import type { Block, ExampleItem, StudyDoc } from '../../types'

interface Trick {
  id: string
  title: string
  sutra: string
  bestWhen: string
  idea: string
  examples: ExampleItem[]
}

/** The eleven tricks of the handbook. Every example's question is a plain expression (checked by scripts/verify-study.ts). */
const TRICKS: Trick[] = [
  {
    id: 'squares-near-50',
    title: 'Squares near 50 and 100',
    sutra: 'Yāvadūnam (the deficiency)',
    bestWhen: 'number is within ±10 of 50 or 100',
    idea: 'Let d be the distance from the base. Base 50: n² = (25 + d) | d², where the right part takes two digits. Base 100: n² = (n + d) | d², again two digits on the right (d² up to 99).',
    examples: [
      { q: '53²', steps: '53 = 50 + 3 → (25 + 3) | 3² = 28 | 09', a: '2809' },
      { q: '47²', steps: '47 = 50 − 3 → (25 − 3) | 3² = 22 | 09', a: '2209' },
      { q: '97²', steps: '97 = 100 − 3 → (97 − 3) | 3² = 94 | 09', a: '9409' },
      { q: '104²', steps: '104 = 100 + 4 → (104 + 4) | 4² = 108 | 16', a: '10816' },
      { q: '92²', steps: '92 = 100 − 8 → (92 − 8) | 8² = 84 | 64', a: '8464' },
    ],
  },
  {
    id: 'squares-ending-5',
    title: 'Squares ending in 5',
    sutra: 'Ekādhikena Pūrvena (one more than the previous)',
    bestWhen: 'number ends in 5',
    idea: 'For a number a5, multiply a by (a + 1) and write 25 after it. Works for any length: 125² uses a = 12.',
    examples: [
      { q: '35²', steps: '3 × 4 = 12 | 25', a: '1225' },
      { q: '65²', steps: '6 × 7 = 42 | 25', a: '4225' },
      { q: '85²', steps: '8 × 9 = 72 | 25', a: '7225' },
      { q: '125²', steps: '12 × 13 = 156 | 25', a: '15625' },
      { q: '145²', steps: '14 × 15 = 210 | 25', a: '21025' },
    ],
  },
  {
    id: 'duplex-squares',
    title: 'Squaring any 2-digit number',
    sutra: 'Dvandva-yoga (the duplex)',
    bestWhen: 'any 2-digit number, no base nearby',
    idea: 'For n = ab: n² = a² | 2ab | b². Treat the three parts as 100×, 10× and 1× and add, so carries sort themselves out. No base is needed.',
    examples: [
      { q: '63²', steps: '6² | 2×6×3 | 3² = 36 | 36 | 9 → 3600 + 360 + 9', a: '3969' },
      { q: '78²', steps: '7² | 2×7×8 | 8² = 49 | 112 | 64 → 4900 + 1120 + 64', a: '6084' },
      { q: '47²', steps: '4² | 2×4×7 | 7² = 16 | 56 | 49 → 1600 + 560 + 49', a: '2209' },
      { q: '86²', steps: '8² | 2×8×6 | 6² = 64 | 96 | 36 → 6400 + 960 + 36', a: '7396' },
      { q: '59²', steps: '5² | 2×5×9 | 9² = 25 | 90 | 81 → 2500 + 900 + 81', a: '3481' },
    ],
  },
  {
    id: 'units-add-to-10',
    title: 'Same tens digit, units add to 10',
    sutra: 'Antyayor Daśake’pi (last digits total ten)',
    bestWhen: 'same tens digit, units total 10',
    idea: 'When the tens digits match and the units digits sum to 10: left part = a × (a + 1); right part = the product of the units digits written as two digits.',
    examples: [
      { q: '43 × 47', steps: '4 × 5 = 20 | 3 × 7 = 21', a: '2021' },
      { q: '62 × 68', steps: '6 × 7 = 42 | 2 × 8 = 16', a: '4216' },
      { q: '81 × 89', steps: '8 × 9 = 72 | 1 × 9 = 09', a: '7209' },
      { q: '94 × 96', steps: '9 × 10 = 90 | 4 × 6 = 24', a: '9024' },
      { q: '35 × 35', steps: '3 × 4 = 12 | 5 × 5 = 25', a: '1225' },
    ],
  },
  {
    id: 'times-11',
    title: 'Multiply by 11',
    sutra: 'Antyayor-eva (the ends and the middle)',
    bestWhen: 'one factor is 11',
    idea: 'Write the first digit, then each pair of neighbouring digits added, then the last digit. If any sum is 10 or more, carry the tens to the left.',
    examples: [
      { q: '253 × 11', steps: '2 | 2+5 | 5+3 | 3 = 2 | 7 | 8 | 3', a: '2783' },
      { q: '46 × 11', steps: '4 | 4+6 | 6 = 4 | 10 | 6 → carry the tens', a: '506' },
      { q: '79 × 11', steps: '7 | 7+9 | 9 = 7 | 16 | 9 → carry the tens', a: '869' },
      { q: '347 × 11', steps: '3 | 3+4 | 4+7 | 7 = 3 | 7 | 11 | 7 → carry the tens', a: '3817' },
      { q: '1234 × 11', steps: '1 | 1+2 | 2+3 | 3+4 | 4 = 1 | 3 | 5 | 7 | 4', a: '13574' },
    ],
  },
  {
    id: 'teens-times-teens',
    title: 'Teens × teens (and the 20s)',
    sutra: 'Nikhilam (base 10 and base 20)',
    bestWhen: 'both numbers between 10 and 29',
    idea: 'Base 10: (x + units of y) × 10 + (x − 10)(y − 10). Base 20: (x + excess of y) × 20 + (x − 20)(y − 20).',
    examples: [
      { q: '14 × 16', steps: 'base 10: (14 + 6) = 20 → 200 | 4 × 6 = 24 → 200 + 24', a: '224' },
      { q: '13 × 17', steps: 'base 10: (13 + 7) = 20 → 200 | 3 × 7 = 21 → 200 + 21', a: '221' },
      { q: '18 × 19', steps: 'base 10: (18 + 9) = 27 → 270 | 8 × 9 = 72 → 270 + 72', a: '342' },
      { q: '12 × 15', steps: 'base 10: (12 + 5) = 17 → 170 | 2 × 5 = 10 → 170 + 10', a: '180' },
      { q: '23 × 24', steps: 'base 20: (23 + 4) = 27 → 27 × 20 = 540, plus 3 × 4 = 12', a: '552' },
    ],
  },
  {
    id: 'times-nines',
    title: '× 9, × 99, × 999',
    sutra: 'Ekanyūnena Pūrvena (one less than the previous)',
    bestWhen: 'multiplying by 9, 99, 999',
    idea: 'Multiply by the next power of ten (10, 100, 1000), then subtract the number once: n × 99 = n × 100 − n.',
    examples: [
      { q: '47 × 99', steps: '47 × 100 − 47 = 4700 − 47', a: '4653' },
      { q: '36 × 9', steps: '36 × 10 − 36 = 360 − 36', a: '324' },
      { q: '123 × 99', steps: '123 × 100 − 123 = 12300 − 123', a: '12177' },
      { q: '58 × 999', steps: '58 × 1000 − 58 = 58000 − 58', a: '57942' },
      { q: '215 × 9', steps: '215 × 10 − 215 = 2150 − 215', a: '1935' },
    ],
  },
  {
    id: 'five-25-125',
    title: '× and ÷ by 5, 25, 125',
    sutra: 'Anurūpyena (proportionally)',
    bestWhen: '× or ÷ by 5, 25, 125',
    idea: '5 = 10 ÷ 2, 25 = 100 ÷ 4, 125 = 1000 ÷ 8. To multiply, divide by 2, 4 or 8 and shift the decimal. To divide, do the reverse: multiply by 2, 4 or 8 and shift back.',
    examples: [
      { q: '48 × 5', steps: '× 5 = ÷ 2 then × 10: 48 ÷ 2 = 24 → 240', a: '240' },
      { q: '36 × 25', steps: '× 25 = ÷ 4 then × 100: 36 ÷ 4 = 9 → 900', a: '900' },
      { q: '64 × 125', steps: '× 125 = ÷ 8 then × 1000: 64 ÷ 8 = 8 → 8000', a: '8000' },
      { q: '365 ÷ 5', steps: '÷ 5 = × 2 then ÷ 10: 365 × 2 = 730 → 73', a: '73' },
      { q: '850 ÷ 25', steps: '÷ 25 = × 4 then ÷ 100: 850 × 4 = 3400 → 34', a: '34' },
    ],
  },
  {
    id: 'crosswise',
    title: '2-digit × 2-digit, crosswise',
    sutra: 'Ūrdhva-Tiryagbhyām (vertically and crosswise)',
    bestWhen: 'two 2-digit numbers, nothing special',
    idea: 'For ab × cd: left = a×c; middle = a×d + b×c (cross-multiply and add); right = b×d. Weight them 100, 10 and 1, then add.',
    examples: [
      { q: '23 × 41', steps: '2×4 | 2×1 + 3×4 | 3×1 = 8 | 14 | 3 → 800 + 140 + 3', a: '943' },
      { q: '34 × 52', steps: '3×5 | 3×2 + 4×5 | 4×2 = 15 | 26 | 8 → 1500 + 260 + 8', a: '1768' },
      { q: '57 × 63', steps: '5×6 | 5×3 + 7×6 | 7×3 = 30 | 57 | 21 → 3000 + 570 + 21', a: '3591' },
      { q: '46 × 38', steps: '4×3 | 4×8 + 6×3 | 6×8 = 12 | 50 | 48 → 1200 + 500 + 48', a: '1748' },
      { q: '89 × 72', steps: '8×7 | 8×2 + 9×7 | 9×2 = 56 | 79 | 18 → 5600 + 790 + 18', a: '6408' },
    ],
  },
  {
    id: 'all-from-9',
    title: 'Subtract from 100, 1000 …',
    sutra: 'Nikhilam Navataścaramaṁ Daśataḥ (all from 9, the last from 10)',
    bestWhen: 'subtracting from 100, 1000, 10000',
    idea: 'To subtract from a power of ten, take every digit from 9 and the last non-zero digit from 10. Trailing zeros stay zeros. No borrowing.',
    examples: [
      { q: '100 − 37', steps: '9−3, 10−7 → 63', a: '63' },
      { q: '1000 − 468', steps: '9−4, 9−6, 10−8 → 532', a: '532' },
      { q: '1000 − 250', steps: '9−2, 10−5, 0 → 750', a: '750' },
      { q: '10000 − 3725', steps: '9−3, 9−7, 9−2, 10−5 → 6275', a: '6275' },
      { q: '100000 − 48215', steps: '9−4, 9−8, 9−2, 9−1, 10−5 → 51785', a: '51785' },
    ],
  },
  {
    id: 'compensation',
    title: 'Add and subtract near round numbers',
    sutra: 'Ekanyūnena (round up, then correct)',
    bestWhen: 'one number is just below or above a round number',
    idea: 'Replace the awkward number by the nearby round one, do the easy sum, then fix the small difference (add back if you subtracted too much, and so on).',
    examples: [
      { q: '467 + 198', steps: '467 + 200 − 2 = 667 − 2', a: '665' },
      { q: '834 − 297', steps: '834 − 300 + 3 = 534 + 3', a: '537' },
      { q: '2346 + 999', steps: '2346 + 1000 − 1 = 3346 − 1', a: '3345' },
      { q: '523 − 98', steps: '523 − 100 + 2 = 423 + 2', a: '425' },
      { q: '1250 + 2995', steps: '1250 + 3000 − 5 = 4250 − 5', a: '4245' },
    ],
  },
]

/** Exported so the verification script can check every example against plain arithmetic. */
export const VEDIC_TRICKS = TRICKS

const trickBlocks: Block[] = TRICKS.flatMap((t, i): Block[] => [
  { t: 'heading', text: `Trick ${i + 1}: ${t.title}` },
  { t: 'text', text: `**Sutra:** ${t.sutra}. ${t.idea}` },
  { t: 'examples', items: t.examples },
])

const doc: StudyDoc = {
  id: 'vedic-tricks',
  title: 'Vedic Maths: 11 Calculation Tricks',
  summary: 'Eleven mental-calculation tricks with the classical sutra, the idea in one line and five worked examples each, plus the 5-second digit-sum check.',
  practice: [
    { label: 'Vedic lessons & practice', to: '/maths' },
    { label: 'Multiply Near a Base', to: '/maths/multiply-near-base' },
    { label: 'Tables Practice', to: '/speed-math/tables' },
  ],
  blocks: [
    {
      t: 'text',
      text: 'Each trick has the idea in one line, then worked examples. Every answer here was checked by direct calculation. Use the digit-sum check at the end to verify your own answers in the exam hall.',
    },
    {
      t: 'table',
      title: 'Which trick when',
      head: ['#', 'Trick', 'Classical sutra', 'Best when'],
      rows: TRICKS.map((t, i) => [String(i + 1), t.title, t.sutra, t.bestWhen]),
    },
    ...trickBlocks,
    { t: 'heading', text: 'Check your answer in 5 seconds: the digit-sum test' },
    {
      t: 'bullets',
      items: [
        'Reduce each number to its **digit sum** (keep adding digits until one digit remains; treat 9 as 0). For a × b = c, the digit sum of a times the digit sum of b must reduce to the digit sum of c.',
        '**Example:** 47 × 99 = 4653. Digit sums: 47 → 11 → 2; 99 → 0; the product → 0. And 4653 → 18 → 0. They match.',
        '**Example:** 63² = 3969. 63 → 0, so the square should reduce to 0; 3969 → 27 → 0. They match.',
        'A mismatch means a definite error. A match does not prove the answer right (a swapped digit pair passes), so combine it with a rough estimate.',
      ],
    },
  ],
}

export default doc
