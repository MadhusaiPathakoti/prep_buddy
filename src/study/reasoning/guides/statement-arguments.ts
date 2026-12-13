import type { StudyDoc } from '../../types'

const doc: StudyDoc = {
  id: 'statement-arguments',
  title: 'Statement & Arguments',
  summary:
    'A Mains-level topic: a policy question ("Should X be banned?") followed by two or three arguments. You decide which arguments are strong — relevant, reasoned and significant — and which are weak.',
  practice: [{ label: 'Play Statement & Arguments', to: '/reasoning/statement-arguments' }],
  blocks: [
    { t: 'heading', text: 'How the game works' },
    {
      t: 'bullets',
      title: 'What you are shown',
      items: [
        'A **statement**, usually a question about a policy or decision, e.g. "Should schools be allowed to enforce strict attendance requirements?"',
        'Two **arguments** (Easy, Medium) or three (Hard), each starting with Yes or No and a reason.',
        'Two-argument answers: (a) only I is strong, (b) only II is strong, (c) either I or II is strong, (d) neither is strong, (e) both are strong. Three-argument questions offer five combinations such as "only I and III are strong".',
        'After the session, every question is listed with the answer and a short reason for each argument, ending with "Hence, …".',
      ],
    },
    {
      t: 'bullets',
      title: 'Settings',
      items: [
        '**Easy:** two arguments, the weak one has an obvious flaw.',
        '**Medium:** two or three arguments that both sound reasonable — the weak one hides an assumption, imitation or slogan.',
        '**Hard:** a short passage sets the context; close calls such as a practical difficulty that is strong, or a sensible-sounding argument built on a false premise or an over-claim.',
        '**Mixed** draws from all three. Number of questions: 3, 5, 8, 10, 12 or 15.',
      ],
    },
    { t: 'heading', text: 'Shortcuts & tips' },
    {
      t: 'table',
      title: 'Strong vs weak',
      head: ['Strong argument', 'Weak argument'],
      rows: [
        ['Directly about the statement', 'Irrelevant or only loosely related'],
        ['Gives a reason or fact', 'Opinion, slogan or restatement'],
        ['Names a real, significant consequence', 'Trivial convenience, likes or feelings'],
        ['Universally reasonable', 'Extreme words: all, never, nobody, everyone'],
        ['Fits the Indian context', '"Other countries do it" (imitation)'],
        ['Proportionate remedy', 'Too drastic: "ban it because of litter"'],
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Either vs both',
      text: 'If a Yes argument and a No argument are both strong, the answer is "both are strong", not "either". "Either I or II" is almost never correct.',
    },
    {
      t: 'bullets',
      title: 'Exam habits',
      items: [
        'Ask "what is the goal of this policy?" and check whether each argument speaks to it.',
        'Judge each argument on its own; do not bring in your personal opinion.',
        'Aim for 30–40 seconds per question.',
      ],
    },
  ],
}

export default doc
