import type { StudyDoc } from '../../types'

const doc: StudyDoc = {
  id: 'mensuration',
  title: 'Mensuration',
  summary:
    'Areas and perimeters of 2D shapes, surface areas and volumes of solids, path and ring shortcuts, scaling rules and inscribed figures, with worked bank-exam examples.',
  blocks: [
    { t: 'heading', text: '2D shapes: triangles' },
    {
      t: 'formulas',
      title: 'Any triangle',
      rows: [
        { name: 'General area', formula: 'Area = (1/2) × base × height = (1/2) × a × b × sin C' },
        {
          name: "Heron's formula",
          formula: 'Area = √(s(s − a)(s − b)(s − c))',
          note: 's = (a + b + c) / 2 is the semi-perimeter',
        },
      ],
    },
    {
      t: 'formulas',
      title: 'Equilateral triangle (side a)',
      rows: [
        { name: 'Area', formula: '(√3 / 4) × a²' },
        { name: 'Height', formula: 'h = (√3 / 2) × a' },
        { name: 'Inradius', formula: 'r = a / (2√3) = h / 3' },
        { name: 'Circumradius', formula: 'R = a / √3 = 2h / 3', note: 'So R = 2r' },
      ],
    },
    {
      t: 'formulas',
      title: 'Right-angled triangle (legs a and b, hypotenuse c)',
      rows: [
        { name: 'Pythagoras theorem', formula: 'c² = a² + b²' },
        { name: 'Inradius', formula: 'r = (a + b − c) / 2', note: 'c is the hypotenuse' },
        { name: 'Circumradius', formula: 'R = c / 2', note: 'The circumcentre is the midpoint of the hypotenuse' },
      ],
    },
    { t: 'heading', text: '2D shapes: quadrilaterals' },
    {
      t: 'formulas',
      rows: [
        { name: 'Rectangle (l, b)', formula: 'Area = l × b,  diagonal d = √(l² + b²)' },
        { name: 'Square (side a)', formula: 'Area = a² = d² / 2,  diagonal d = a√2' },
        { name: 'Parallelogram', formula: 'Area = base × height = a × b × sin θ', note: 'a, b are adjacent sides, θ the angle between them' },
        {
          name: 'Rhombus (diagonals d₁, d₂)',
          formula: 'Area = (1/2) × d₁ × d₂,  side a = (1/2) × √(d₁² + d₂²)',
          note: 'Equivalent: 4a² = d₁² + d₂². The diagonals bisect each other at right angles',
        },
        {
          name: 'Trapezium',
          formula: 'Area = (1/2) × (a + b) × h',
          note: 'a, b are the parallel sides, h the distance between them',
        },
      ],
    },
    { t: 'heading', text: '2D shapes: circles and sectors' },
    {
      t: 'formulas',
      rows: [
        { name: 'Circle', formula: 'Area = πr²,  circumference = 2πr' },
        { name: 'Arc length of a sector (angle θ)', formula: 'L = (θ / 360°) × 2πr' },
        { name: 'Area of a sector', formula: 'A = (θ / 360°) × πr² = (1/2) × L × r' },
        { name: 'Ring / annulus', formula: 'Area = π(R² − r²) = π(R − r)(R + r)', note: 'R outer radius, r inner radius' },
      ],
    },
    { t: 'heading', text: 'Pathway shortcuts (rectangular fields)' },
    {
      t: 'formulas',
      title: 'Rectangle of length l and breadth b, path of uniform width w',
      rows: [
        { name: 'Path outside the field', formula: 'Area = 2w(l + b + 2w)' },
        { name: 'Path inside the field', formula: 'Area = 2w(l + b − 2w)' },
        {
          name: 'Two crossroads in the middle',
          formula: 'Area = w(l + b − w)',
          note: 'One road parallel to each side, crossing at the centre; the crossing square is counted once',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Why the path formulas work',
      text: 'The path outside is the 4 side strips plus 4 corner squares of w × w. The corners are why the outside path has + 2w and the inside path has − 2w. For crossroads, subtract the crossing square w² once because both strips cover it.',
    },
    { t: 'heading', text: '3D solids: surface area and volume' },
    {
      t: 'table',
      title: 'Standard solids',
      head: ['Solid', 'LSA / CSA', 'TSA', 'Volume'],
      rows: [
        ['Cube (side a)', '4a²', '6a²', 'a³  (diagonal = a√3)'],
        ['Cuboid (l, b, h)', '2h(l + b)  (area of 4 walls)', '2(lb + bh + hl)', 'l × b × h  (diagonal = √(l² + b² + h²))'],
        ['Cylinder (r, h)', '2πrh', '2πr(h + r)', 'πr²h'],
        ['Cone (r, h, slant l)', 'πrl,  l = √(r² + h²)', 'πr(l + r)', '(1/3)πr²h'],
        ['Sphere (r)', '4πr² (whole surface)', '4πr²', '(4/3)πr³'],
        ['Hemisphere (r)', '2πr²', '3πr²', '(2/3)πr³'],
      ],
      note: 'The hemisphere TSA 3πr² is the curved 2πr² plus the flat circular face πr².',
    },
    {
      t: 'formulas',
      title: 'Prisms and pyramids',
      rows: [
        { name: 'Right prism: LSA', formula: 'Perimeter of base × h' },
        { name: 'Right prism: TSA', formula: 'LSA + 2 × (area of base)' },
        { name: 'Right prism: volume', formula: 'Area of base × h' },
        { name: 'Right pyramid: LSA', formula: '(1/2) × (perimeter of base) × slant height l' },
        { name: 'Right pyramid: TSA', formula: 'LSA + area of base' },
        { name: 'Right pyramid: volume', formula: '(1/3) × (area of base) × h' },
      ],
    },
    {
      t: 'formulas',
      title: 'Frustum of a cone (radii R and r, height h)',
      rows: [
        { name: 'Slant height', formula: 'l = √(h² + (R − r)²)', note: 'Pythagoras theorem on the slanted side' },
        { name: 'Curved surface area', formula: 'CSA = π(R + r) × l' },
        { name: 'Total surface area', formula: 'TSA = π(R + r) × l + πR² + πr²' },
        { name: 'Volume', formula: 'V = (1/3) × π × h × (R² + r² + Rr)' },
      ],
    },
    { t: 'heading', text: 'High-frequency exam shortcuts' },
    {
      t: 'callout',
      kind: 'tip',
      title: 'The 11 rule (option elimination)',
      text: 'Every formula with π brings in 22/7 = (2 × 11)/7. When the answer is a plain number (no π left) and r or h has no 7 in the denominator, the correct option is almost always a multiple of 11. Use it to cross out options, but treat it as a heuristic, not a proof.',
    },
    {
      t: 'formulas',
      title: 'Melting and recasting',
      rows: [
        {
          name: 'Number of small solids',
          formula: 'n = Volume of the larger solid / Volume of one smaller solid',
          note: 'Volume is conserved when a solid is melted and recast',
        },
      ],
    },
    {
      t: 'formulas',
      title: 'Percentage scaling rules',
      rows: [
        {
          name: 'Linear dimensions change by a factor k',
          formula: 'Perimeter ∝ k,  Area ∝ k²,  Volume ∝ k³',
        },
        {
          name: 'Radius of a circle or sphere increases by x%',
          formula: 'Area increase = (2x + x² / 100) %',
          note: 'Same as successive percentage change of x% twice. For volume, apply the change three times',
        },
      ],
    },
    {
      t: 'formulas',
      title: 'Inscribed and circumscribed figures',
      rows: [
        { name: 'Largest circle inside a square of side a', formula: 'r = a / 2' },
        { name: 'Largest square inside a circle of radius r', formula: 'Side = r√2,  area = 2r²', note: 'Diagonal of the square = diameter = 2r' },
        { name: 'Largest sphere inside a cube of side a', formula: 'Diameter = a  ⟹  r = a / 2' },
        { name: 'Largest cube inside a sphere of radius r', formula: 'Body diagonal = 2r  ⟹  side = 2r / √3' },
        { name: 'Largest cone carved out of a cube of side a', formula: 'r = a / 2,  h = a' },
      ],
    },
    {
      t: 'callout',
      kind: 'trap',
      title: 'Common slips',
      text: 'Use the slant height l (not h) in CSA of a cone and the frustum. Sphere has only one surface formula (4πr²), but a hemisphere TSA is 3πr², not 2πr². Check that all dimensions are in the same unit before multiplying, and convert volumes (1 m³ = 1000 litres).',
    },
    {
      t: 'callout',
      kind: 'note',
      title: 'Squares, cubes and roots help',
      text: 'Most answers need squares up to 30, cubes up to 15 and common Pythagorean triplets (3-4-5, 5-12-13, 8-15-17, 7-24-25). Practise them on the speed-math pages below.',
    },
    { t: 'heading', text: 'Worked examples' },
    {
      t: 'examples',
      items: [
        {
          q: 'Find the area of a triangle with sides 13 cm, 14 cm and 15 cm.',
          steps: 's = (13 + 14 + 15)/2 = 21 → √(21 × 8 × 7 × 6) = √7056',
          a: '84 cm²',
        },
        {
          q: 'An equilateral triangle has side 12 cm. Find its area, height, inradius and circumradius.',
          steps: 'Area = (√3/4) × 144 = 36√3 → h = (√3/2) × 12 = 6√3 → r = h/3 = 2√3 → R = 2r = 4√3',
          a: 'Area 36√3 cm², h = 6√3 cm, r = 2√3 cm, R = 4√3 cm',
        },
        {
          q: 'A right triangle has legs 6 cm and 8 cm. Find its inradius and circumradius.',
          steps: 'c = √(36 + 64) = 10 → r = (6 + 8 − 10)/2 = 2 → R = 10/2 = 5',
          a: 'r = 2 cm, R = 5 cm',
        },
        {
          q: 'The diagonals of a rhombus are 24 cm and 10 cm. Find its area and side.',
          steps: 'Area = (1/2) × 24 × 10 = 120 → side = (1/2)√(576 + 100) = (1/2) × 26',
          a: 'Area 120 cm², side 13 cm',
        },
        {
          q: 'A trapezium has parallel sides 12 cm and 8 cm, and they are 5 cm apart. Find its area.',
          steps: '(1/2) × (12 + 8) × 5',
          a: '50 cm²',
        },
        {
          q: 'A rectangular field is 40 m by 30 m. Find the area of a 2 m wide path (a) outside it, (b) inside it. Also find the area of two crossroads 3 m wide.',
          steps: '(a) 2 × 2 × (40 + 30 + 4) = 4 × 74 = 296 → (b) 4 × (70 − 4) = 4 × 66 = 264 → crossroads: 3 × (70 − 3) = 3 × 67',
          a: '(a) 296 m², (b) 264 m², crossroads 201 m²',
        },
        {
          q: 'A sector of a circle of radius 21 cm subtends 60° at the centre. Find the arc length and the area of the sector. (π = 22/7)',
          steps: 'L = (60/360) × 2 × (22/7) × 21 = (1/6) × 132 = 22 → Area = (1/2) × L × r = (1/2) × 22 × 21',
          a: 'Arc 22 cm, area 231 cm²',
        },
        {
          q: 'A circular ring has outer radius 14 cm and inner radius 7 cm. Find its area. (π = 22/7)',
          steps: 'π(R² − r²) = (22/7) × (196 − 49) = (22/7) × 147 = 22 × 21',
          a: '462 cm²',
        },
        {
          q: 'A cylinder has radius 7 cm and height 10 cm. Find its curved surface area, total surface area and volume. (π = 22/7)',
          steps: 'CSA = 2 × (22/7) × 7 × 10 = 440 → TSA = 2πr(h + r) = 2 × (22/7) × 7 × 17 = 748 → V = (22/7) × 49 × 10',
          a: 'CSA 440 cm², TSA 748 cm², V = 1540 cm³',
        },
        {
          q: 'A cone has radius 7 cm and height 24 cm. Find its slant height, CSA, TSA and volume. (π = 22/7)',
          steps: 'l = √(49 + 576) = 25 → CSA = (22/7) × 7 × 25 = 550 → TSA = πr(l + r) = (22/7) × 7 × 32 = 704 → V = (1/3) × (22/7) × 49 × 24',
          a: 'l = 25 cm, CSA 550 cm², TSA 704 cm², V = 1232 cm³',
        },
        {
          q: 'Find the volume and surface area of a sphere of radius 21 cm, and the TSA of a solid hemisphere of radius 7 cm. (π = 22/7)',
          steps: 'V = (4/3) × (22/7) × 9261 = 38808 → surface = 4 × (22/7) × 441 = 5544 → hemisphere TSA = 3 × (22/7) × 49',
          a: 'V = 38808 cm³, surface 5544 cm², hemisphere TSA 462 cm²',
        },
        {
          q: 'The diagonal of a cube is 6√3 cm. Find its side, volume and total surface area. Also find the diagonal of a cuboid 12 cm × 9 cm × 8 cm.',
          steps: 'a√3 = 6√3 → a = 6 → V = 216, TSA = 6 × 36 = 216 → cuboid diagonal = √(144 + 81 + 64) = √289',
          a: 'Side 6 cm, V = 216 cm³, TSA = 216 cm²; cuboid diagonal 17 cm',
        },
        {
          q: 'A solid metal sphere of radius 6 cm is melted and recast into small spheres of radius 2 cm. How many are formed?',
          steps: 'n = V large / V small = (6³)/(2³) = 216/8',
          a: '27',
        },
        {
          q: 'A right pyramid has a square base of side 6 cm and height 4 cm. Find its slant height, LSA and volume.',
          steps: 'Half-base = 3 → l = √(4² + 3²) = 5 → LSA = (1/2) × 24 × 5 = 60 → V = (1/3) × 36 × 4 = 48',
          a: 'l = 5 cm, LSA 60 cm², V = 48 cm³',
        },
        {
          q: 'A frustum has radii R = 10 cm, r = 4 cm and height 8 cm. Find its slant height, CSA and volume (leave π).',
          steps: 'l = √(64 + 36) = 10 → CSA = π × 14 × 10 = 140π → V = (1/3) × π × 8 × (100 + 16 + 40) = (1/3) × π × 8 × 156',
          a: 'l = 10 cm, CSA 140π cm², V = 416π cm³',
        },
        {
          q: 'The radius of a circle increases by 10%. By what percent does its area increase? What if the radius of a sphere increases by 10%, for its volume?',
          steps: 'Area: 2 × 10 + 100/100 = 21% → Volume: (1.1)³ = 1.331',
          a: 'Area +21%; volume +33.1%',
        },
        {
          q: 'Find the area of the largest square that fits in a circle of radius 7 cm, and the side of the largest cube inside a sphere of radius 3√3 cm.',
          steps: 'Square area = 2r² = 2 × 49 = 98 → cube side = 2r/√3 = (2 × 3√3)/√3',
          a: 'Square 98 cm²; cube side 6 cm',
        },
      ],
    },
  ],
  practice: [
    { label: 'Pythagorean triplets', to: '/speed-math/pythagorean-triplets' },
    { label: 'Squares and cubes', to: '/speed-math/squares-cubes' },
    { label: 'Square and cube roots', to: '/maths/square-cube-roots' },
    { label: 'Quant Question Bank: filter by Mensuration', to: '/quant/bank' },
  ],
}

export default doc
