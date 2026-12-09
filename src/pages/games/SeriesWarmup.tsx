import MathSetup from '../../components/MathSetup'
import { generateSeriesWarmupQuestions, type SeriesWarmupDifficulty } from '../../lib/seriesWarmup'
import { validateInteger } from '../../lib/validators'

export default function SeriesWarmup() {
  return (
    <MathSetup
      kind="typed"
      gameId="series-warmup"
      title="Number Series Warm-up"
      intro={
        <p>
          Terms are shown — type the next one, or the one missing from the middle (like 124, 131, 136, ?, 157, 170). This is about instant
          recognition of the standard series (squares, cubes, n² ± n, primes, running totals, digit sums), so the answer is a single number you
          type, not an option to pick. Each series has exactly one sensible answer.
        </p>
      }
      learn={
        <>
          <p>
            <strong>Know these by heart:</strong> squares to 20², cubes to 10³, powers of 2 (to 1024) and 3 (to 729), the first 15 primes.
          </p>
          <p>
            <strong>Neighbours of squares and cubes:</strong> 2, 5, 10, 17, 26 is k² + 1; 7, 26, 63, 124 is k³ − 1; 6, 12, 20, 30 is k² + k.
          </p>
          <p>
            <strong>Running totals:</strong> 1, 5, 14, 30, 55 add 1², 2², 3² … Check the differences: if they are a famous series (squares, primes), it is a running total.
          </p>
          <p>
            <strong>Slow growth, uneven gaps:</strong> check the digit sum. 124, 131, 136, 146, 157, 170: each gap is the digit sum of the term before it
            (124 + 1+2+4 = 131, 131 + 1+3+1 = 136, 136 + 1+3+6 = 146). With a term missing, work forwards from the term before the gap.
          </p>
          <p>
            <strong>Two terms back:</strong> 3, 8, 19, 46, 111: each term is 2 × the previous + the one before it (19 = 2 × 8 + 3, 46 = 2 × 19 + 8). Think of it when growth is a little over double each step and the first two terms look unrelated.
          </p>
          <p>
            <strong>Two series mixed:</strong> if the terms zig-zag, read the odd positions and the even positions separately.
          </p>
        </>
      }
      groups={[
        {
          key: 'difficulty',
          title: 'Difficulty',
          defaultId: 'medium',
          options: [
            { id: 'easy', label: 'Easy', description: 'squares, cubes, primes, powers, n² ± n' },
            { id: 'medium', label: 'Medium', description: 'k³ ± k, running totals, factorials, ×m + c, add the digit sum' },
            { id: 'hard', label: 'Hard', description: 'fourth powers, products of primes, interleaved series, add or subtract the digit sum, 2 × previous + the one before' },
            { id: 'mixed', label: 'Mixed', description: 'a blend of all three' },
          ],
        },
      ]}
      generate={(c, count) => generateSeriesWarmupQuestions(c.difficulty as SeriesWarmupDifficulty, count)}
      validate={validateInteger}
      promptSuffix=", "
      answerHint="next?"
    />
  )
}
