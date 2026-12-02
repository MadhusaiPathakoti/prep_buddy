import ReasoningSetup from '../../components/ReasoningSetup'
import TipsCard from '../../components/TipsCard'
import { generateInputOutputQuestions, workedExample, type InputOutputDifficulty } from '../../lib/inputOutput'

const isNum = (t: string) => /^\d+$/.test(t)

/** Worked example, calculated with the game's own engine so it can never disagree with the rules. */
function WorkedExample() {
  const ex = workedExample()
  const rows = [{ label: 'Input', row: ex.input, moved: null as string | null }, ...ex.steps.map((s, i) => ({ label: `Step ${['I', 'II', 'III', 'IV', 'V'][i]}`, row: s.row, moved: s.chosen as string | null }))]
  return (
    <div className="rounded-2xl bg-white/70 p-4 dark:bg-slate-900/40">
      <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">Worked example — find the rule from these rows:</p>
      <div className="mt-2 space-y-1 overflow-x-auto font-mono text-xs">
        {rows.map((r) => (
          <div key={r.label} className="flex items-center gap-2 whitespace-nowrap">
            <span className="w-14 shrink-0 text-right font-sans text-[11px] font-semibold text-slate-500 dark:text-slate-400">{r.label}</span>
            {r.row.map((t) => (
              <span key={t} className={['rounded px-1.5 py-0.5', t === r.moved ? 'bg-amber-300 font-bold text-slate-900' : isNum(t) ? 'text-indigo-700 dark:text-indigo-300' : 'text-emerald-700 dark:text-emerald-300'].join(' ')}>
                {t}
              </span>
            ))}
          </div>
        ))}
      </div>
      <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm text-slate-700 dark:text-slate-300">
        <li>
          <b>Input → Step I:</b> <b>{ex.steps[0].chosen}</b> jumped to the {ex.steps[0].side === 'L' ? 'left' : 'right'} end. It is a {ex.steps[0].kind === 'num' ? 'number' : 'word'}. Why this one? {ex.steps[0].why.split('. ')[1]}.
        </li>
        <li>
          <b>Step I → Step II:</b> now a {ex.steps[1].kind === 'num' ? 'number' : 'word'}, <b>{ex.steps[1].chosen}</b>, goes to the {ex.steps[1].side === 'L' ? 'left' : 'right'} end — the <em>other</em> kind to the <em>other</em> end. {ex.steps[1].why.split('. ')[1]}.
        </li>
        <li>
          <b>The rule:</b> odd steps — {ex.rule.odd}; even steps — {ex.rule.even}. {ex.rule.how}
        </li>
      </ol>
    </div>
  )
}

export default function InputOutput() {
  return (
    <ReasoningSetup
      gameId="input-output"
      title="Input–Output"
      intro={
        <p>
          A machine rearranges a line of words and numbers, one step at a time. You get one worked example, must spot the hidden rule —
          which item moves, to which end, and what makes it the one chosen — and then apply it to a new input. Every puzzle is checked so
          that no other rule of this kind fits the example and gives a different answer. The review explains it step by step: first how the rule
          shows in the example, then the same rule applied to the new input.
        </p>
      }
      tips={
        <TipsCard
          example={<WorkedExample />}
          sections={[
            {
              heading: 'Find the rule in three looks',
              points: [
                <>
                  <b>Input → Step I:</b> exactly one item has moved, to an end. Note three things: a <b>number or a word</b>, the <b>end</b> (left or right), and <b>which</b> item it was.
                </>,
                <>
                  <b>Step I → Step II:</b> the <b>other kind</b> moves, to the <b>other end</b>. So odd steps (I, III, V) work on one kind and even steps (II, IV, VI) on the other. Items already at an end never move again.
                </>,
                <>
                  <b>Why that item?</b> Test the usual selectors against both steps. A rule that picks the same item in Step I <em>and</em> Step II is almost certainly the right one.
                </>,
              ],
            },
            {
              heading: 'The usual selectors',
              points: [
                <>
                  <b>Numbers:</b> largest · smallest · largest / smallest <em>odd</em> · largest / smallest <em>even</em> · largest / smallest <b>digit sum</b> (e.g. 58 → 5 + 8 = 13).
                </>,
                <>
                  <b>Words:</b> first / last <b>alphabetically</b> · longest / shortest · most / fewest <b>vowels</b> (a, e, i, o, u) · whose <b>last letter</b> comes first in the alphabet.
                </>,
                <>
                  For "odd" or "even" rules, cross out the numbers of the wrong parity first — they are ignored every time.
                </>,
              ],
            },
            {
              heading: 'Shift or swap?',
              points: [
                <>
                  <b>Shift:</b> all the other items slide along and keep their order. Easy to spot: the rest of the row looks unchanged.
                </>,
                <>
                  <b>Swap:</b> the chosen item and the item sitting in the target spot just exchange places. Look at where the item that was at the end went: if it took the chosen item's old place, it is a swap.
                </>,
              ],
            },
            {
              heading: 'Apply it fast',
              points: [
                <>
                  Before the first step, write the <b>numbers</b> and the <b>words</b> in the order the rule picks them (e.g. smallest even first, then the next smallest even …). Those picks are fixed for the whole puzzle.
                </>,
                <>
                  <b>With shift</b> you can write any step directly: after Step k, the items picked so far sit at their ends — the first pick next to the edge, the next pick beside it — and everything else stays in its original order.
                </>,
                <>
                  <b>Check before answering:</b> the line must have the same items as the input, the same count, and the fixed ends must read in pick order.
                </>,
              ],
            },
          ]}
        />
      }
      groups={[
        {
          key: 'difficulty',
          title: 'Difficulty',
          defaultId: 'medium',
          options: [
            { id: 'easy', label: 'Easy', description: '6 items · largest/smallest number, alphabetical word' },
            { id: 'medium', label: 'Medium', description: '6-7 items · odd/even numbers, longest/shortest, swaps' },
            { id: 'hard', label: 'Hard', description: '8-9 items · digit sums, vowels, last letters' },
            { id: 'mixed', label: 'Mixed', description: 'a blend of all three' },
          ],
        },
      ]}
      counts={[3, 6, 9, 12, 18, 24]}
      defaultCount={9}
      generate={(c, count) => generateInputOutputQuestions(c.difficulty as InputOutputDifficulty, count)}
    />
  )
}
