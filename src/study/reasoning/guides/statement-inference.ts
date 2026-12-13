import type { StudyDoc } from '../../types'

const doc: StudyDoc = {
  id: 'statement-inference',
  title: 'Statement & Inference',
  summary:
    'A Mains-level topic: a statement is followed by two or three inferences, and you decide which can be deduced from the given facts alone — no outside knowledge, no added numbers, reasons or groups.',
  practice: [{ label: 'Play Statement & Inference', to: '/reasoning/statement-inference' }],
  blocks: [
    { t: 'heading', text: 'How the game works' },
    {
      t: 'bullets',
      title: 'What you are shown',
      items: [
        'A **statement** — a single fact on Easy and Medium, a short passage on Hard.',
        'Two **inferences** (three on some Hard questions).',
        'Two-inference answers: (a) only I follows, (b) only II follows, (c) either I or II follows, (d) neither follows, (e) both follow. Three-inference questions offer five combinations.',
        'After the session, each question is reviewed with the answer and why each inference does or does not follow.',
      ],
    },
    {
      t: 'bullets',
      title: 'Settings',
      items: [
        '**Easy:** one-line facts; the wrong inference over-generalises, predicts the future or adds a reason.',
        "**Medium:** scope traps — 'only', 'eligible', 'since', 'for the first time'.",
        '**Hard:** passages with two or three inferences that mix stated facts with details the passage never gives.',
        '**Mixed** draws from all three. Number of questions: 3, 5, 8, 10, 12 or 15.',
      ],
    },
    { t: 'heading', text: 'Shortcuts & tips' },
    {
      t: 'table',
      title: 'Follows or not?',
      head: ['Statement says…', 'Follows', 'Does not follow'],
      rows: [
        ['Some guests came from abroad', 'There were guests from abroad', 'All guests came from abroad'],
        ['Only members can use the pool', 'Non-members cannot use it', 'All members use it'],
        ['Results improved since the principal joined', 'Results were weaker before', 'The principal caused it'],
        ['For the first time, more girls passed', 'Never before did more girls pass', 'Girls study harder'],
        ['Website visits tripled, print fell', '—', 'More people read online than in print'],
      ],
    },
    {
      t: 'callout',
      kind: 'trap',
      title: 'Close is not enough',
      text: 'On Hard, the wrong inference usually repeats most of the passage and adds one small new detail — a number, a reason, or a group like "classmates". That one detail is enough to reject it.',
    },
  ],
}

export default doc
