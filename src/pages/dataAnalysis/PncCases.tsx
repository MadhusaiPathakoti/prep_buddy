import MathSetup from '../../components/MathSetup'
import { generatePncCases, type PncChoice } from '../../lib/dataAnalysis/pnc'

export default function PncCases() {
  return (
    <MathSetup
      kind="mcq"
      gameId="pnc-cases"
      title="Permutation & Combination Cases"
      back={{ to: '/maths/section/data-analysis', label: 'Data Analysis' }}
      counts={[5, 10, 15, 20]}
      defaultCount={10}
      intro={
        <p>
          Counting questions with conditions: committees, balls, word arrangements, numbers from digits and seating. Every answer is counted twice — by the
          formula shown in the solution and by listing every case — so the key is always right.
        </p>
      }
      learn={
        <>
          <p>
            <strong>Order matters?</strong> Arrangements (seating, words, numbers) use permutations; selections (committees, balls) use combinations.
          </p>
          <p>
            <strong>Together:</strong> tie the group into one unit, then multiply by the ways to arrange inside it. <strong>Never together</strong> = all −
            together. <strong>No two together</strong>: gap method — place the others first, then choose gaps.
          </p>
          <p>
            <strong>At least one</strong> = total − none. <strong>At least / at most k</strong>: add the cases one by one.
          </p>
          <p>
            <strong>Repeated letters:</strong> divide by the factorial of each repeat count (BALLOON: 7! ÷ (2! × 2!)).
          </p>
          <p>
            <strong>Round table:</strong> (n − 1)!. <strong>Digits:</strong> the first digit cannot be 0; for even / divisible by 5, fix the last digit case by
            case.
          </p>
        </>
      }
      groups={[
        {
          key: 'difficulty',
          title: 'Level',
          defaultId: 'pre',
          options: [
            { id: 'pre', label: 'Pre', description: 'exact / at least, vowels together, digits, rows and round tables' },
            { id: 'mains', label: 'Mains', description: 'quarrelling pairs, gap method, odd places, alternate seating, at least one of each colour' },
            { id: 'mixed', label: 'Mixed', description: 'both' },
          ],
        },
      ]}
      generate={(c, count) => generatePncCases(c.difficulty as PncChoice, count)}
    />
  )
}
