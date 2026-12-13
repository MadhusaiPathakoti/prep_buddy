import type { StudyDoc } from '../../types'

const doc: StudyDoc = {
  id: 'statement-effect',
  title: 'Statement & Effect',
  summary:
    'A Mains-level topic: an event or decision is described and you pick the option that will be its effect — the direct, realistic consequence — while avoiding causes, suggestions and exaggerations.',
  practice: [{ label: 'Play Statement & Effect', to: '/reasoning/statement-effect' }],
  blocks: [
    { t: 'heading', text: 'How the game works' },
    {
      t: 'bullets',
      title: 'What you are shown',
      items: [
        'A **statement** describing an event or decision, e.g. a company launching a long-range electric scooter at affordable prices.',
        'The question "Which of the following will be an effect of the above statement?" — or, on some Hard questions, which will **NOT** be an effect.',
        'Four options in random order, with **(e) None of these** always last.',
        'After the session, each question is reviewed with the answer, why it follows, and why each other option fails.',
      ],
    },
    {
      t: 'bullets',
      title: 'Settings',
      items: [
        '**Easy:** the wrong options are extreme, absurd or unrelated.',
        '**Medium:** the wrong options look reasonable — a cause, a course of action, an opinion or an overstatement — plus some "NOT an effect" and "None of these" questions.',
        '**Hard:** every wrong option stays on topic — an action aimed at the wrong thing (inspecting tiles when the wiring is missing), a cause, a guess needing an extra assumption, or an effect pointing the wrong way.',
        '**Mixed** draws from all three. Number of questions: 3, 5, 8, 10, 12 or 15.',
      ],
    },
    { t: 'heading', text: 'Shortcuts & tips' },
    {
      t: 'table',
      title: 'Effect or trap?',
      head: ['Option looks like…', 'Verdict'],
      rows: [
        ['A direct, realistic consequence with "may / might / likely"', 'Effect'],
        ['The reason the event happened', 'Cause — not an effect'],
        ['Contains "should" or "must"', 'Course of action — not an effect'],
        ['All / every / never / completely / forever', 'Exaggeration — reject'],
        ['What competitors or other states will do', 'Cannot be inferred — reject'],
        ['The opposite of what the event does', 'Wrong direction — reject'],
      ],
    },
    {
      t: 'callout',
      kind: 'trap',
      title: 'Cause vs effect',
      text: 'A cause comes before the event and explains it; an effect comes after and results from it. "Rainfall was below normal" is the cause of a drought, never its effect.',
    },
  ],
}

export default doc
