import type { Block, StudyDoc } from '../../types'

/** n and n² (or n³) laid out as `sets` side-by-side column pairs of `per` rows. */
function powerTable(title: string, upto: number, per: number, pow: 2 | 3): Block {
  const sets = Math.ceil(upto / per)
  const head: string[] = []
  for (let s = 0; s < sets; s++) head.push('n', pow === 2 ? 'n²' : 'n³')
  const rows: string[][] = []
  for (let r = 0; r < per; r++) {
    const row: string[] = []
    for (let s = 0; s < sets; s++) {
      const n = s * per + r + 1
      row.push(String(n), String(n ** pow))
    }
    rows.push(row)
  }
  return { t: 'table', title, head, rows }
}

const doc: StudyDoc = {
  id: 'squares-cubes',
  title: 'Squares 1–100 & Cubes 1–30',
  summary: 'Every square to 100 and every cube to 30, with the last-digit rules and the shortcuts for finding square and cube roots.',
  practice: [
    { label: 'Squares & Cubes', to: '/speed-math/squares-cubes' },
    { label: 'Square & Cube Roots', to: '/maths/square-cube-roots' },
    { label: 'Approximation', to: '/maths/approximation' },
    { label: 'Quadratic Equations', to: '/maths/quadratic-equations' },
  ],
  blocks: [
    { t: 'heading', text: 'Squares from 1 to 100' },
    { t: 'text', text: 'Learn these cold: they drive Approximation, Number Series, Quadratic Equations, Simplification and Geometry.' },
    powerTable('Squares n²', 100, 20, 2),
    { t: 'heading', text: 'Cubes from 1 to 30' },
    powerTable('Cubes n³', 30, 10, 3),
    { t: 'heading', text: 'Last-digit rules' },
    {
      t: 'table',
      title: 'Last digit of a square and of a cube',
      head: ['Number ends in', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9'],
      rows: [
        ['Its square ends in', '0', '1', '4', '9', '6', '5', '6', '9', '4', '1'],
        ['Its cube ends in', '0', '1', '8', '7', '4', '5', '6', '3', '2', '9'],
      ],
      note: 'A perfect square ends only in **0, 1, 4, 5, 6 or 9**. A number ending in 2, 3, 7 or 8 can never be a perfect square. In cubes, 0, 1, 4, 5, 6 and 9 keep their last digit; the other four swap: 2 ↔ 8 and 3 ↔ 7.',
    },
    { t: 'heading', text: 'Squaring shortcuts' },
    {
      t: 'formulas',
      rows: [
        { name: 'Numbers ending in 5', formula: '(N5)² = N × (N + 1) | 25', note: '65² = 6 × 7 | 25 = 4225' },
        { name: 'Near 50', formula: '(50 + x)² = (25 + x) | x²', note: 'write x² in two digits; for 50 − x use (25 − x)' },
        { name: 'Step from the previous square', formula: 'n² = (n − 1)² + 2n − 1' },
        { name: 'Step to the next cube', formula: '(n + 1)³ = n³ + 3n² + 3n + 1' },
      ],
    },
    {
      t: 'examples',
      items: [
        { q: '85²', steps: '8 × 9 = 72 | 25', a: '7225' },
        { q: '54²', steps: '(25 + 4) | 4² = 29 | 16', a: '2916' },
        { q: '46²', steps: '(25 − 4) | 4² = 21 | 16', a: '2116' },
        { q: '76²', steps: '75² + 2 × 76 − 1 = 5625 + 151', a: '5776' },
        { q: '31³', steps: '30³ + 3 × 30² + 3 × 30 + 1 = 27000 + 2700 + 90 + 1', a: '29791' },
      ],
    },
    { t: 'heading', text: 'Finding roots fast' },
    {
      t: 'bullets',
      title: 'Square roots of perfect squares',
      items: [
        'The last digit of the square gives the possible last digits of the root: ends in **1** → root ends in 1 or 9; **4** → 2 or 8; **9** → 3 or 7; **6** → 4 or 6; **5** → 5; **0** → 0.',
        'Cover the last two digits. The leading part sits between two squares; the smaller root is the **tens digit**.',
        'To choose between the two possible units digits, compare the leading part with (tens digit) × (tens digit + 1). If it is **at least** that product, take the larger unit digit; otherwise the smaller.',
      ],
    },
    {
      t: 'examples',
      title: 'Square-root examples',
      items: [
        { q: '√2209', steps: 'ends in 9 → root ends in 3 or 7. Leading 22 lies between 4² = 16 and 5² = 25 → tens digit 4. 22 ≥ 4 × 5 = 20 → take the larger unit digit 7.', a: '47' },
        { q: '√5476', steps: 'ends in 6 → 4 or 6. Leading 54 lies between 7² = 49 and 8² = 64 → tens 7. 54 ≥ 7 × 8 = 56? No, 54 < 56 → smaller unit digit 4.', a: '74' },
      ],
    },
    {
      t: 'bullets',
      title: 'Cube roots of perfect cubes (up to 6 digits)',
      items: [
        'The last digit of the cube fixes the last digit of the root: 1→1, 2→8, 3→7, 4→4, 5→5, 6→6, 7→3, 8→2, 9→9, 0→0.',
        'Cover the last three digits. The leading group sits between two cubes; the **smaller** root is the tens digit.',
      ],
    },
    {
      t: 'examples',
      title: 'Cube-root example',
      items: [{ q: '∛59319', steps: 'ends in 9 → unit digit 9. Leading 59 lies between 3³ = 27 and 4³ = 64 → tens digit 3.', a: '39' }],
    },
  ],
}

export default doc
