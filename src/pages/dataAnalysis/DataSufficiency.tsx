import MathSetup from '../../components/MathSetup'
import { generateDataSufficiency, type DsChoice } from '../../lib/dataAnalysis/sufficiency'

export default function DataSufficiency() {
  return (
    <MathSetup
      kind="mcq"
      gameId="data-sufficiency"
      title="Data Sufficiency"
      back={{ to: '/maths/section/data-analysis', label: 'Data Analysis' }}
      counts={[5, 10, 15, 20]}
      defaultCount={10}
      intro={
        <p>
          A question and some statements: decide which statements give enough data to answer it — you do not need the answer itself. <b>Pre</b> has two
          statements and the standard five options; <b>Mains</b> has three statements, and the right option names every smallest group of statements that is
          enough. The review checks every statement and group, with the equations they give.
        </p>
      }
      learn={
        <>
          <p>
            <strong>Count equations against unknowns.</strong> Two unknowns need two <em>independent</em> equations. A ratio alone (x : y = 3 : 4) is one
            equation, not a value.
          </p>
          <p>
            <strong>Same data in disguise:</strong> &ldquo;the average of x and y is 30&rdquo; and &ldquo;5 years ago the sum was 50&rdquo; both say x + y = 60. Two
            such statements together are still <em>not</em> sufficient.
          </p>
          <p>
            <strong>Sometimes you need less than both values:</strong> saving = income − expenditure, so &ldquo;he spends ₹4,000 less than he earns&rdquo; is
            enough alone.
          </p>
          <p>
            <strong>Pre options:</strong> (a) only I, (b) only II, (c) either alone, (d) even both together not enough, (e) both together needed.
          </p>
          <p>
            <strong>Mains:</strong> test I, II, III alone, then each pair, then all three. Ignore a group if a smaller part of it is already enough.
          </p>
        </>
      }
      groups={[
        {
          key: 'difficulty',
          title: 'Level',
          defaultId: 'pre',
          options: [
            { id: 'pre', label: 'Pre', description: 'two statements: ages, savings, trains, work, profit' },
            { id: 'mains', label: 'Mains', description: 'three statements, three unknowns, combined conditions' },
            { id: 'mixed', label: 'Mixed', description: 'both' },
          ],
        },
      ]}
      generate={(c, count) => generateDataSufficiency(c.difficulty as DsChoice, count)}
    />
  )
}
