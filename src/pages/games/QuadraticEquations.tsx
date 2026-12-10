import { Link } from 'react-router-dom'
import MathSetup from '../../components/MathSetup'
import { generateQuadraticQuestions, type QuadraticDifficulty } from '../../lib/quadratic'

export default function QuadraticEquations() {
  return (
    <MathSetup
      kind="mcq"
      gameId="quadratic-equations"
      title="Quadratic Equations"
      intro={
        <p>
          Two quadratic equations, one in x and one in y: decide the relation between x and y, exactly as in the Prelims. Medium and hard sessions
          also include the surd type, like 5x² + 10√5x + 25 = 0. Wrong options eliminate themselves. The review shows the factorisation of each equation
          the root sets, and the signs, sum and product of the roots.
        </p>
      }
      learn={
        <>
          <p>
            <strong>Factorise:</strong> x² − 7x + 12 = 0 → (x − 3)(x − 4) = 0 → x = 3, 4. Find two numbers with product +12 and sum −7.
          </p>
          <p>
            <strong>Signs between the terms (write it with x² positive).</strong> The constant is the product of the roots and the OPPOSITE of the x term is their sum.
          </p>
          <ul className="ml-5 list-disc">
            <li>
              <strong>+ + +</strong> (x² + 5x + 6): product +, sum − → both roots negative (−2, −3).
            </li>
            <li>
              <strong>+ − +</strong> (x² − 5x + 6): product +, sum + → both roots positive (2, 3).
            </li>
            <li>
              <strong>+ + −</strong> (x² + x − 6): product − → one root of each sign, the negative one larger in size (−3, 2).
            </li>
            <li>
              <strong>+ − −</strong> (x² − x − 6): product − → one root of each sign, the positive one larger in size (3, −2).
            </li>
          </ul>
          <p>
            <strong>Sum and product:</strong> roots add up to −b/a and multiply to c/a. Use them to find the roots (two numbers with that sum and product) and to check
            your answer. If both roots of x are positive and both roots of y are negative, x &gt; y without solving. D = b² − 4ac: D &gt; 0 two roots, D = 0 equal
            roots, D &lt; 0 no real roots (no relation can be established).
          </p>
          <p>
            <strong>Quick checks:</strong> a + b + c = 0 means x = 1 is a root (the other is c/a); a − b + c = 0 means x = −1 is a root. Always compare the smallest and largest
            root of each variable, never one root against one root. The full list of formulae is in the{' '}
            <Link to="/study/math/quadratic-equations" className="font-semibold text-indigo-600 dark:text-indigo-400 underline">
              Quadratic Equations chapter of the Formulae Book
            </Link>
            .
          </p>
          <p>
            <strong>Compare the sets:</strong> if every x is bigger than every y → x &gt; y. If the smallest x equals the biggest y → x ≥ y.
            Overlapping ranges, or x and y both always equal → no relation.
          </p>
          <p>
            <strong>Rearranged forms:</strong> x² = 13x − 36 is x² − 13x + 36 = 0. Move everything to one side first.
          </p>
          <p>
            <strong>Leading coefficient &gt; 1:</strong> split the middle term: 6x² − 5x − 6 = (3x + 2)(2x − 3) → x = −2/3, 3/2.
          </p>
          <p>
            <strong>Equations with a surd (medium and hard):</strong> 12x² − 36√3x − 360 = 0. Divide by 12: x² − 3√3x − 30 = 0. The roots are whole multiples of
            the surd, p√3 and q√3, so p + q = 3 and p × q × 3 = −30 → p × q = −10 → p = 5, q = −2. So x = 5√3, −2√3.
          </p>
          <p>
            <strong>Comparing surd roots:</strong> same surd (both √3)? Compare the multiples. Different surds (√2 against √3)? Bring the multiple under the root:
            4√2 = √32 and 3√3 = √27, so 4√2 is larger. Signs first: any negative root is below any positive one.
          </p>
        </>
      }
      groups={[
        {
          key: 'difficulty',
          title: 'Difficulty',
          defaultId: 'medium',
          options: [
            { id: 'easy', label: 'Easy', description: 'x² − 5x + 6 = 0 style, integer roots to 9' },
            { id: 'medium', label: 'Medium', description: 'rearranged equations, roots to 14, repeated roots; at least 40% have surd roots' },
            { id: 'hard', label: 'Hard', description: 'leading coefficient > 1, fractional roots; at least 40% have surd roots' },
            { id: 'mixed', label: 'Mixed', description: 'a blend of all three; surds on the medium and hard questions' },
          ],
        },
      ]}
      generate={(c, count) => generateQuadraticQuestions(c.difficulty as QuadraticDifficulty, count)}
    />
  )
}
