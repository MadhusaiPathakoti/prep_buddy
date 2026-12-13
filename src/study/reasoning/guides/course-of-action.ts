import type { StudyDoc } from '../../types'

const doc: StudyDoc = {
  id: 'course-of-action',
  title: 'Statement & Course of Action',
  summary:
    'A Mains-level topic: a problem is described, followed by two or three suggested courses of action. A course follows if it is a practical, fair step that solves the problem or reduces its harm.',
  practice: [{ label: 'Play Statement & Course of Action', to: '/reasoning/course-of-action' }],
  blocks: [
    { t: 'heading', text: 'How the game works' },
    {
      t: 'bullets',
      title: 'What you are shown',
      items: [
        'A **statement** describing a problem or situation, e.g. "Several cases of dengue have been reported in a locality."',
        'Two **courses of action** (Easy, Medium) or three (Hard), each a suggested step.',
        'Two-course answers: (a) only I follows, (b) only II follows, (c) either I or II follows, (d) neither follows, (e) both follow. Three-course questions offer five combinations such as "only I and III follow".',
        'After the session, each question is reviewed with the answer and why each course does or does not follow.',
      ],
    },
    {
      t: 'bullets',
      title: 'Settings',
      items: [
        '**Easy:** two courses; the wrong one is plainly extreme or absurd.',
        '**Medium:** two or three courses that sound sensible — the wrong one is impractical, too harsh or misses the problem.',
        '**Hard:** passage statements; traps are courses that sound responsible but are too vague ("improve overall infrastructure"), blame the wrong party, or fix the wrong cause.',
        '**Mixed** draws from all three. Number of questions: 3, 5, 8, 10, 12 or 15.',
      ],
    },
    { t: 'heading', text: 'Shortcuts & tips' },
    {
      t: 'table',
      title: 'Follows or not?',
      head: ['Follows', 'Does not follow'],
      rows: [
        ['Solves the problem or reduces its harm', 'Ignores the problem or makes it worse'],
        ['Practical with normal resources', 'Impractical: ban everything, seal the city'],
        ['Inquiry first, then action against the guilty', 'Punishment without inquiry'],
        ['Targets the people or cause responsible', 'Punishes everyone, including the innocent'],
        ['Fixes the service', 'Gives up the service: close the hospital, stop the trains'],
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Relief now, fix later',
      text: 'A short-term step (tankers while a pipe is repaired) and a long-term step (repair the pipe) can both follow. Do not reject one just because the other is also good.',
    },
  ],
}

export default doc
