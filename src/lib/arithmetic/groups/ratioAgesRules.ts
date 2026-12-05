// 20-second methods for the question generators that already exist for Ratio & Proportion, Partnership, Averages and Ages
// (RATIO_TPLS and AGES_TPLS in src/lib/mocks/quant/arith1.ts). One rule per wording of every template.
import { f, gcd, lcm, ratio, rs, sc, type Rule } from '../shortcutKit'
import { squareSplit, sum } from './ratioAgesKit'

const ratioIn = (stem: string): number[] => (/\d+(?: : \d+)+/.exec(stem)?.[0] ?? '').split(' : ').map(Number)
const namesIn = (txt: string): string[] => txt.split(/, | and /)
const pl = (n: number, w = 'part') => `${f(n)} ${w}${n === 1 ? '' : 's'}`
/** "3" but empty for a coefficient of 1, so "x" rather than "1x". */
const cx = (n: number) => (n === 1 ? '' : f(n))

// =========================================================================================================== RATIO

const RT_DIVIDE: Rule[] = [
  {
    re: /is divided among .* in the ratio [\d : ]+\. What is the share of/,
    make: (n, stem) => {
      const X = n[0]
      const r = ratioIn(stem)
      const names = namesIn(/among (.+?) in the ratio/.exec(stem)?.[1] ?? '')
      const who = /share of (\w+)\?/.exec(stem)?.[1] ?? ''
      const i = names.indexOf(who)
      const tot = sum(r)
      const part = X / tot
      return sc(part * r[i], `Total parts = ${r.join(' + ')} = ${tot}.`, `1 part = ${rs(X)} ÷ ${tot} = ${rs(part)}.`, `${who}'s share = ${pl(r[i])} = ${r[i]} × ${f(part)} = ${rs(part * r[i])}.`)
    },
  },
  {
    re: /A sum of money is divided among .* If \w+ gets ₹\d+ (more|less) than \w+, what is the total sum/,
    make: (n, stem) => {
      const m = /among (.+?) in the ratio [\d : ]+\. If (\w+) gets ₹\d+ (?:more|less) than (\w+),/.exec(stem)
      const names = namesIn(m?.[1] ?? '')
      const r = ratioIn(stem)
      const D = n[n.length - 1]
      const gap = Math.abs(r[names.indexOf(m?.[2] ?? '')] - r[names.indexOf(m?.[3] ?? '')])
      const part = D / gap
      return sc(part * sum(r), `${m?.[2]} has ${r[names.indexOf(m?.[2] ?? '')]} parts and ${m?.[3]} has ${r[names.indexOf(m?.[3] ?? '')]}: the gap is ${gap} part${gap > 1 ? 's' : ''} = ${rs(D)}.`, `1 part = ${rs(D)} ÷ ${gap} = ${rs(part)}.`, `Total = ${r.join(' + ')} = ${sum(r)} parts = ${sum(r)} × ${f(part)} = ${rs(part * sum(r))}.`)
    },
  },
  {
    re: /The ratio of the amounts with .* how much more \(or less\) does \w+ have than \w+\?/,
    make: (n, stem) => {
      const m = /amounts with (.+?) is [\d : ]+\. If the total amount is ₹\d+, how much more \(or less\) does (\w+) have than (\w+)\?/.exec(stem)
      const names = namesIn(m?.[1] ?? '')
      const r = ratioIn(stem)
      const X = n[n.length - 1]
      const ri = r[names.indexOf(m?.[2] ?? '')]
      const rj = r[names.indexOf(m?.[3] ?? '')]
      const part = X / sum(r)
      return sc(Math.abs(ri - rj) * part, `Total parts = ${r.join(' + ')} = ${sum(r)}, so 1 part = ${rs(X)} ÷ ${sum(r)} = ${rs(part)}.`, `Difference = |${ri} − ${rj}| = ${Math.abs(ri - rj)} parts = ${Math.abs(ri - rj)} × ${f(part)} = ${rs(Math.abs(ri - rj) * part)}.`)
    },
  },
]

const RT_INCOME: Rule[] = [
  {
    re: /incomes of \w+ and \w+ are in the ratio \d+ : \d+ and their expenditures/,
    make: ([p, q, r, s, S], stem) => {
      const who = /incomes of (\w+) and/.exec(stem)?.[1] ?? 'the first person'
      const a = r - s
      const b = p - q
      const units = p * a - r * b
      const u = S / units
      return sc(p * a * u, `Equal savings ⇒ income gap = expenditure gap: ${pl(p - q, 'income part')} = ${pl(r - s, 'expenditure part')}, so 1 income part : 1 expenditure part = ${a} : ${b}.`, `Take income part = ${a}, expenditure part = ${b}: saving = ${p}×${a} − ${r}×${b} = ${units} units.`, `${units} units = ${rs(S)}, so 1 unit = ${rs(u)}.`, `${who}'s income = ${p} × ${a} = ${p * a} units = ${rs(p * a * u)}.`)
    },
  },
]

const invested = (stem: string) => [...stem.matchAll(/(\w+) invested ₹(\d+) (?:for the whole year|for (\d+) months)/g)].map((m) => ({ name: m[1], inv: Number(m[2]), mo: m[3] ? Number(m[3]) : 12 }))

const RT_PARTNER: Rule[] = [
  {
    re: /partners started a business: .* what is \w+'s share\?/,
    make: (n, stem) => {
      const ps = invested(stem)
      const T = n[n.length - 1]
      const who = /what is (\w+)'s share/.exec(stem)?.[1] ?? ''
      const prods = ps.map((p) => p.inv * p.mo)
      const g = prods.reduce(gcd, 0)
      const parts = prods.map((x) => x / g)
      const tot = sum(parts)
      const i = ps.findIndex((p) => p.name === who)
      const same = ps.every((p) => p.mo === ps[0].mo)
      return sc((T * parts[i]) / tot, same ? `Same time for all, so profit ratio = investment ratio = ${ps.map((p) => f(p.inv)).join(' : ')} = ${parts.join(' : ')}.` : `Profit ∝ investment × months: ${ps.map((p) => `${f(p.inv)}×${p.mo}`).join(' : ')} = ${prods.map(f).join(' : ')} = ${parts.join(' : ')}.`, `Total parts = ${parts.join(' + ')} = ${tot}, so 1 part = ${rs(T)} ÷ ${tot} = ${rs(T / tot)}.`, `${who}'s share = ${parts[i]} × ${f(T / tot)} = ${rs((T * parts[i]) / tot)}.`)
    },
  },
  {
    re: /partners started a business: .* share in the profit is ₹\d+, what is the total profit\?/,
    make: (n, stem) => {
      const ps = invested(stem)
      const S = n[n.length - 1]
      const who = /If (\w+)'s share in the profit/.exec(stem)?.[1] ?? ''
      const prods = ps.map((p) => p.inv * p.mo)
      const g = prods.reduce(gcd, 0)
      const parts = prods.map((x) => x / g)
      const tot = sum(parts)
      const i = ps.findIndex((p) => p.name === who)
      const same = ps.every((p) => p.mo === ps[0].mo)
      return sc((S * tot) / parts[i], same ? `Same time for all, so profit ratio = investment ratio = ${ps.map((p) => f(p.inv)).join(' : ')} = ${parts.join(' : ')}.` : `Profit ∝ investment × months: ${ps.map((p) => `${f(p.inv)}×${p.mo}`).join(' : ')} = ${prods.map(f).join(' : ')} = ${parts.join(' : ')}.`, `${who}'s ${parts[i]} part${parts[i] > 1 ? 's' : ''} = ${rs(S)}, so 1 part = ${rs(S / parts[i])}.`, `Total profit = ${tot} parts = ${tot} × ${f(S / parts[i])} = ${rs((S * tot) / parts[i])}.`)
    },
  },
]

const RT_CHANGE: Rule[] = [
  {
    re: /ratio of boys to girls in a school is \d+ : \d+\. If \d+ boys leave/,
    make: ([a, b, out, m, c, d]) => {
      const lhs = a * d - b * c
      const rhs = out * d + m * c
      const x = rhs / lhs
      return sc((a + b) * x, `Boys = ${a}x, girls = ${b}x. After the change: (${a}x − ${out}) : (${b}x + ${m}) = ${c} : ${d}.`, `Cross-multiply: ${d}(${a}x − ${out}) = ${c}(${b}x + ${m}), so (${a}×${d} − ${b}×${c})x = ${out}×${d} + ${m}×${c}.`, `${cx(lhs)}x = ${rhs}, so x = ${f(x)}.`, `Original students = (${a} + ${b}) × ${f(x)} = ${f((a + b) * x)}.`)
    },
  },
]

const RT_COMPOUND: Rule[] = [
  {
    re: /^If A : B = \d+ : \d+ and B : C = \d+ : \d+, then A : B : C is/,
    make: ([a, b, c, d]) => {
      const L = lcm(b, c)
      const [x, y, z] = [a * (L / b), L, d * (L / c)]
      return sc(ratio(x, y, z), `Make the common term B equal: LCM of ${b} and ${c} = ${L}.`, `A : B = ${a}×${f(L / b)} : ${b}×${f(L / b)} = ${f(x)} : ${L}; B : C = ${c}×${f(L / c)} : ${d}×${f(L / c)} = ${L} : ${f(z)}.`, `A : B : C = ${f(x)} : ${L} : ${f(z)}${ratio(x, y, z) === `${f(x)} : ${L} : ${f(z)}` ? '' : ` = ${ratio(x, y, z)}`}.`)
    },
  },
  {
    re: /and the sum of A, B and C is \d+, what is the value of B\?/,
    make: ([a, b, c, d, S]) => {
      const L = lcm(b, c)
      const [x, y, z] = [a * (L / b), L, d * (L / c)]
      const g = gcd(gcd(x, y), z)
      const [p, q, r] = [x / g, y / g, z / g]
      const part = S / (p + q + r)
      return sc(q * part, `Make B equal: LCM of ${b} and ${c} = ${L}, so A : B : C = ${f(x)} : ${L} : ${f(z)} = ${p} : ${q} : ${r}.`, `Total parts = ${p} + ${q} + ${r} = ${p + q + r}, so 1 part = ${f(S)} ÷ ${p + q + r} = ${f(part)}.`, `B = ${q} × ${f(part)} = ${f(q * part)}.`)
    },
  },
]

const RT_PROPORTION: Rule[] = [
  {
    re: /Find the fourth proportional to/,
    make: ([a, b, c]) => {
      const x = (b * c) / a
      return sc(x, `Fourth proportional x: ${a} : ${b} = ${c} : x.`, b % a === 0 ? `${b} ÷ ${a} = ${b / a}, so the second term is ${b / a} times the first: x = ${c} × ${b / a} = ${f(x)}.` : `x = (${b} × ${c}) ÷ ${a} = ${b * c} ÷ ${a} = ${f(x)}.`)
    },
  },
  {
    re: /What is the mean proportional between/,
    make: ([a, b]) => {
      const [sa, qa] = squareSplit(a)
      const [sb, qb] = squareSplit(b)
      if (sa === sb) {
        const root = sa * qa * qb
        return sc(root, `Mean proportional = √(${f(a)} × ${f(b)}).`, sa === 1 ? `${f(a)} = ${qa}² and ${f(b)} = ${qb}², so the root = ${qa} × ${qb} = ${f(root)}.` : `${f(a)} = ${sa}×${qa}² and ${f(b)} = ${sa}×${qb}², so √(${sa}² × ${qa}² × ${qb}²) = ${sa} × ${qa} × ${qb} = ${f(root)}.`)
      }
      const root = Math.sqrt(a * b)
      return sc(root, `Mean proportional = √(${f(a)} × ${f(b)}) = √${f(a * b)} = ${f(root)}.`)
    },
  },
  {
    re: /What is the third proportional to/,
    make: ([a, b]) => {
      const x = (b * b) / a
      return sc(x, `Third proportional x: ${a} : ${b} = ${b} : x.`, b % a === 0 ? `${b} ÷ ${a} = ${b / a}, so x = ${b} × ${b / a} = ${f(x)}.` : `x = ${b}² ÷ ${a} = ${b * b} ÷ ${a} = ${f(x)}.`)
    },
  },
]

const RT_ADDSAME: Rule[] = [
  {
    re: /Two numbers are in the ratio \d+ : \d+\. If \d+ is added to each of them, the ratio becomes/,
    make: ([a, b, m, c, d]) => {
      const x = (m * (d - c)) / (c * b - a * d)
      return sc(b * x, `Numbers = ${a}x and ${b}x. Cross-multiply: ${d}(${a}x + ${m}) = ${c}(${b}x + ${m}).`, `So (${c}×${b} − ${a}×${d})x = ${m} × (${d} − ${c}), i.e. ${cx(c * b - a * d)}x = ${m * (d - c)}, so x = ${f(x)}.`, `Larger number = ${b} × ${f(x)} = ${f(b * x)}.`)
    },
  },
]

const RT_COINS: Rule[] = [
  {
    re: /A bag contains ₹1, 50 paise and 25 paise coins in the ratio/,
    make: ([, , , n1, n2, n3, T]) => {
      const V = 4 * n1 + 2 * n2 + n3
      const x = (4 * T) / V
      return sc(n2 * x, `Count in 25-paise units: ₹1 = 4 units, 50 paise = 2 units, 25 paise = 1 unit.`, `One set of ${n1} : ${n2} : ${n3} coins = ${n1}×4 + ${n2}×2 + ${n3}×1 = ${V} units.`, `Total ${rs(T)} = ${4 * T} units, so the number of sets = ${4 * T} ÷ ${V} = ${f(x)}.`, `50 paise coins = ${n2} × ${f(x)} = ${f(n2 * x)}.`)
    },
  },
]

// =========================================================================================================== AGES

const AGE_NAMES = /ages of (\w+) and (\w+)/

const AG_SUMMULT: Rule[] = [
  {
    re: /The sum of the present ages of \w+ and \w+ is \d+ years\. \d+ years ago, \w+'s age was \d+ times \w+'s age\. What is \w+'s present age\?/,
    make: ([S, n, m], stem) => {
      const [A, B] = AGE_NAMES.exec(stem)?.slice(1, 3) ?? ['A', 'B']
      const then = S - 2 * n
      const y = then / (m + 1)
      return sc(y + n, `${n} years ago the sum of their ages was ${S} − 2×${n} = ${then}.`, `Then ${A} : ${B} = ${m} : 1, so ${B} was ${then} ÷ ${m + 1} = ${f(y)}.`, `${B}'s present age = ${f(y)} + ${n} = ${f(y + n)} years.`)
    },
  },
]

const AG_THREEAVG: Rule[] = [
  {
    re: /The average weight of A, B and C is \d+ kg\. The average weight of A and B/,
    make: ([x, y, z]) => {
      const B = 2 * y + 2 * z - 3 * x
      return sc(B, `Totals: A + B + C = 3×${x} = ${3 * x}; A + B = 2×${y} = ${2 * y}; B + C = 2×${z} = ${2 * z}.`, `Adding the last two counts B twice and A, C once; take away the first total once: B = ${2 * y} + ${2 * z} − ${3 * x} = ${B} kg.`)
    },
  },
]

const AG_RATIOAGES: Rule[] = ['What is the present age of', 'What is the sum of their present ages', 'What will be the age of'].map((q, form) => ({
  re: new RegExp(String.raw`The present ages of \w+ and \w+ are in the ratio \d+ : \d+\. After \d+ years, the ratio of their ages will be \d+ : \d+\. ` + q),
  make: ([a, b, n, c, d]: number[], stem: string) => {
    const [A, B] = AGE_NAMES.exec(stem)?.slice(1, 3) ?? ['A', 'B']
    const x = (n * (d - c)) / (c * b - a * d)
    const L = c * b - a * d
    const cross = L > 0 ? `(${c}×${b} − ${a}×${d})x = ${n} × (${d} − ${c})` : `(${a}×${d} − ${c}×${b})x = ${n} × (${c} − ${d})`
    const lines = [`Present ages = ${a}x and ${b}x. After ${n} years: (${a}x + ${n}) : (${b}x + ${n}) = ${c} : ${d}.`, `Cross-multiply: ${d}(${a}x + ${n}) = ${c}(${b}x + ${n}), so ${cross}, i.e. ${cx(Math.abs(L))}x = ${Math.abs(n * (d - c))}, so x = ${f(x)}.`]
    if (form === 0) return sc(a * x, ...lines, `${A}'s age = ${a} × ${f(x)} = ${f(a * x)} years.`)
    if (form === 1) return sc((a + b) * x, ...lines, `Sum of present ages = (${a} + ${b}) × ${f(x)} = ${f((a + b) * x)} years.`)
    return sc(b * x + n, ...lines, `${B}: present age ${b} × ${f(x)} = ${f(b * x)}, after ${n} years = ${f(b * x + n)} years.`)
  },
}))

const AG_AGORATIO: Rule[] = [
  {
    re: /The sum of the present ages of \w+ and \w+ is \d+ years\. \d+ years ago the ratio of their ages was \d+ : \d+\. What is the present age of/,
    make: ([S, n, c, d], stem) => {
      const A = AGE_NAMES.exec(stem)?.[1] ?? 'The first person'
      const then = S - 2 * n
      const part = then / (c + d)
      return sc(c * part + n, `${n} years ago the sum of their ages was ${S} − 2×${n} = ${then}.`, `Split in ${c} : ${d} (${c + d} parts): 1 part = ${then} ÷ ${c + d} = ${f(part)}.`, `${A} then = ${c} × ${f(part)} = ${f(c * part)}, so now = ${f(c * part)} + ${n} = ${f(c * part + n)} years.`)
    },
  },
]

const AG_MULTIPLE: Rule[] = [
  {
    re: /is \d+ years older than \w+\. \d+ years ago, \w+'s age was \d+ times \w+'s age\. What is \w+'s present age\?/,
    make: ([diff, n, m], stem) => {
      const [E, Y] = /^(\w+) is \d+ years older than (\w+)\./.exec(stem)?.slice(1, 3) ?? ['The elder', 'the younger']
      const y = diff / (m - 1)
      return sc(m * y + n, `The age gap never changes: ${diff} years. ${n} years ago ${E} was ${m} times ${Y}, so the gap = ${m} − 1 = ${m - 1} part${m > 2 ? 's' : ''}.`, `1 part = ${diff} ÷ ${m - 1} = ${f(y)} (${Y} then); ${E} then = ${m} × ${f(y)} = ${f(m * y)}.`, `${E}'s present age = ${f(m * y)} + ${n} = ${f(m * y + n)} years.`)
    },
  },
]

// ===================================================================================================== AVERAGES

const AG_REPLACE: Rule[] = [
  {
    re: /When a member aged \d+ years is replaced by a new member, the average age (increases|decreases) by/,
    make: ([n, , out, delta], stem) => {
      const up = /increases/.test(stem)
      const nm = out + (up ? 1 : -1) * n * delta
      return sc(nm, `The average of ${n} members ${up ? 'rises' : 'falls'} by ${delta}, so the total ${up ? 'rises' : 'falls'} by ${n} × ${delta} = ${n * delta}.`, `New member = ${out} ${up ? '+' : '−'} ${n * delta} = ${nm} years.`)
    },
  },
  {
    re: /If a person aged \d+ years leaves and a new person aged \d+ years joins, what is the new average age\?/,
    make: ([n, avg, out, nm]) => {
      const ch = nm - out
      return sc(avg + ch / n, `Total changes by ${nm} − ${out} = ${ch >= 0 ? '+' : '−'}${Math.abs(ch)}.`, `Average changes by ${ch >= 0 ? '+' : '−'}${Math.abs(ch)} ÷ ${n} = ${ch >= 0 ? '+' : '−'}${f(Math.abs(ch) / n)}.`, `New average = ${avg} ${ch >= 0 ? '+' : '−'} ${f(Math.abs(ch) / n)} = ${f(avg + ch / n)} years.`)
    },
  },
]

const AG_ADDONE: Rule[] = [
  {
    re: /When another \w+ joins the group, the average becomes \d+\./,
    make: ([n, x, y]) => {
      const d = y - x
      const v = y + n * d
      return sc(v, `Average ${d >= 0 ? 'rises' : 'falls'} from ${x} to ${y}: ${d >= 0 ? '+' : '−'}${Math.abs(d)} for each of the ${n} old members = ${d >= 0 ? '+' : '−'}${Math.abs(n * d)} in all.`, `The newcomer must make up that change and also stand at the new average: ${y} ${d >= 0 ? '+' : '−'} ${Math.abs(n * d)} = ${v}.`)
    },
  },
]

const AG_SUBSETS: Rule[] = [
  {
    re: /The average of five numbers is \d+\. The average of the first three numbers/,
    make: ([avg, a1, a2]) => {
      const mid = 3 * a1 + 3 * a2 - 5 * avg
      return sc(mid, `Sums: first three = 3×${a1} = ${3 * a1}; last three = 3×${a2} = ${3 * a2}; all five = 5×${avg} = ${5 * avg}.`, `The third number is counted in both groups, so it is the overlap: ${3 * a1} + ${3 * a2} − ${5 * avg} = ${mid}.`)
    },
  },
]

const AG_WEIGHTED: Rule[] = [
  {
    re: /^In a class, the average .* how many .* are there\?/,
    make: ([x, y, n2, avg]) => {
      const p = Math.abs(y - avg)
      const q = Math.abs(avg - x)
      return sc((n2 * p) / q, `Alligation on the averages ${f(x)} and ${f(y)} with mean ${f(avg)}: (first group) : (second group) = (${f(y)} − ${f(avg)}) : (${f(avg)} − ${f(x)}) = ${f(p)} : ${f(q)}.`, `The second group has ${n2}, which is ${f(q)} parts, so 1 part = ${f(n2 / q)}.`, `First group = ${f(p)} × ${f(n2 / q)} = ${f((n2 * p) / q)}.`)
    },
  },
  {
    re: /^The average .* of \d+ .* is \d+ and the average .* of \d+ .* is \d+\. What is the average/,
    make: ([n1, x, n2, y]) => {
      const avg = x + (n2 * (y - x)) / (n1 + n2)
      return sc(avg, `The two averages are ${x} and ${y}, a gap of ${Math.abs(y - x)}; the groups are ${n1} : ${n2} = ${f(n1 / gcd(n1, n2))} : ${f(n2 / gcd(n1, n2))}.`, `The combined average sits closer to the bigger group: it moves ${y >= x ? 'up' : 'down'} from ${x} by ${f(Math.abs(y - x))} × ${f(n2)}/${f(n1 + n2)} = ${f(Math.abs((n2 * (y - x)) / (n1 + n2)))}.`, `Average = ${x} ${y >= x ? '+' : '−'} ${f(Math.abs((n2 * (y - x)) / (n1 + n2)))} = ${f(avg)}.`)
    },
  },
]

const AG_CONSECUTIVE: Rule[] = [
  {
    re: /The sum of \d+ consecutive (even |odd )?numbers is \d+\. What is the largest/,
    make: ([n, S], stem) => {
      const step = /consecutive (?:even|odd) /.test(stem) ? 2 : 1
      const half = (n - 1) / 2
      const mid = S / n
      return sc(mid + half * step, `Middle number = average = ${f(S)} ÷ ${n} = ${f(mid)}.`, `The numbers spread ${half} step${half > 1 ? 's' : ''} of ${step} on each side of it: largest = ${f(mid)} + ${half} × ${step} = ${f(mid + half * step)}.`)
    },
  },
  {
    re: /The average of \d+ consecutive (even |odd )?numbers is \d+\. What is the smallest/,
    make: ([n, mid], stem) => {
      const step = /consecutive (?:even|odd) /.test(stem) ? 2 : 1
      const half = (n - 1) / 2
      return sc(mid - half * step, `The average of consecutive numbers is the middle number: ${f(mid)}.`, `Smallest = middle − ${half} steps of ${step} = ${f(mid)} − ${half} × ${step} = ${f(mid - half * step)}.`)
    },
  },
]

const AG_BATSMAN: Rule[] = [
  {
    re: /A batsman's average after \d+ innings is \d+\. His average increased by \d+ after/,
    make: ([n, A, delta]) => {
      const runs = A + (n - 1) * delta
      return sc(runs, `The average rose by ${delta}: each of the earlier ${n - 1} innings is now ${delta} below the average, so he must cover ${n - 1} × ${delta} = ${(n - 1) * delta} extra runs.`, `Runs = new average + that extra = ${A} + ${(n - 1) * delta} = ${runs}.`)
    },
  },
]

const AG_TEACHER: Rule[] = [
  {
    re: /The average age of a class of \d+ students is \d+ years\. If the teacher's age is also included/,
    make: ([n, a, up]) => {
      const t = a + up + n * up
      return sc(t, `Average rises by ${up}: each of the ${n} students is lifted by ${up}, so the teacher is ${n} × ${up} = ${n * up} years above the new average.`, `New average = ${a} + ${up} = ${a + up}, so teacher = ${a + up} + ${n * up} = ${t} years.`)
    },
  },
]

export const RULES: Record<string, Rule[]> = {
  'rt-divide': RT_DIVIDE,
  'rt-incomeexpense': RT_INCOME,
  'rt-partnership': RT_PARTNER,
  'rt-ratiochange': RT_CHANGE,
  'rt-compound': RT_COMPOUND,
  'rt-proportion': RT_PROPORTION,
  'rt-addsame': RT_ADDSAME,
  'rt-coins': RT_COINS,
  'ag-summult': AG_SUMMULT,
  'ag-threeavg': AG_THREEAVG,
  'ag-ratioages': AG_RATIOAGES,
  'ag-agoratio': AG_AGORATIO,
  'ag-multiple': AG_MULTIPLE,
  'ag-replace': AG_REPLACE,
  'ag-addone': AG_ADDONE,
  'ag-subsets': AG_SUBSETS,
  'ag-weighted': AG_WEIGHTED,
  'ag-consecutive': AG_CONSECUTIVE,
  'ag-batsman': AG_BATSMAN,
  'ag-teacher': AG_TEACHER,
}

