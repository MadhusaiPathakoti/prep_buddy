import MathSetup from '../../components/MathSetup'
import { generateSeriesGameQuestions, type SeriesGameDifficulty } from '../../lib/numberSeriesGames'

export default function MissingNumberSeries() {
  return (
    <MathSetup
      kind="mcq"
      gameId="missing-number-series"
      title="Missing Number Series"
      intro={
        <p>
          One term of the series is replaced by a question mark: work out the rule and pick the number that belongs there, exactly as in the Prelims and Mains. The
          hole can sit anywhere, so you may have to run the rule backwards. Every series has one provable answer, and the review shows the rule behind each one.
        </p>
      }
      learn={
        <>
          <p>
            <strong>Step 1, the differences.</strong> Subtract neighbouring terms. A steady gap is an AP; gaps that grow by a fixed amount, or are squares, cubes or
            primes, point to a difference series.
          </p>
          <p>
            <strong>Step 2, the ratios.</strong> Fast growth means ×a ± c, ×1, ×2, ×3… ± c, or powers. Check whether each term is the previous one times a small number plus or minus something.
          </p>
          <p>
            <strong>Step 3, near squares and cubes.</strong> 26, 37, 50, 65 are n² + 1; 7, 26, 63 are n³ − 1.
          </p>
          <p>
            <strong>Step 4, use the terms before it.</strong> 3, 8, 19, 46, 111, 268: each term is 2 × the previous term + the term before that (19 = 2 × 8 + 3, 46 = 2 × 19 + 8,
            111 = 2 × 46 + 19). The first two terms look unrelated; the rule starts from the third. Try this when the growth is a little over double each time.
          </p>
          <p>
            <strong>A hole in the middle:</strong> if the gap is early, work from the end towards it. For the example 3, 8, ?, 46, 111, 268, the last three terms give 46 + 2 × 111 = 268,
            and the ? is the number that makes 2 × ? + 8 = 46.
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
      generate={(c, count) => generateSeriesGameQuestions('missing', c.difficulty as SeriesGameDifficulty, count)}
    />
  )
}
