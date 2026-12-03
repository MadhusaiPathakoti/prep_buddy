import type { ReactNode } from 'react'
import { CHAINS, EITHER, FORMS, ONLY, type GuideExample, type GuideVerdict } from '../data/syllogismGuide'

const BADGE: Record<GuideVerdict, { label: string; cls: string }> = {
  follows: { label: '✓ Follows', cls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200' },
  'does not follow': { label: '✕ Does not follow', cls: 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-200' },
  possible: { label: '◦ Possible', cls: 'bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-200' },
  'not possible': { label: '✕ Not possible', cls: 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-200' },
}

/** Statements, then each conclusion with its verdict and the reason, all checked against the game's own engine. */
function ExampleBox({ ex, title, conclusionsLabel = 'Conclusions' }: { ex: GuideExample; title?: ReactNode; conclusionsLabel?: string }) {
  return (
    <div className="rounded-xl bg-white/80 p-3 ring-1 ring-amber-200/70 dark:bg-slate-900/40 dark:ring-amber-500/20">
      {title && <div className="mb-1 text-sm font-bold text-slate-800 dark:text-slate-100">{title}</div>}
      {ex.note && <p className="mb-1.5 text-xs italic text-slate-600 dark:text-slate-300">{ex.note}</p>}
      <div className="text-[11px] font-bold uppercase tracking-wide text-slate-400 dark:text-slate-500">Statement{ex.statements.length > 1 ? 's' : ''}</div>
      <ul className="mt-0.5 space-y-0.5 text-sm font-semibold text-slate-800 dark:text-slate-100">
        {ex.statements.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
      <div className="mt-2 text-[11px] font-bold uppercase tracking-wide text-slate-400 dark:text-slate-500">{conclusionsLabel}</div>
      <ul className="mt-1 space-y-1.5">
        {ex.conclusions.map((c) => (
          <li key={c.text} className="text-sm">
            <span className="font-medium text-slate-800 dark:text-slate-100">{c.text}</span>{' '}
            <span className={['whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-bold', BADGE[c.verdict].cls].join(' ')}>{BADGE[c.verdict].label}</span>
            <div className="text-xs text-slate-600 dark:text-slate-300">{c.why}</div>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="text-sm font-bold text-amber-900 dark:text-amber-200">{title}</h3>
      <div className="mt-1.5 space-y-2 text-sm leading-relaxed text-amber-950/80 dark:text-amber-100/80">{children}</div>
    </section>
  )
}

const FORM_ROWS: { key: keyof typeof FORMS; heading: string; picture: string }[] = [
  { key: 'A', heading: 'All A are B', picture: 'Draw A as a circle inside B.' },
  { key: 'E', heading: 'No A is B', picture: 'Draw A and B as two separate circles.' },
  { key: 'I', heading: 'Some A are B', picture: 'Draw the two circles overlapping.' },
  { key: 'O', heading: 'Some A are not B', picture: 'Draw a part of A outside B.' },
  { key: 'FEW', heading: 'Only a few A are B', picture: 'Draw the circles overlapping, with part of A outside B as well.' },
]

/**
 * "Read this before you start" for the Syllogism game: the rules of the game, what each kind of statement tells you (with examples), how
 * to decode an "Only" statement, how two statements join, and when "Either … or" is the answer. The examples come from
 * src/data/syllogismGuide.ts, where every verdict is checked by scripts/verify-syllogism-guide.ts against the game's own engine.
 */
export default function SyllogismGuide() {
  return (
    <details open className="group mt-6 rounded-3xl bg-amber-50 p-5 ring-1 ring-amber-200 dark:bg-amber-500/10 dark:ring-amber-500/30">
      <summary className="flex cursor-pointer list-none items-center justify-between font-semibold text-amber-900 dark:text-amber-200">
        <span>📖 Read this before you start</span>
        <span className="text-xs font-medium text-amber-700 group-open:hidden dark:text-amber-300/80">Show</span>
        <span className="hidden text-xs font-medium text-amber-700 group-open:inline dark:text-amber-300/80">Hide</span>
      </summary>

      <div className="mt-4 space-y-6">
        <Section title="The ground rules">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              A conclusion <b>follows</b> only if it is true in <b>every</b> picture (Venn diagram) that fits the statements. If you can draw even one picture where it is false, it does not follow.
            </li>
            <li>
              A <b>possibility</b> ("Some A <i>can be</i> B", "Some A <i>may not be</i> B", "All A <i>can be</i> B") needs just <b>one</b> picture where it is true.
            </li>
            <li>
              Every group named in a statement has <b>at least one member</b>. That is why "All A are B" also gives "Some A are B".
            </li>
            <li>
              Answer with <b>Only I</b>, <b>Only II</b>, <b>Either I or II</b>, <b>Neither</b> or <b>Both</b>. A conclusion that merely <i>may</i> be true does not count as following.
            </li>
          </ul>
        </Section>

        <Section title="The five kinds of statement — what each one tells you">
          <p>Each example shows what you can safely conclude from a single statement, and what looks right but is not.</p>
          {FORM_ROWS.map((r) => (
            <ExampleBox key={r.key} ex={FORMS[r.key]} title={<>{r.heading} <span className="text-xs font-normal text-slate-500 dark:text-slate-400">— {r.picture}</span></>} />
          ))}
        </Section>

        <Section title={'Decode the "Only" statement'}>
          <p>
            In banking exams, <b>"Only A are B" turns into "All B are A"</b>. The group after <b>"Only"</b> is the <b>bigger</b> one; the group after <b>"are"</b> sits completely inside it. It does <b>not</b> say that all A are B.
          </p>
          <ExampleBox ex={ONLY.plain} title={'"Only durable items are tables."'} />
          <p>
            <b>The tie on B.</b> Besides sitting inside A, <b>B is tied to A alone</b>: B can be linked to no other group — as a certainty <i>or</i> as a possibility — unless the statements force the link (for example, if All A are C, B is inside C too). In this puzzle sofas and chairs have no link to durable items, so tables can never be sofas or chairs:
          </p>
          <ExampleBox ex={ONLY.locked} title="Tables tied to durable items" />
          <p className="text-xs text-amber-900/70 dark:text-amber-100/60">
            Do not mix it up with <b>"Only a few A are B"</b>, which means some A are B <i>and</i> some A are not B (see above). The quiz here uses "Only a few"; the plain "Only A are B" form appears in some exams. You can paste it straight into the Syllogism Solver.
          </p>
        </Section>

        <Section title="Joining two statements">
          <p>Find the group the two statements share (the "middle" group) and join the pictures through it. These five joins cover most questions.</p>
          {CHAINS.map((c) => (
            <ExampleBox key={c.title} ex={c.example} title={<>{c.title} <span className="text-xs font-normal text-slate-500 dark:text-slate-400">— {c.rule}</span></>} />
          ))}
        </Section>

        <Section title={'When the answer is "Either I or II"'}>
          <p>
            Choose it only when <b>neither conclusion follows on its own</b> and the two are a <b>complementary pair</b> about the same two groups — so in every picture one of them is true:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <b>Some A are B</b> and <b>No A is B</b>
            </li>
            <li>
              <b>All A are B</b> and <b>Some A are not B</b>
            </li>
          </ul>
          <ExampleBox ex={EITHER} title="Neither follows alone — but one of them has to be true" conclusionsLabel="Conclusions (I and II)" />
          <p>
            Here the pens may or may not overlap tables, and "some" and "none" cover both cases: the answer is <b>Either conclusion I or II follows</b>.
          </p>
        </Section>

        <Section title="A quick routine">
          <ol className="list-decimal space-y-1 pl-5">
            <li>Draw each statement in its simplest picture, using the shapes above.</li>
            <li>Join the pictures at the groups they share.</li>
            <li>For each conclusion, try to draw a picture where it is false. Success means it does not follow.</li>
            <li>Then check the "Either I or II" pairs, and remember that "can be" statements need only one picture.</li>
          </ol>
        </Section>
      </div>
    </details>
  )
}
