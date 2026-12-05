// 20-second shortcuts for the Mensuration generators (me-* in src/lib/mocks/quant/arith3.ts), one rule per wording.
import { f, rs, sc, type Rule } from '../shortcutKit'
import { hyp, pi, sqText, tripleText } from './mensNumberKit'

export const MENS_RULES: Record<string, Rule[]> = {
  'me-rectsquare': [
    {
      re: /perimeter of a square is equal to the perimeter of a rectangle/,
      make: ([L, B]) => {
        const s = (L + B) / 2
        return sc(s * s, `Same perimeter means the square's side = (length + breadth)/2 = (${L} + ${B})/2 = ${s} cm.`, `Area = ${sqText(s)} cm².`)
      },
    },
    {
      re: /area of a rectangle is .* cm² and its length is/,
      make: ([A, L]) => {
        const B = A / L
        return sc(2 * (L + B), `Breadth = area ÷ length = ${f(A)} ÷ ${L} = ${f(B)} cm.`, `Perimeter = 2 × (${L} + ${f(B)}) = 2 × ${f(L + B)} = ${f(2 * (L + B))} cm.`)
      },
    },
    {
      re: /of the side of a square whose area is/,
      make: ([a, q, A, y]) => {
        const side = Math.sqrt(A)
        const len = (side * a) / q
        const br = (len * (100 - y)) / 100
        return sc(len * br, `Side of the square = √${f(A)} = ${f(side)} cm.`, `Length = ${a}/${q} × ${f(side)} = ${f(len)} cm.`, `${y}% less means ${100 - y}% of the length: breadth = ${f(len)} × ${100 - y}/100 = ${f(br)} cm.`, `Area = ${f(len)} × ${f(br)} = ${f(len * br)} cm².`)
      },
    },
  ],

  'me-circle': [
    {
      re: /circumference of a circle is|has a circumference of|circle whose perimeter is/,
      make: ([C]) => {
        const r = (C * 7) / 44
        const a = pi(r * r)
        return sc((22 * r * r) / 7, `2πr = ${f(C)}, so r = ${f(C)} × 7/44 = ${f(C / 44)} × 7 = ${f(r)} cm.`, `Area = πr² = 22/7 × ${f(r)} × ${f(r)}; cancel the 7: ${a.t} cm².`)
      },
    },
    {
      re: /semicircle|semicircular/,
      make: ([r]) => sc((r * 36) / 7, `Semicircle perimeter = πr + 2r = r(π + 2) = r × 36/7.`, `${f(r)} × 36/7 = ${f(r / 7)} × 36 = ${f((r * 36) / 7)} cm.`),
    },
    {
      re: /circular park/,
      make: ([r, cost]) => {
        const c = (44 * r) / 7
        return sc(c * cost, `Fencing = circumference = 2πr = 44/7 × ${f(r)} = 44 × ${f(r / 7)} = ${f(c)} m.`, `Cost = ${f(c)} × ₹${cost} = ${rs(c * cost)}.`)
      },
    },
    {
      re: /circular garden/,
      make: ([r, w]) => {
        const v = (22 * w * (2 * r + w)) / 7
        return sc(v, `Path = π(R² − r²) = π × w × (2r + w) = π × ${w} × (${f(2 * r)} + ${w}) = π × ${f(w * (2 * r + w))}.`, `22/7 × ${f(w * (2 * r + w))} = ${f(v)} m².`)
      },
    },
  ],

  'me-cylinder': [
    {
      re: /volume of a cylinder of radius/,
      make: ([r, h]) => {
        const v = (22 * r * r * h) / 7
        return sc(v, `Volume = πr²h = 22/7 × ${f(r)} × ${f(r)} × ${h}; cancel the 7 with the radius.`, `= 22 × ${f(r / 7)} × ${f(r)} × ${h} = ${f(v)} cm³.`)
      },
    },
    {
      re: /curved surface area of a cylinder/,
      make: ([r, h]) => {
        const v = (44 * r * h) / 7
        return sc(v, `CSA = 2πrh = 44/7 × ${f(r)} × ${h}.`, `= 44 × ${f(r / 7)} × ${h} = ${f(44 * (r / 7))} × ${h} = ${f(v)} cm².`)
      },
    },
    {
      re: /volume of a cylinder is .* its base radius is/,
      make: ([V, r]) => {
        const base = (22 * r * r) / 7
        return sc(V / base, `Base area = πr² = 22/7 × ${f(r)} × ${f(r)} = ${f(base)} cm².`, `Height = volume ÷ base area = ${f(V)} ÷ ${f(base)} = ${f(V / base)} cm.`)
      },
    },
    {
      re: /total surface area of a closed cylinder/,
      make: ([r, h]) => {
        const v = (44 * r * (h + r)) / 7
        return sc(v, `TSA = 2πr(h + r), and h + r = ${h} + ${f(r)} = ${f(h + r)}.`, `2πr = 44 × ${f(r / 7)} = ${f((44 * r) / 7)}; × ${f(h + r)} = ${f(v)} cm².`)
      },
    },
  ],

  'me-cone': [
    {
      re: /conical tent/,
      make: ([r, h, cost]) => {
        const l = hyp(r, h)
        const csa = (22 * r * l) / 7
        return sc(csa * cost, `Slant height: ${tripleText(r, h, l)}, so l = ${l} m.`, `Canvas = πrl = 22 × ${f(r / 7)} × ${l} = ${f(csa)} m².`, `Cost = ${f(csa)} × ₹${cost} = ${rs(csa * cost)}.`)
      },
    },
    {
      re: /curved surface area/,
      make: (n, stem) => {
        const [r, h] = /has a height of/.test(stem) ? [n[1], n[0]] : [n[0], n[1]]
        const l = hyp(r, h)
        const v = (22 * r * l) / 7
        return sc(v, `Slant height: ${tripleText(r, h, l)}, so l = ${l} cm.`, `CSA = πrl = 22/7 × ${r} × ${l} = 22 × ${f(r / 7)} × ${l} = ${f(v)} cm².`)
      },
    },
    {
      re: /volume|hold/,
      make: (n, stem) => {
        const [r, h] = /has a height of/.test(stem) ? [n[1], n[0]] : [n[0], n[1]]
        const v = (22 * r * r * h) / 21
        return sc(v, `Volume = ⅓ πr²h = 22/7 × ${r} × ${r} × ${h} ÷ 3.`, `Cancel the 7 with the radius: 22 × ${f(r / 7)} × ${r} × ${h} = ${f(22 * (r / 7) * r * h)}.`, `Divide by 3: ${f(v)} cm³.`)
      },
    },
  ],

  'me-sphere': [
    {
      re: /hemisphere/,
      make: ([r]) => {
        const v = (66 * r * r) / 7
        return sc(v, `Solid hemisphere: curved part 2πr² plus flat base πr² = 3πr².`, `3 × 22/7 × ${f(r)} × ${f(r)} = 66 × ${f(r / 7)} × ${f(r)} = ${f(v)} cm².`)
      },
    },
    {
      re: /^The volume of a sphere is/,
      make: ([V]) => {
        const r3 = (V * 21) / 88
        const r = Math.round(Math.cbrt(r3) * 2) / 2
        const sa = (88 * r * r) / 7
        return sc(sa, `(4/3)πr³ = ${f(V)}, so r³ = ${f(V)} × 21/88 = ${f(r3)}.`, `Cube root: r = ${f(r)} cm (${f(r)} × ${f(r)} × ${f(r)} = ${f(r * r * r)}).`, `Surface area = 4πr² = 88/7 × ${f(r)} × ${f(r)} = ${f(sa)} cm².`)
      },
    },
    {
      re: /volume of a sphere of radius/,
      make: ([r]) => {
        const v = (88 * r * r * r) / 21
        return sc(v, `Volume = (4/3)πr³ = 4 × 22 × r³ ÷ (3 × 7) = 88/21 × ${f(r)}³.`, `r³ = ${f(r * r * r)}; ${f(r * r * r)} ÷ 21 × 88 = ${f(v)} cm³.`)
      },
    },
    {
      re: /sphere|metal ball/,
      make: ([r]) => {
        const v = (88 * r * r) / 7
        return sc(v, `Surface area = 4πr² = 88/7 × r².`, `88 × ${f(r / 7)} × ${f(r)} = ${f(88 * (r / 7))} × ${f(r)} = ${f(v)} cm².`)
      },
    },
  ],

  'me-path': [
    {
      re: /rectangular lawn/,
      make: ([l, b, w, rate], stem) => {
        const outside = /around the outside/.test(stem)
        const area = outside ? 2 * w * (l + b) + 4 * w * w : 2 * w * (l + b) - 4 * w * w
        const base = `Path = strip along the perimeter (2 × ${w} × (${l} + ${b}) = ${2 * w * (l + b)}) ${outside ? 'plus' : 'minus'} the 4 corner squares (4 × ${w}² = ${4 * w * w}).`
        const line2 = `Area of path = ${f(2 * w * (l + b))} ${outside ? '+' : '−'} ${4 * w * w} = ${f(area)} m².`
        if (rate !== undefined) return sc(area * rate, base, line2, `Cost = ${f(area)} × ₹${rate} = ${rs(area * rate)}.`)
        return sc(area, base, line2)
      },
    },
  ],

  'me-recast': [
    {
      re: /melted and recast into small spheres/,
      make: ([R, H, rs_]) => {
        const sphere = (4 * rs_ ** 3) / 3
        const n = (R * R * H) / sphere
        return sc(Math.round(n * 1e6) / 1e6, `π cancels: count = R²H ÷ (4/3 × r³) = ${R}² × ${H} ÷ (4/3 × ${f(rs_)}³).`, `Cylinder = ${f(R * R)} × ${H} = ${f(R * R * H)}; one sphere = 4/3 × ${f(rs_ ** 3)} = ${f(sphere)}.`, `Number of spheres = ${f(R * R * H)} ÷ ${f(sphere)} = ${f(n)}.`)
      },
    },
  ],

  'me-triangle': [
    {
      re: /two shorter sides of a right-angled triangle/,
      make: ([a, b]) => {
        const c = hyp(a, b)
        return sc(a + b + c, `Hypotenuse: ${tripleText(a, b, c)}, so c = ${c} cm.`, `Perimeter = ${a} + ${b} + ${c} = ${a + b + c} cm.`)
      },
    },
    {
      re: /hypotenuse of a right-angled triangle is/,
      make: ([c, a]) => {
        const b = Math.round(Math.sqrt(c * c - a * a))
        return sc((a * b) / 2, `Other side: ${tripleText(a, b, c)}, so it is ${b} cm.`, `Area = ½ × ${a} × ${b} = ${f((a * b) / 2)} cm².`)
      },
    },
    {
      re: /diagonals of a rhombus/,
      make: ([d1, d2]) => {
        const a = d1 / 2
        const b = d2 / 2
        const s = hyp(a, b)
        return sc(4 * s, `Diagonals bisect at right angles: half-diagonals ${a} and ${b}; side: ${tripleText(a, b, s)}, so side = ${s} cm.`, `Perimeter = 4 × ${s} = ${4 * s} cm.`)
      },
    },
  ],

  'me-cuboid': [
    {
      re: /How many cubes of side/,
      make: ([s, l, b, h]) => {
        const n = (l / s) * (b / s) * (h / s)
        return sc(n, `Count the cubes along each edge: ${l}/${s} = ${l / s}, ${b}/${s} = ${b / s}, ${h}/${s} = ${h / s}.`, `Number of cubes = ${l / s} × ${b / s} × ${h / s} = ${n}.`)
      },
    },
    {
      re: /total surface area of a cuboid/,
      make: ([l, b, h]) => {
        const v = 2 * (l * b + b * h + h * l)
        return sc(v, `TSA = 2(lb + bh + hl) with the three face areas ${l * b}, ${b * h}, ${h * l}.`, `2 × (${l * b} + ${b * h} + ${h * l}) = 2 × ${l * b + b * h + h * l} = ${v} cm².`)
      },
    },
  ],

  'me-trapezium': [
    {
      re: /parallel sides of a trapezium are/,
      make: ([a, b, h]) => sc(((a + b) * h) / 2, `Area = ½ × (sum of parallel sides) × distance = ½ × (${a} + ${b}) × ${h}.`, `Half of ${a + b} is ${(a + b) / 2}: ${f((a + b) / 2)} × ${h} = ${f(((a + b) * h) / 2)} cm².`),
    },
    {
      re: /shape of a trapezium/,
      make: ([a, b, h, cost]) => {
        const area = ((a + b) * h) / 2
        return sc(area * cost, `Area = ½ × (${a} + ${b}) × ${h} = ${f((a + b) / 2)} × ${h} = ${f(area)} m².`, `Cost = ${f(area)} × ₹${cost} = ${rs(area * cost)}.`)
      },
    },
  ],

  'me-track': [
    {
      re: /total length of the track/,
      make: ([l, d]) => {
        const v = 2 * l + (22 * d) / 7
        return sc(v, `Two semicircles make one circle of diameter ${d}: π × ${d} = 22 × ${f(d / 7)} = ${f((22 * d) / 7)} m.`, `Perimeter = 2 × ${l} + ${f((22 * d) / 7)} = ${f(v)} m.`)
      },
    },
    {
      re: /total area of the playground/,
      make: ([l, d]) => {
        const r = d / 2
        const circle = (22 * r * r) / 7
        return sc(l * d + circle, `Rectangle = ${l} × ${d} = ${f(l * d)} m².`, `Two semicircles = one circle of radius ${f(r)}: 22 × ${f(r / 7)} × ${f(r)} = ${f(circle)} m².`, `Total = ${f(l * d)} + ${f(circle)} = ${f(l * d + circle)} m².`)
      },
    },
  ],
}
