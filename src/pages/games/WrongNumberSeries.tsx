import MathSetup from '../../components/MathSetup'
import { generateSeriesGameQuestions, type SeriesGameDifficulty } from '../../lib/numberSeriesGames'

export default function WrongNumberSeries() {
  return (
    <MathSetup
      kind="mcq"
      gameId="wrong-number-series"
      title="Wrong Number Series"
      intro={
        <p>
          A series follows a rule, but one term has been changed. Find the wrong number, as in the Prelims and Mains. Only one term can be the odd one out under any
          sensible rule, and the review shows the corrected series and the rule behind it.
        </p>
      }
      learn={
        <>
          <p>
            <strong>Find the rule from the safe end.</strong> The wrong term is rarely the first or last one you test. Look at the differences: they go smoothly, then
            break for two neighbouring gaps. The term between those two broken gaps is the wrong one.
          </p>
          <p>
            <strong>Check three things in turn:</strong> differences (+, ×), near squares or cubes, and whether each term uses the one or two before it.
          </p>
          <p>
            <strong>Two-before series:</strong> in 3, 8, 19, 46, 112, 268 each term is 2 × the previous term + the term before that (19 = 2 × 8 + 3, 46 = 2 × 19 + 8, 111 = 2 × 46 + 19).
            112 should be 111, so 112 is wrong, even though the differences look messy.
          </p>
          <p>
            <strong>A wrong first or second term</strong> is easy to miss: test the rule from the other end and see which term the rule cannot reach.
          </p>
        </>
      }
      groups={[
        {
          key: 'difficulty',
          title: 'Difficulty',
          defaultId: 'medium',
          options: [
            { id: 'easy', label: 'Easy', description: 'steady steps, ×a + b, growing steps, squares, cubes' },
            { id: 'medium', label: 'Medium', description: 'squares of differences, primes, alternating operations, 2 × previous + the one before' },
            { id: 'hard', label: 'Hard', description: 'cube steps, ×1, ×2, ×3…, n² or n added, two series mixed, sum of the previous two, a × previous + b × the one before' },
            { id: 'mixed', label: 'Mixed', description: 'a blend of all three' },
          ],
        },
      ]}
      counts={[10, 15, 20, 30]}
      defaultCount={15}
      generate={(c, count) => generateSeriesGameQuestions('wrong', c.difficulty as SeriesGameDifficulty, count)}
    />
  )
}
