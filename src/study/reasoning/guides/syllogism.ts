import type { StudyDoc } from '../../types'

const doc: StudyDoc = {
  id: 'syllogism',
  title: 'Syllogism',
  summary:
    'Statements such as "All pens are books" and conclusions to judge. A conclusion follows only if it holds in every possible Venn diagram; a possibility needs just one. Includes "Only a few", "can be" conclusions and "Either I or II".',
  practice: [
    { label: 'Play Syllogism', to: '/reasoning/syllogism' },
    { label: 'Syllogism Solver (watch the Venn diagram build)', to: '/reasoning/syllogism-solver' },
  ],
  blocks: [
    { t: 'heading', text: 'How the game works' },
    {
      t: 'bullets',
      title: 'What you are shown',
      items: [
        'Numbered **statements** (2 to 4 of them) about everyday groups: "All pens are books", "No book is a table", "Some chairs are not roads", or "Only a few pens are books".',
        'Then either **two conclusions** (I and II) with the five standard answers (Only I, Only II, Either I or II, Neither, Both), or a **"Which conclusion definitely follows?"** question with five conclusions as options.',
        'Conclusions can be definite ("All pens are tables"), or **possibilities**: "Some pens can be tables", "All pens can be tables", "Some pens may not be tables".',
        'Every verdict comes from an exhaustive check of every possible Venn diagram, and every wrong option is explained afterwards: either the chain of statements that proves a conclusion, or a counter-diagram showing a picture in which it is false. The **Check with Syllogism Solver** button sends a question to the solver, which draws the diagrams step by step.',
      ],
    },
    {
      t: 'bullets',
      title: 'Question types and settings',
      items: [
        '**Conclusions I & II** or **Which follows?** (Both mixes them, about 7 in 10 are the I & II kind).',
        '**Easy:** 2 statements, 3 terms, one-step links, no possibilities. Prelims style.',
        '**Medium:** 3 statements, 4 terms, at least 2-step chains, and possibility conclusions appear (about 3 in 10).',
        '**Hard:** 4 statements and up to 5 terms, at least 3-step chains, "Only a few" statements (about 1 in 5), and more possibility conclusions (nearly half).',
        '**Mixed** goes easy, medium, hard in turn. Number of questions: 3, 5, 8, 12, 16, 20 or 24.',
        'Across a session every answer turns up: Only I and Only II about a fifth each, Neither about a fifth, Both about a fifth, and Either about one in eight (as in a real paper).',
      ],
    },
    {
      t: 'bullets',
      title: 'The ground rules of this game (same as the exam)',
      items: [
        'A conclusion **follows** only if it is true in **every** picture (Venn diagram) that fits the statements. If you can draw even one picture where it is false, it does not follow.',
        'A **possibility** ("Some A can be B", "Some A may not be B", "All A can be B") needs just **one** picture where it is true.',
        'Every group named in a statement has **at least one member**. That is why "All A are B" also gives "Some A are B", and "No A is B" also gives "Some A are not B".',
        'Answer with **Only I**, **Only II**, **Either I or II**, **Neither** or **Both**. A conclusion that merely **may** be true does not count as following (unless it is a "can be" conclusion, which is judged as a possibility).',
        '**"Only a few A are B"** means some A are B **and** some A are not B.',
        'Use the statements only. "Pens are books" may be silly in real life, but in the puzzle it is true.',
      ],
    },

    { t: 'heading', text: 'Shortcuts & tips' },
    {
      t: 'table',
      title: 'The five kinds of statement: what each one tells you',
      head: ['Statement', 'Draw', 'Definitely follows', 'Looks right but does not follow'],
      rows: [
        ['All A are B', 'A circle inside B', 'Some A are B; Some B are A', 'All B are A (B may be bigger)'],
        ['No A is B', 'Two separate circles', 'No B is A; Some A are not B; Some B are not A', 'Some A are B'],
        ['Some A are B', 'Two overlapping circles', 'Some B are A ("some" works both ways)', 'Some A are not B (all the A could be B); possible: All A can be B'],
        ['Some A are not B', 'A part of A outside B', 'Only itself', 'Some B are not A ("some ... not" does not turn round); possible: Some A can be B'],
        ['Only a few A are B', 'Overlap, with a part of A outside B too', 'Some A are B; Some A are not B; Some B are A', 'All A are B; Some B are not A'],
      ],
      note: 'Why "Some A can be B" is possible after "Some A are not B": the A that are not B are only some of the A, so the others may be B.',
    },
    {
      t: 'bullets',
      title: 'Turning a statement round (conversion)',
      items: [
        '**All A are B** also gives **Some B are A**, but never "All B are A".',
        '**No A is B** turns round fully: **No B is A**.',
        '**Some A are B** turns round fully: **Some B are A**.',
        '**Some A are not B** does **not** turn round. Nothing is said about B that is outside A.',
      ],
    },
    {
      t: 'table',
      title: 'Joining two statements through the middle group B (conclusions about A and C)',
      head: ['First statement', 'Second statement', 'What definitely follows'],
      rows: [
        ['All A are B', 'All B are C', 'All A are C; Some A are C; Some C are A'],
        ['Some A are B', 'All B are C', 'Some A are C; Some C are A'],
        ['All A are B', 'No B is C', 'No A is C; No C is A; Some A are not C; Some C are not A'],
        ['Some A are B', 'No B is C', 'Some A are not C'],
        ['No A is B', 'All B are C', 'Some C are not A'],
        ['No A is B', 'Some B are C', 'Some C are not A'],
        ['All B are A', 'All B are C', 'Some A are C; Some C are A (the B group is in both)'],
        ['All B are A', 'Some B are C', 'Some A are C; Some C are A'],
        ['All B are A', 'No B is C', 'Some A are not C'],
        ['All A are B', 'Some B are C', 'Nothing definite (Some A can be C is possible)'],
        ['Some A are B', 'Some B are C', 'Nothing definite (Some A can be C is possible)'],
        ['No A is B', 'No B is C', 'Nothing definite'],
        ['Some A are not B', 'All B are C', 'Nothing definite'],
        ['All A are B', 'All C are B', 'Nothing definite (A and C are both inside B)'],
      ],
      note: 'Every row was checked against the same Venn engine the game uses. "Nothing definite" means no conclusion about A and C follows as a definite statement; possibility conclusions may still hold.',
    },
    {
      t: 'bullets',
      title: 'Why the joins work (the game\'s own rules)',
      items: [
        '**All + All:** the link carries straight through. Pens are inside books, books are inside tables.',
        '**Some + All:** some of the first group are in the middle group, and the whole middle group is inside the third, so those same ones are in the third.',
        '**All + No:** everything in the first group is in the middle group, and the middle group has no member in the third, so the first group has none either.',
        '**Some + No:** the "some" part of the first group is in the middle group, which has no member in the third, so that part is not in the third.',
        '**Some + Some:** nothing definite. Two "some" parts need not be the same things.',
      ],
    },
    {
      t: 'bullets',
      title: 'Possibilities: one picture is enough',
      items: [
        '"Some A can be B" is possible unless the statements force **No A is B** (directly or through a chain).',
        '"All A can be B" is possible unless the statements force **No A is B** or **Some A are not B**.',
        '"Some A may not be B" is possible unless the statements force **All A are B**.',
        'A conclusion that follows definitely is, of course, also possible.',
        'To prove a possibility, draw just one picture that fits all the statements and makes the conclusion true. To kill it, show that a statement or a chain makes the opposite certain.',
      ],
    },
    {
      t: 'bullets',
      title: 'Decode the "Only" statement',
      items: [
        'In banking exams **"Only A are B" turns into "All B are A"**. The group after "Only" is the **bigger** one; the group after "are" sits completely inside it. It does **not** say that all A are B.',
        '**The tie on B.** Besides sitting inside A, **B is tied to A alone**: B can be linked to no other group, as a certainty or as a possibility, unless the statements force the link (for example, if All A are C, then B is inside C too).',
        'Do not mix it up with **"Only a few A are B"**, which means some A are B and some A are not B. The quiz uses "Only a few"; the plain "Only A are B" form appears in some exams, and you can paste it straight into the Syllogism Solver.',
      ],
    },
    {
      t: 'bullets',
      title: 'When the answer is "Either I or II"',
      items: [
        'Choose it only when **neither conclusion follows on its own** and the two are a **complementary pair** about the same two groups, so in every picture one of them is true.',
        'The complementary pairs: **Some A are B** with **No A is B**; **All A are B** with **Some A are not B**.',
        'If one of the two conclusions follows by itself, the answer is not "either": it is Only I, Only II or Both.',
        'If the two conclusions are about different pairs of groups, or are not opposites ("Some" with "All"), "either" is never the answer.',
      ],
    },
    {
      t: 'bullets',
      title: 'Which conclusion definitely follows? (the other format)',
      items: [
        'Exactly one option follows definitely. Test them one at a time and cross out the others.',
        'Throw out options that **contradict** a statement first, then options that are only **possible** (they sound right, but one picture breaks them).',
        'The wrong options are mostly traps: conclusions that could be true in some picture but are not forced, such as a reversed "All", a "Some not" turned round, or a "Some" claim built from two "some" statements.',
      ],
    },
    {
      t: 'bullets',
      title: 'A quick routine',
      items: [
        'Draw each statement in its simplest picture, using the shapes above.',
        'Join the pictures at the groups they share.',
        'For each conclusion, **try to draw a picture where it is false**. Success means it does not follow.',
        'Then check the "Either I or II" pairs, and remember that "can be" statements need only one picture.',
        'A "Some" conclusion needs a statement that guarantees an overlap; an "All" or "No" conclusion must hold in every possible drawing.',
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'The counter-picture test',
      text: 'Instead of proving a conclusion, try to break it: draw a picture that fits every statement but makes the conclusion false. If you can, it does not follow. If every attempt fails, it follows. This one habit settles almost every question.',
    },
    {
      t: 'callout',
      kind: 'trap',
      title: 'The three favourite traps',
      text: '(1) Reversing an "All": "All pens are books" does not give "All books are pens". (2) Turning round "Some A are not B" into "Some B are not A". (3) Concluding "Some A are C" from "Some A are B" and "Some B are C": the two "some" parts can be different things.',
    },

    { t: 'heading', text: 'Worked examples' },
    {
      t: 'examples',
      items: [
        {
          q: 'Statements: All pens are books. All books are tables. Conclusions: I. All pens are tables. II. Some tables are pens.',
          steps:
            'All + All carries through: pens inside books inside tables, so I follows. The pens exist and every pen is a table, so some tables are pens: II follows.',
          a: 'Both conclusions I and II follow',
        },
        {
          q: 'Statements: Some pens are books. No book is a table. Conclusions: I. Some pens are not tables. II. No pen is a table.',
          steps:
            'Some + No: the pens that are books cannot be tables, so some pens are not tables: I follows. The other pens (not books) might be tables, so "No pen is a table" is not certain: II does not follow.',
          a: 'Only conclusion I follows',
        },
        {
          q: 'Statements: All chairs are roads. No road is a tree. Conclusions: I. Some chairs are trees. II. No chair is a tree.',
          steps:
            'All + No: chairs are inside roads and roads never touch trees, so no chair is a tree. II follows, and I says the opposite, so it can never be true.',
          a: 'Only conclusion II follows',
        },
        {
          q: 'Statements: Some pens are books. Some books are tables. Conclusions: I. Some pens are tables. II. All pens are tables.',
          steps:
            'Some + Some: the pens that are books and the books that are tables can be different books. Neither "some" nor "all" is certain. The two conclusions are not opposites, so it is not "either".',
          a: 'Neither conclusion I nor II follows',
        },
        {
          q: 'Statements: All pens are books. Some books are tables. Conclusions: I. Some pens are tables. II. No pen is a table.',
          steps:
            'The pens are inside books, and only some books are tables. A picture where the pens overlap tables fits, and so does one where they do not: I and II are each false in some picture. But "some pens are tables" and "no pen is a table" are a complementary pair, and one of them must be true.',
          a: 'Either conclusion I or II follows',
        },
        {
          q: 'Statements: Some pens are books. All books are tables. Some tables are chairs. Conclusions: I. All chairs are pens. II. Some chairs are not pens.',
          steps:
            'Nothing links chairs to pens definitely: the chairs may all be pens (all inside the pens) or some may not. Neither conclusion is certain. "All chairs are pens" and "Some chairs are not pens" are the other complementary pair (All with Some-not), so one of them is true.',
          a: 'Either conclusion I or II follows',
        },
        {
          q: 'Statements: Some pens are books. No book is a table. Conclusions: I. Some pens can be tables. II. Some books can be tables.',
          steps:
            'The pens that are not books are not tied to tables, so one picture with them inside tables fits: I is possible. "No book is a table" rules out any book being a table, so II can never be true.',
          a: 'Only conclusion I follows',
        },
        {
          q: 'Statements: Only a few pens are books. All books are tables. Conclusions: I. Some pens are tables. II. Some pens are not books.',
          steps:
            '"Only a few pens are books" means some pens are books and some pens are not books: II follows. Those pens that are books are inside books, which are inside tables, so some pens are tables: I follows.',
          a: 'Both conclusions I and II follow',
        },
        {
          q: 'Statements: Only a few pens are books. No book is a table. Conclusions: I. Some pens are not tables. II. All pens can be tables.',
          steps:
            'Some pens are books, and books are never tables, so some pens are not tables: I follows. For II, all the pens would have to be tables, but those pens that are books cannot be, so II is not possible.',
          a: 'Only conclusion I follows',
        },
        {
          q: 'Statements: All pens are books. All books are tables. No table is a chair. Some chairs are roads. Conclusions: I. No pen is a chair. II. Some roads are not pens.',
          steps:
            'Chain: pens inside books inside tables, and no table is a chair, so no pen is a chair (I). The roads that are chairs are not tables, so they are not pens: some roads are not pens (II). Three links for I, and one more for II.',
          a: 'Both conclusions I and II follow',
        },
        {
          q: 'Statements: No sofa is a chair. No chair is a durable item. Only durable items are tables. Conclusions: I. No sofa is a table. II. Some chairs are durable items.',
          steps:
            '"Only durable items are tables" means all tables are durable items, and tables are tied to durable items alone. Nothing links sofas to durable items, so no sofa can be a table: I follows. "No chair is a durable item" directly contradicts II.',
          a: 'Only conclusion I follows',
        },
        {
          q: 'Statements: All pens are books. Some books are tables. No table is a chair. Which conclusion definitely follows? (a) Some pens are tables. (b) Some books are not chairs. (c) No book is a chair. (d) All tables are books. (e) Some pens are not chairs.',
          steps:
            'The books that are tables are not chairs, so some books are not chairs: (b) follows. (a) is not certain (the pens may miss the tables), (c) is not certain (a book that is not a table may be a chair), (d) is not given (only some books are tables, and tables may include non-books), and (e) is not certain (pens that are books outside the tables may be chairs).',
          a: '(b) Some books are not chairs',
        },
      ],
    },
  ],
}

export default doc
