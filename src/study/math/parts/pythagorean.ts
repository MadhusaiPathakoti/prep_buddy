import type { StudyDoc } from '../../types'

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b))

interface Triplet {
  a: number
  b: number
  c: number
  m: number
  n: number
}

/** Every primitive triplet with hypotenuse up to 100, from Euclid's formula, sorted by hypotenuse. */
function primitives(maxC: number): Triplet[] {
  const out: Triplet[] = []
  for (let m = 2; m * m < maxC; m++) {
    for (let n = 1; n < m; n++) {
      if ((m - n) % 2 === 0 || gcd(m, n) !== 1) continue
      const c = m * m + n * n
      if (c > maxC) continue
      const x = m * m - n * n
      const y = 2 * m * n
      out.push({ a: Math.min(x, y), b: Math.max(x, y), c, m, n })
    }
  }
  return out.sort((p, q) => p.c - q.c)
}

const PRIMS = primitives(100)

/** Exported so scripts/verify-study.ts can re-check every triplet the page prints. */
export const PRIMITIVE_TRIPLETS = PRIMS.map((t) => [t.a, t.b, t.c] as const)

const primRows = PRIMS.map((t) => [`(${t.a}, ${t.b}, ${t.c})`, `${t.m}, ${t.n}`, t.c - t.b === 1 ? 'c − b = 1' : t.c - t.b === 2 ? 'c − b = 2' : '—'])

/** Scaled copies of the four triplets that appear most in exams, up to ×10. */
const FAMILIES: [number, number, number][] = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
  [7, 24, 25],
]
const familyRows = Array.from({ length: 9 }, (_, i) => {
  const k = i + 2
  return [`× ${k}`, ...FAMILIES.map(([a, b, c]) => `(${a * k}, ${b * k}, ${c * k})`)]
})

const euclidRows: string[][] = []
for (let m = 2; m <= 8; m++) {
  for (let n = 1; n < m; n++) {
    if ((m - n) % 2 === 0 || gcd(m, n) !== 1) continue
    const x = m * m - n * n
    const y = 2 * m * n
    const c = m * m + n * n
    euclidRows.push([`${m}, ${n}`, `${m}² − ${n}² = ${x}`, `2 × ${m} × ${n} = ${y}`, `${m}² + ${n}² = ${c}`, `(${Math.min(x, y)}, ${Math.max(x, y)}, ${c})`])
  }
}

const doc: StudyDoc = {
  id: 'pythagorean-triplets',
  title: 'Pythagorean Triplets',
  summary: 'Every primitive triplet up to a hypotenuse of 100, the formulas that generate them, tests for spotting them, and the quick way to find a missing side.',
  practice: [
    { label: 'Pythagorean Triplets game', to: '/speed-math/pythagorean-triplets' },
    { label: 'Square & Cube Roots', to: '/maths/square-cube-roots' },
    { label: 'Squares & Cubes', to: '/speed-math/squares-cubes' },
  ],
  blocks: [
    { t: 'heading', text: 'What a triplet is' },
    {
      t: 'text',
      text: 'Three whole numbers **(a, b, c)** with **a² + b² = c²** form a Pythagorean triplet: the sides of a right-angled triangle, with c the hypotenuse (the longest side). If you know a triplet, you can read off a missing side with no square roots at all. A **primitive** triplet has no common factor, like (3, 4, 5); every other triplet is a whole-number multiple of a primitive one, like (6, 8, 10) = 2 × (3, 4, 5).',
    },
    {
      t: 'formulas',
      rows: [
        { name: 'Pythagoras theorem', formula: 'a² + b² = c²' },
        { name: 'Missing hypotenuse', formula: 'c = √(a² + b²)' },
        { name: 'Missing leg', formula: 'b = √(c² − a²) = √((c − a)(c + a))' },
        { name: 'Scaled triplet', formula: '(ka, kb, kc) is a triplet for any k', note: 'so (3, 4, 5) gives (6, 8, 10), (9, 12, 15), (12, 16, 20) …' },
      ],
    },
    { t: 'heading', text: 'The primitive triplets up to 100' },
    {
      t: 'table',
      title: 'Primitive triplets (hypotenuse ≤ 100)',
      head: ['Triplet (a, b, c)', 'Euclid m, n', 'Pattern'],
      rows: primRows,
      note: 'There are 16 primitive triplets with a hypotenuse of 100 or less. The first four, **(3, 4, 5), (5, 12, 13), (8, 15, 17) and (7, 24, 25)**, plus their multiples, cover almost every exam question.',
    },
    {
      t: 'table',
      title: 'Multiples of the four common triplets',
      head: ['Multiplier', '3-4-5', '5-12-13', '8-15-17', '7-24-25'],
      rows: [['× 1', '(3, 4, 5)', '(5, 12, 13)', '(8, 15, 17)', '(7, 24, 25)'], ...familyRows],
    },
    { t: 'heading', text: 'Making triplets yourself' },
    {
      t: 'formulas',
      title: 'Three recipes',
      rows: [
        { name: "Euclid's formula (m > n)", formula: 'a = m² − n²,  b = 2mn,  c = m² + n²', note: 'primitive when m and n are coprime and one is odd, one is even' },
        { name: 'Starting from an odd number a ≥ 3', formula: '(a, (a² − 1)/2, (a² + 1)/2)', note: 'a = 11 → (11, 60, 61)' },
        { name: 'Starting from an even number a = 2k (k ≥ 2)', formula: '(a, k² − 1, k² + 1)', note: 'a = 12, k = 6 → (12, 35, 37)' },
      ],
    },
    {
      t: 'table',
      title: "Euclid's formula for m up to 8",
      head: ['m, n', 'm² − n²', '2mn', 'm² + n²', 'Triplet'],
      rows: euclidRows,
    },
    { t: 'heading', text: 'Spotting and testing triplets' },
    {
      t: 'bullets',
      items: [
        '**Always one multiple of 3, one of 4 and one of 5** among the three sides. (3, 4, 5) has all three; (5, 12, 13) has 12 (3 and 4) and 5; (8, 15, 17) has 15 (3 and 5) and 8 (4).',
        'In a **primitive** triplet the hypotenuse is odd, exactly one leg is even (and that leg is a multiple of 4), and the hypotenuse ends in 1 more than a multiple of 4: 5, 13, 17, 25, 29, 37, 41 …',
        'The odd and even recipes give triplets where **c − b is 1 or 2**: (3, 4, 5), (5, 12, 13), (7, 24, 25), (9, 40, 41), (11, 60, 61) have c − b = 1; (8, 15, 17), (12, 35, 37) have c − b = 2.',
        '**To test a triangle**: sort the sides, square the two smaller ones and add; compare with the square of the largest. Or divide by a common factor first: (9, 12, 15) ÷ 3 = (3, 4, 5).',
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: '💡 Missing side in 5 seconds',
      text: 'Match the two numbers you are given to a known triplet or a multiple of one. (_, 24, 25) → 7. (15, _, 17) → 8. (_, 12, 13) → 5. (_, 40, 50) → divide by 10 → (4, _, 5) → 3 → 30. When no triplet fits, use **c² − a² = (c − a)(c + a)**: for c = 29, a = 21 → 8 × 50 = 400 → 20.',
    },
    { t: 'heading', text: 'Worked examples' },
    {
      t: 'examples',
      items: [
        { q: 'Fill in the blank: (_, 24, 25).', steps: 'Recognise (7, 24, 25), the 24-25 pair.', a: '7' },
        { q: 'Fill in the blank: (15, 36, _).', steps: '15 and 36 have common factor 3 → (5, 12, 13) × 3 → hypotenuse 13 × 3', a: '39' },
        { q: 'Fill in the blank: (_, 60, 61).', steps: 'c − b = 1 with b even: odd-number recipe, a² = c + b = 121 → a = 11', a: '11' },
        { q: 'Find the missing leg when the hypotenuse is 29 and one leg is 21.', steps: '29² − 21² = (29 − 21)(29 + 21) = 8 × 50 = 400 → √400', a: '20' },
        { q: 'A ladder 26 m long reaches a window 24 m high. How far is its foot from the wall?', steps: '(10, 24, 26) = 2 × (5, 12, 13) → the other leg is 10', a: '10 m' },
        { q: 'A man walks 9 km north, then 12 km east. How far is he from the start?', steps: '(9, 12, _) = 3 × (3, 4, 5) → hypotenuse 15', a: '15 km' },
        { q: 'The diagonals of a rhombus are 16 cm and 30 cm. Find its side.', steps: 'Diagonals bisect at right angles → half-diagonals 8 and 15 → (8, 15, 17)', a: '17 cm' },
        { q: 'Is a triangle with sides 7, 9 and 12 right-angled?', steps: '7² + 9² = 49 + 81 = 130, but 12² = 144', a: 'No' },
        { q: 'A rectangle is 20 cm by 21 cm. Find the diagonal.', steps: '(20, 21, 29) is a primitive triplet', a: '29 cm' },
        { q: 'A chord 48 cm long lies in a circle of radius 25 cm. How far is the chord from the centre?', steps: 'Half the chord is 24 → (7, 24, 25), so the distance is 7', a: '7 cm' },
      ],
    },
    {
      t: 'callout',
      kind: 'trap',
      text: 'The hypotenuse is always the **largest** number. If a puzzle gives the two smaller numbers, add the squares; if it gives the largest and one other, subtract. Mixing these up is the commonest mistake.',
    },
    { t: 'heading', text: 'Where triplets show up' },
    {
      t: 'bullets',
      items: [
        '**Rectangles and squares:** the diagonal. A 5 × 12 rectangle has diagonal 13; a square of side s has diagonal s√2 (no triplet).',
        '**Isosceles triangles:** the height. Sides 13, 13, 10 → half-base 5 → height 12. Sides 10, 10, 12 → half-base 6 → height 8.',
        '**Circles:** distance from the centre to a chord, or the length of a tangent, from the radius and a half-chord.',
        '**Distance and direction:** two perpendicular walks (north then east) form the legs of a right triangle.',
        '**Heights and ropes:** a pole, its support wire and the ground, or a ladder against a wall.',
      ],
    },
  ],
}

export default doc
