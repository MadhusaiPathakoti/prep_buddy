import type { StudyDoc } from '../../types'

const doc: StudyDoc = {
  id: 'number-system',
  title: 'Number System',
  summary:
    'Classification of numbers, series sums, divisibility tests, factor counting, unit digits, remainder theorems, factorial powers and HCF/LCM rules. The core toolkit behind most number-based questions.',
  blocks: [
    { t: 'heading', text: 'Classification of numbers' },
    {
      t: 'table',
      head: ['Type', 'Meaning', 'Examples'],
      rows: [
        ['Natural numbers', 'Counting numbers', '1, 2, 3, …'],
        ['Whole numbers', 'Natural numbers and 0', '0, 1, 2, …'],
        ['Integers', 'Whole numbers and their negatives', '… −2, −1, 0, 1, 2 …'],
        ['Prime', 'Exactly two factors: 1 and itself', '2, 3, 5, 7, 11 (2 is the only even prime)'],
        ['Composite', 'More than two factors', '4, 6, 8, 9, 10, 12'],
        ['Co-prime (relatively prime)', 'Two numbers with HCF 1 (they need not be prime)', '8 and 15'],
        ['Rational', 'Can be written p/q with q ≠ 0 (terminating or repeating decimal)', '3/4, 0.333…, 5'],
        ['Irrational', 'Non-terminating, non-repeating decimal', '√2, π'],
      ],
      note: '1 is neither prime nor composite.',
    },
    {
      t: 'table',
      title: 'The 25 primes below 100',
      head: ['Range', 'Primes'],
      rows: [
        ['1 to 20', '2, 3, 5, 7, 11, 13, 17, 19'],
        ['21 to 50', '23, 29, 31, 37, 41, 43, 47'],
        ['51 to 100', '53, 59, 61, 67, 71, 73, 79, 83, 89, 97'],
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Is N prime?',
      text: 'Find the smallest whole number whose square is at least N and test divisibility by every prime below it. For 241, √241 is just under 16, so test 2, 3, 5, 7, 11, 13. None divides it, so 241 is prime.',
    },

    { t: 'heading', text: 'Series sums' },
    {
      t: 'formulas',
      title: 'Sums of the first n numbers',
      rows: [
        { name: 'Sum of first n natural numbers', formula: '1 + 2 + … + n = n(n + 1)/2' },
        { name: 'Sum of squares of first n natural numbers', formula: '1² + 2² + … + n² = n(n + 1)(2n + 1)/6' },
        { name: 'Sum of cubes of first n natural numbers', formula: '1³ + 2³ + … + n³ = [n(n + 1)/2]²', note: 'The square of the sum of the first n numbers.' },
        { name: 'Sum of first n odd numbers', formula: '1 + 3 + 5 + … = n²' },
        { name: 'Sum of first n even numbers', formula: '2 + 4 + 6 + … = n(n + 1)' },
        { name: 'Number of terms in an AP', formula: 'N = (last term − first term)/(common difference) + 1' },
        { name: 'Sum of an AP', formula: 'S = (N/2) × (first term + last term)', note: 'Also the general way to add any list of equally spaced numbers.' },
      ],
    },
    {
      t: 'examples',
      title: 'Worked examples: sums',
      items: [
        { q: 'Find 1 + 2 + 3 + … + 50.', steps: '50 × 51/2', a: '1275' },
        { q: 'Find the sum of the first 20 odd numbers.', steps: 'n² with n = 20', a: '400' },
        { q: 'Find 1² + 2² + … + 10².', steps: '10 × 11 × 21/6 = 2310/6', a: '385' },
        { q: 'Find 1³ + 2³ + … + 10³.', steps: '[10 × 11/2]² = 55²', a: '3025' },
        { q: 'How many terms are in 7, 12, 17, …, 102, and what is their sum?', steps: 'N = (102 − 7)/5 + 1 = 20 → S = (20/2) × (7 + 102) = 10 × 109', a: '20 terms, sum 1090' },
      ],
    },

    { t: 'heading', text: 'Divisibility rules' },
    {
      t: 'table',
      head: ['Divisor', 'Test', 'Example'],
      rows: [
        ['2', 'Last digit is 0, 2, 4, 6 or 8', '1386'],
        ['3', 'Sum of digits is divisible by 3', '4731: 4 + 7 + 3 + 1 = 15'],
        ['4', 'Last two digits are divisible by 4', '7316: 16'],
        ['5', 'Last digit is 0 or 5', '2395'],
        ['6', 'Divisible by both 2 and 3', '5718: even, digit sum 21'],
        ['7', 'Double the last digit and subtract it from the rest; repeat. (Or use the 7-11-13 test below.)', '343: 34 − 6 = 28'],
        ['8', 'Last three digits are divisible by 8', '13128: 128 = 8 × 16'],
        ['9', 'Sum of digits is divisible by 9', '6282: 6 + 2 + 8 + 2 = 18'],
        ['10', 'Last digit is 0', '4570'],
        ['11', '(Sum of digits at odd places) − (sum at even places) is 0 or a multiple of 11', '2728: (8 + 7) − (2 + 2) = 11'],
        ['12', 'Divisible by both 3 and 4', '1356'],
        ['13', 'Multiply the last digit by 4 and add it to the rest; repeat. (Or use the 7-11-13 test below.)', '273: 27 + 12 = 39'],
      ],
      note: 'Positions are counted from the right: the units digit is position 1 (odd).',
    },
    {
      t: 'formulas',
      title: 'General and combined rules',
      rows: [
        { name: '2ᵏ and 5ᵏ', formula: 'Check the last k digits', note: '4 = 2² checks the last 2 digits, 8 = 2³ the last 3, 25 = 5² the last 2.' },
        { name: '3 and 9', formula: 'Digit sum divisible by 3 or by 9' },
        { name: '11', formula: '|Σ(odd-place digits) − Σ(even-place digits)| = 0 or a multiple of 11' },
        {
          name: '7, 11 and 13 together',
          formula: '|(sum of odd blocks) − (sum of even blocks)|',
          note: 'Split into 3-digit blocks from the right and add and subtract alternate blocks. If the result is divisible by 7, 11 or 13, so is the number.',
        },
        {
          name: 'Composite divisor N = a × b',
          formula: 'Test a and b separately, provided gcd(a, b) = 1',
          note: 'For 72 test 8 and 9. For 88 test 8 and 11. Do not test 4 and 6 for 24: they share the factor 2.',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Why the 7-11-13 test works',
      text: '1001 = 7 × 11 × 13, and 1000 ≡ −1 (mod 1001). So a number equals the alternating sum of its 3-digit blocks plus a multiple of 1001. For 309,400 the blocks give 400 − 309 = 91 = 7 × 13, so 309400 is divisible by 7 and 13 but not by 11.',
    },
    {
      t: 'callout',
      kind: 'trap',
      title: 'Coprime parts only',
      text: 'A number divisible by 4 and 6 is not necessarily divisible by 24 (12 is divisible by both). Combine tests only for co-prime factors, such as 3 and 8 for 24, or 8 and 9 for 72.',
    },
    {
      t: 'examples',
      title: 'Worked examples: divisibility',
      items: [
        { q: 'Find the digit d so that 53d8 is divisible by 9.', steps: 'Digit sum = 5 + 3 + d + 8 = 16 + d → the next multiple of 9 is 18', a: 'd = 2' },
        { q: 'Find the digit x so that 5x34 is divisible by 11.', steps: 'Odd places (from the right): 4 + x. Even places: 3 + 5 = 8 → (4 + x) − 8 must be 0 or ±11 → x = 4', a: 'x = 4 (5434 = 11 × 494)' },
        { q: 'Is 309400 divisible by 7, 11 or 13?', steps: 'Blocks from the right: 400 and 309 → difference 91 = 7 × 13', a: 'Divisible by 7 and 13, not by 11' },
        { q: 'Is 36036 divisible by 7, 11 and 13?', steps: 'Blocks from the right: 036 and 36 → 36 − 36 = 0, which is a multiple of 7, 11 and 13', a: 'Yes, by all three (36036 = 36 × 1001)' },
      ],
    },

    { t: 'heading', text: 'Factors and multiples' },
    {
      t: 'text',
      text: 'Let the prime factorisation be N = p₁ᵃ × p₂ᵇ × p₃ᶜ × … Then the following results hold.',
    },
    {
      t: 'formulas',
      title: 'Counting and adding factors',
      rows: [
        { name: 'Total number of factors', formula: 'T(N) = (a + 1)(b + 1)(c + 1) …' },
        { name: 'Sum of factors', formula: 'S(N) = [(p₁ᵃ⁺¹ − 1)/(p₁ − 1)] × [(p₂ᵇ⁺¹ − 1)/(p₂ − 1)] × …' },
        { name: 'Product of factors', formula: 'N^(T(N)/2)' },
        { name: 'Pairs of co-prime factors', formula: '2ᵏ⁻¹', note: 'k = number of distinct prime factors. Counts the pairs (x, y) with x × y = N and gcd(x, y) = 1.' },
        {
          name: 'Ways to write N as a product of two factors',
          formula: 'T(N)/2 if N is not a perfect square; (T(N) + 1)/2 if it is',
          note: 'Counted without regard to order: 6 × 10 and 10 × 6 are one way.',
        },
        { name: 'Odd and even factors', formula: 'Odd = product of (exponent + 1) over the odd primes only; Even = T(N) − Odd' },
        { name: 'Perfect square test', formula: 'N is a perfect square ⟺ T(N) is odd', note: 'Equivalently, every prime exponent is even.' },
      ],
    },
    {
      t: 'examples',
      title: 'Worked examples: factors',
      items: [
        { q: 'For N = 360, find the number of factors and the sum of the factors.', steps: '360 = 2³ × 3² × 5 → T = 4 × 3 × 2 = 24 → S = (15/1) × (26/2) × (24/4) = 15 × 13 × 6', a: '24 factors, sum 1170' },
        { q: 'In how many ways can 360 be written as a product of two factors?', steps: '360 is not a perfect square → T/2 = 24/2', a: '12 ways' },
        { q: 'In how many ways can 36 be written as a product of two factors?', steps: '36 = 2² × 3² is a perfect square, T = 9 → (9 + 1)/2', a: '5 ways: 1×36, 2×18, 3×12, 4×9, 6×6' },
        { q: 'How many pairs of co-prime factors does 360 have?', steps: 'k = 3 distinct primes → 2³⁻¹', a: '4 pairs: (1, 360), (5, 72), (8, 45), (9, 40)' },
        { q: 'How many odd factors does 360 have, and how many even?', steps: 'Odd part 3² × 5 → 3 × 2 = 6 odd → even = 24 − 6', a: '6 odd, 18 even' },
      ],
    },

    { t: 'heading', text: 'Unit digit and cyclicity' },
    {
      t: 'text',
      text: 'Only the unit digit of the base matters, and the unit digit of its powers repeats in a cycle of length at most 4. Divide the exponent by 4 and use the remainder.',
    },
    {
      t: 'table',
      title: 'Cycles of unit digits',
      head: ['Base ends in', 'Pattern', 'Period'],
      rows: [
        ['0, 1, 5, 6', 'Always the same digit: 0, 1, 5 or 6', '1'],
        ['4, 9', '4: odd power gives 4, even power gives 6. 9: odd power gives 9, even power gives 1.', '2'],
        ['2, 3, 7, 8', '2: 2, 4, 8, 6. 3: 3, 9, 7, 1. 7: 7, 9, 3, 1. 8: 8, 4, 2, 6.', '4'],
      ],
    },
    {
      t: 'table',
      title: 'Unit digit of aᴱ for bases 2, 3, 7, 8 (by the remainder of E ÷ 4)',
      head: ['Base ends in', 'Remainder 1', 'Remainder 2', 'Remainder 3', 'Remainder 0'],
      rows: [
        ['2', '2', '4', '8', '6'],
        ['3', '3', '9', '7', '1'],
        ['7', '7', '9', '3', '1'],
        ['8', '8', '4', '2', '6'],
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Divisible by 4 means the fourth term',
      text: 'If the exponent is a multiple of 4, take the 4th number in the cycle, not the 0th: 7⁴⁴ ends in the same digit as 7⁴, which is 1.',
    },
    {
      t: 'callout',
      kind: 'trap',
      title: 'Towers and big exponents',
      text: 'For something like 3^(4⁵), work out only the exponent mod 4: 4⁵ is a multiple of 4, so the unit digit is the 4th term of the 3-cycle, namely 1. Do not multiply the exponent out. And for a base ending in 4 or 9, only the odd or even nature of the exponent matters.',
    },
    {
      t: 'examples',
      title: 'Worked examples: unit digits',
      items: [
        { q: 'Find the unit digit of 7¹²³.', steps: '123 = 4 × 30 + 3, remainder 3 → third term of 7, 9, 3, 1', a: '3' },
        { q: 'Find the unit digit of 2⁴⁷ + 3⁴⁷.', steps: '47 leaves remainder 3 → 2³ ends in 8; 3³ ends in 7 → 8 + 7 = 15', a: '5' },
        { q: 'Find the unit digit of 8¹⁰⁰.', steps: '100 is a multiple of 4 → 4th term of 8, 4, 2, 6', a: '6' },
        { q: 'Find the unit digit of 19²⁰²⁵.', steps: 'Base ends in 9, exponent is odd', a: '9' },
        { q: 'Find the unit digit of 3^(4⁵).', steps: 'Exponent 4⁵ is a multiple of 4 → 4th term of 3, 9, 7, 1', a: '1' },
      ],
    },

    { t: 'heading', text: 'Remainders and modular shortcuts' },
    {
      t: 'formulas',
      title: 'Core identities and theorems',
      rows: [
        { name: 'Division identity', formula: 'Dividend = (Divisor × Quotient) + Remainder', note: 'The remainder is always smaller than the divisor.' },
        { name: 'Remainder of a sum or product', formula: 'Take remainders first, then add or multiply, then reduce again', note: 'Remainders can be negative while working: 19 ≡ −1 (mod 20).' },
        { name: 'Fermat’s little theorem', formula: 'aᴾ⁻¹ ÷ P leaves remainder 1', note: 'P is prime and gcd(a, P) = 1.' },
        { name: 'Euler’s totient theorem', formula: 'aᵠ⁽ᵐ⁾ ÷ m leaves remainder 1', note: 'gcd(a, m) = 1. φ(m) = m(1 − 1/p₁)(1 − 1/p₂) … over the distinct primes p of m.' },
        { name: 'Wilson’s theorem', formula: '(P − 1)! + 1 is divisible by P, i.e. (P − 1)! ≡ −1 (mod P)', note: 'P is prime. So (P − 1)! leaves remainder P − 1.' },
        { name: 'Wilson, one step down', formula: '(P − 2)! ÷ P leaves remainder 1', note: 'P is prime.' },
      ],
    },
    {
      t: 'formulas',
      title: 'Algebraic remainder patterns',
      rows: [
        { name: 'Sum of equal odd powers', formula: 'aⁿ + bⁿ is divisible by (a + b) when n is odd' },
        { name: 'Difference of equal powers', formula: 'aⁿ − bⁿ is divisible by (a − b) for every natural n' },
        { name: 'Difference of even powers', formula: 'aⁿ − bⁿ is divisible by (a + b) when n is even' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Cycle trick without theorems',
      text: 'To find the remainder of aⁿ ÷ m, keep multiplying by a and reducing until the remainder returns to 1 (or repeats). The cycle length then gives the answer from n. For 2ⁿ ÷ 7 the remainders go 2, 4, 1, so the cycle is 3.',
    },
    {
      t: 'callout',
      kind: 'trap',
      title: 'Check the conditions',
      text: 'Fermat and Euler need gcd(a, modulus) = 1; Fermat also needs a prime modulus. Using aᴾ⁻¹ ≡ 1 when a is a multiple of P gives a wrong answer (the remainder is 0).',
    },
    {
      t: 'examples',
      title: 'Worked examples: remainders',
      items: [
        { q: 'Find the remainder when 2¹⁰⁰ is divided by 7.', steps: '2³ = 8 ≡ 1 → 100 = 3 × 33 + 1 → 2¹⁰⁰ ≡ 2¹', a: '2' },
        { q: 'Find the remainder when 3¹⁰⁰ is divided by 7 (Fermat).', steps: '3⁶ ≡ 1 (mod 7) → 100 = 6 × 16 + 4 → 3⁴ = 81 = 7 × 11 + 4', a: '4' },
        { q: 'Find the remainder when 3¹⁰⁰ is divided by 10 (Euler).', steps: 'φ(10) = 10 × (1/2) × (4/5) = 4 → 3⁴ ≡ 1 → 100 is a multiple of 4', a: '1' },
        { q: 'Find the remainder when 23 × 29 × 31 is divided by 7.', steps: 'Remainders 2, 1 and 3 → 2 × 1 × 3 = 6', a: '6' },
        { q: 'Find the remainder when 18! is divided by 19, and when 17! is divided by 19.', steps: 'Wilson: 18! ≡ −1 ≡ 18 (mod 19). Wilson one step down: 17! ≡ 1', a: '18 and 1' },
        { q: 'Show that 5²¹ + 3²¹ is divisible by 8.', steps: 'Exponent 21 is odd → aⁿ + bⁿ is divisible by a + b = 5 + 3', a: 'Divisible by 8' },
        { q: 'Is 7²⁰ − 3²⁰ divisible by 4 and by 10?', steps: 'n = 20 is even, so it is divisible by both (7 − 3) = 4 and (7 + 3) = 10', a: 'Yes, by 4 and by 10' },
      ],
    },

    { t: 'heading', text: 'Powers in a factorial (Legendre’s formula)' },
    {
      t: 'formulas',
      title: 'Highest power of a prime in n!',
      rows: [
        { name: 'Highest power of prime p dividing n!', formula: 'Eₚ(n!) = ⌊n/p⌋ + ⌊n/p²⌋ + ⌊n/p³⌋ + …', note: 'Stop when the term becomes 0. ⌊ ⌋ means round down.' },
        { name: 'Trailing zeros of n!', formula: 'Z = ⌊n/5⌋ + ⌊n/25⌋ + ⌊n/125⌋ + …', note: 'Every zero needs a 2 and a 5. There are always more 2s, so count the 5s.' },
        { name: 'Highest power of a composite m = pᵃ × qᵇ', formula: 'min( E_p(n!)/a , E_q(n!)/b ), rounded down', note: 'Compute each prime separately, divide by its exponent in m, take the smaller.' },
      ],
    },
    {
      t: 'examples',
      title: 'Worked examples: factorials',
      items: [
        { q: 'Find the highest power of 3 dividing 50!.', steps: '⌊50/3⌋ = 16, ⌊50/9⌋ = 5, ⌊50/27⌋ = 1 → 16 + 5 + 1', a: '22' },
        { q: 'How many zeros are at the end of 100!?', steps: '⌊100/5⌋ = 20, ⌊100/25⌋ = 4 → 24', a: '24' },
        { q: 'How many zeros are at the end of 200!?', steps: '⌊200/5⌋ = 40, ⌊200/25⌋ = 8, ⌊200/125⌋ = 1 → 49', a: '49' },
        { q: 'Find the highest power of 12 that divides 30!.', steps: '12 = 2² × 3. E₂ = 15 + 7 + 3 + 1 = 26 → 26/2 = 13. E₃ = 10 + 3 + 1 = 14 → 14/1 = 14. Take the smaller', a: '13' },
      ],
    },

    { t: 'heading', text: 'HCF and LCM' },
    {
      t: 'formulas',
      title: 'Core relations',
      rows: [
        { name: 'Product identity (two numbers only)', formula: 'A × B = HCF(A, B) × LCM(A, B)', note: 'Does not hold for three or more numbers.' },
        { name: 'HCF of fractions', formula: 'HCF(a/b, c/d) = HCF(a, c)/LCM(b, d)', note: 'Fractions must be in lowest terms.' },
        { name: 'LCM of fractions', formula: 'LCM(a/b, c/d) = LCM(a, c)/HCF(b, d)', note: 'Fractions must be in lowest terms.' },
        { name: 'Numbers in a ratio', formula: 'Numbers a : b with HCF h are ah and bh, and LCM = abh', note: 'For co-prime a and b.' },
      ],
    },
    {
      t: 'formulas',
      title: 'Standard remainder cases',
      rows: [
        {
          name: 'Largest number dividing x, y, z leaving remainder r in each case',
          formula: 'HCF(x − r, y − r, z − r)',
          note: 'Or, when r is not given, HCF(|x − y|, |y − z|, |z − x|).',
        },
        {
          name: 'Smallest number which, divided by x, y, z, leaves remainder r in each case',
          formula: 'LCM(x, y, z) × k + r',
          note: 'Take k = 1 for the smallest such number above r. Larger k give the other numbers.',
        },
        {
          name: 'Smallest number leaving remainders a, b, c where x − a = y − b = z − c = d',
          formula: 'LCM(x, y, z) × k − d',
          note: 'Take k = 1 for the smallest.',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Which one do I use?',
      text: 'Words like "largest", "greatest" or "divides" point to HCF; "smallest", "least" or "together again" point to LCM. If the same remainder appears, add it back at the end; if the gap to the divisor is constant, subtract it.',
    },
    {
      t: 'callout',
      kind: 'trap',
      title: 'Fractions first reduce, and "A × B" is two numbers only',
      text: 'The fraction rules for HCF and LCM only work on fractions in lowest terms, so reduce 6/9 to 2/3 first. The product identity is for exactly two numbers; for three numbers use prime factorisation.',
    },
    {
      t: 'examples',
      title: 'Worked examples: HCF and LCM',
      items: [
        { q: 'Two numbers have HCF 12 and LCM 180. One of them is 36. Find the other.', steps: '12 × 180 = 2160 → 2160 ÷ 36', a: '60' },
        { q: 'Find the greatest number that divides 245 and 1029 leaving remainder 5 in each case.', steps: 'HCF(245 − 5, 1029 − 5) = HCF(240, 1024)', a: '16' },
        { q: 'Find the smallest number which leaves remainder 5 when divided by 6, 8 and 12.', steps: 'LCM(6, 8, 12) = 24 → 24 + 5', a: '29' },
        { q: 'Find the smallest number which leaves remainders 1, 3, 7 when divided by 6, 8, 12 respectively.', steps: '6 − 1 = 8 − 3 = 12 − 7 = 5 = d → 24 − 5', a: '19' },
        { q: 'Find the HCF and LCM of 2/3, 8/9 and 16/21.', steps: 'HCF = HCF(2, 8, 16)/LCM(3, 9, 21) = 2/63 → LCM = LCM(2, 8, 16)/HCF(3, 9, 21) = 16/3', a: 'HCF 2/63, LCM 16/3' },
        { q: 'Two numbers are in the ratio 3 : 4 and their LCM is 180. Find them.', steps: 'LCM = 3 × 4 × h = 12h = 180 → h = 15', a: '45 and 60' },
      ],
    },
  ],
  practice: [
    { label: 'Divisibility drill', to: '/quant/divisibility' },
    { label: 'Factor pairs', to: '/maths/factor-pairs' },
    { label: 'LCM, HCF and simplification', to: '/speed-math/lcm-hcf-simplification' },
    { label: 'Squares and cubes', to: '/speed-math/squares-cubes' },
    { label: 'Quant Question Bank (filter by topic)', to: '/quant/bank' },
  ],
}

export default doc
