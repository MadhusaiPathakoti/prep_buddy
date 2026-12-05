import type { StudyDoc } from '../../types'

const doc: StudyDoc = {
  id: 'syllogism-solver',
  title: 'Syllogism Solver',
  summary:
    'A tool, not a quiz: type or paste a syllogism (or drop a screenshot) and watch the Venn diagram build statement by statement, check each conclusion against the pictures, and see why any answer is right or wrong. This guide explains how to enter a question, what the animation shows, how to read each verdict, and the rules every syllogism follows.',
  practice: [
    { label: 'Open Syllogism Solver', to: '/reasoning/syllogism-solver' },
    { label: 'Play Syllogism', to: '/reasoning/syllogism' },
  ],
  blocks: [
    { t: 'heading', text: 'How the tool works' },
    {
      t: 'bullets',
      title: 'Entering a question',
      items: [
        '**Type or paste** the statements and the conclusions, for example "Statements:" followed by the lines, then "Conclusions:" followed by "I. …" and "II. …". Or drop a **screenshot** (PNG, JPEG or WebP, via drag and drop, Ctrl+V or Choose file). The text is read from the picture by an AI service (Google Gemini) through the app\'s server; only the picture is sent and nothing is saved. **Check the text it produced** and correct it before solving; **Undo** brings your old text back.',
        '**Two kinds of question work.** (1) Conclusions "I." / "II." (answer options such as "Only conclusion I follows" are ignored if you paste them). (2) "Which of the following conclusions definitely follows?" (or "does NOT follow") with options "A." to "E." that are themselves conclusions. The tool accepts up to 6 groups (circles), up to 4 conclusions and up to 5 options.',
        '**Sentence forms it understands:** "All x are y", "No x is y", "Some x are y", "Some x are not y", "Only a few x are y", "Only x are y", and for conclusions also the possibilities "Some x can be y", "Some x may not be y" and "All x can be y". A line it cannot read is listed under **"I couldn\'t read these lines"**.',
        'The **What I understood** panel shows each statement and conclusion with a small badge for its kind (All, No, Some, Some … not, Only a few, Only, Can be, May not be), and the groups that become circles ("→ 4 circles"). If the statements cannot all be true together, you are told they contradict each other: no picture can make them all true.',
        'Press **Solve it, with diagrams**. There are also "Try an example" chips, one for each kind of answer (which follows, either-or, only I, only II, neither, both, a possibility, "only a few"). Your text is kept as a draft in the browser. When the page opens from the Syllogism game, the question is already solved and a **Back to the game** button returns you to the same question.',
      ],
    },
    {
      t: 'bullets',
      title: 'What the screen shows after you solve',
      items: [
        '**Left: the question.** The numbered statements (click one to jump to the step that draws it) and the conclusions, each with a **🔍 Check** button. For a "which follows" question the five options sit in the answer panel, each with its own Check button.',
        '**Right: the Venn stage.** It first **builds the picture one statement at a time** (it plays by itself when the screen opens), then shows **The finished picture**. Controls: restart ⏮, previous ◀, **Play / Pause / Replay**, next ▶, and a row of dots to jump to any step. A caption under the diagram tells you in words what the statement just drawn means.',
        '**The legend:** a **dark dot** means someone is in this region (a group named in a statement always has at least one member), **green** marks the part that makes a conclusion true, **rose** marks the part that makes it false, and **indigo** marks the statement being drawn.',
        '**Check beside a conclusion** shows the picture (or pictures) that prove it or break it. A banner says "Conclusion I is TRUE in this picture" or "FALSE in this picture", with the reasons underneath. If there are several pictures, tabs let you flip between them. **← Back to the build-up** returns to the animation.',
        '**Answer panel** (for questions with two conclusions): the five options **Only conclusion I follows**, **Only conclusion II follows**, **Either conclusion I or II follows**, **Neither conclusion I nor II follows**, **Both conclusions I and II follow**. Pick one: you get a green or red explanation with the points that decide it, each with a **▶ Show picture** button. A wrong option is struck out so you can try another. **Show the answer** reveals the right one. With more than two conclusions you get a verdict list instead of the five options.',
        'A small note below the conclusions repeats the exam rules: every group named has at least one member, "Only a few" means some are and some are not, and a conclusion **follows** only if it is true in every possible picture. A warning in amber appears when the solver has something to point out about your question.',
      ],
    },
    {
      t: 'bullets',
      title: 'Reading each verdict',
      items: [
        '**✓ Follows** (for a definite conclusion): it is true in **every** picture that fits the statements. The solver shows a proof picture, and the green part marks why it must be true.',
        '**✗ Does not follow:** there is at least one picture where it is false. Look at the picture with the rose part and the banner "FALSE in this picture". Sometimes the conclusion is **open** (true in some pictures, false in others, so it merely may be true) and sometimes **never true** (it contradicts the statements). Both are "does not follow".',
        '**✓ Possible** (for "can be" or "may not be" conclusions): there is **one** picture where it is true. **✗ Not possible:** no picture can make it true.',
        'For the answer, combine the two verdicts. Both follow: "Both". Only one: that one. Neither follows alone but the pair is **complementary** (see below): "Either I or II". Otherwise: "Neither".',
        'A conclusion that merely **may** be true never counts as following.',
      ],
    },

    { t: 'heading', text: 'Shortcuts & tips' },
    {
      t: 'bullets',
      title: 'The ground rules',
      items: [
        'A conclusion **follows** only if it is true in **every** picture (Venn diagram) that fits the statements. If you can draw even one picture where it is false, it does not follow.',
        'A **possibility** ("Some A can be B", "Some A may not be B", "All A can be B") needs just **one** picture where it is true.',
        'Every group named in a statement has **at least one member**. That is why "All A are B" also gives "Some A are B".',
        'Answer with **Only I**, **Only II**, **Either I or II**, **Neither** or **Both**. A conclusion that merely **may** be true does not count as following.',
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'A quick routine',
      text: '1. Draw each statement in its simplest picture, using the shapes below. 2. Join the pictures at the groups they share. 3. For each conclusion, **try to draw a picture where it is false**: success means it does not follow. 4. Then check the "Either I or II" pairs, and remember that "can be" statements need only one picture.',
    },
    {
      t: 'table',
      title: 'The five kinds of statement: shape and what you can conclude',
      head: ['Statement', 'Draw', 'Follows', 'Does not follow'],
      rows: [
        ['**All A are B**', 'A as a circle inside B', '"Some A are B", "Some B are A"', '"All B are A" (books may include things that are not pens)'],
        ['**No A is B**', 'A and B as two separate circles', '"No B is A", "Some A are not B"', '"Some A are B"'],
        ['**Some A are B**', 'The two circles overlapping', '"Some B are A" ("some" works both ways round)', '"Some A are not B" (the other A could all be B); but "All A **can** be B" is possible'],
        ['**Some A are not B**', 'A part of A outside B', 'The statement itself', '"Some B are not A" ("Some … not" does not turn round); but "Some A **can** be B" is possible'],
        ['**Only a few A are B**', 'Circles overlapping, with part of A outside B as well', '"Some A are B", "Some A are not B", "Some B are A"', '"All A are B"'],
      ],
      note: '"Only a few A are B" means some A **are** B **and** some A are **not** B.',
    },
    {
      t: 'bullets',
      title: 'Decode the "Only" statement',
      items: [
        'In banking exams, **"Only A are B" turns into "All B are A"**. The group after "Only" is the **bigger** one; the group after "are" sits completely inside it. It does **not** say that all A are B. Example: "Only durable items are tables" is read as "All tables are durable items", so "Some durable items are tables" follows, but "All durable items are tables" does not, and "All durable items can be tables" is only a possibility.',
        '**The tie on B.** Besides sitting inside A, **B is tied to A alone**: B can be linked to no other group (as a certainty **or** as a possibility) unless the statements force the link (for example, if All A are C, then B is inside C too). With "No sofa is a chair", "No chair is a durable item" and "Only durable items are tables", tables can never be sofas: "No sofa is a table" follows, "Some tables can be sofas" is not possible.',
        'Do not mix it up with **"Only a few A are B"**, which means some A are B **and** some A are not B. The game uses "Only a few"; plain "Only A are B" appears in some exams, and you can paste it straight into the solver.',
      ],
    },
    {
      t: 'table',
      title: 'Joining two statements (the five joins that cover most questions)',
      head: ['Join', 'Rule', 'Follows', 'Does not follow'],
      rows: [
        ['**All + All** (All pens are books; All books are tables)', 'The link carries straight through.', '"All pens are tables", "Some tables are pens"', '"All tables are pens"'],
        ['**Some + All** (Some pens are books; All books are tables)', 'Some of the first group are in the middle group, and the whole middle group is inside the third: so those same ones are in the third.', '"Some pens are tables"', '"All pens are tables"'],
        ['**All + No** (All pens are books; No book is a table)', 'Everything in the first group is in the middle group, and the middle group has no member in the third, so the first group has none either.', '"No pen is a table", "Some tables are not pens"', '"Some pens are tables"'],
        ['**Some + No** (Some pens are books; No book is a table)', 'The "some" part of the first group is in the middle group, which has no table, so that part is not a table.', '"Some pens are not tables"', '"No pen is a table" (the pens that are not books might be tables)'],
        ['**Some + Some** (Some pens are books; Some books are tables)', 'Nothing definite: two "some" parts need not be the same things.', 'Nothing definite ("Some pens can be tables" is possible)', '"Some pens are tables"'],
      ],
      note: 'The middle group is the one the two statements share.',
    },
    {
      t: 'bullets',
      title: 'When the answer is "Either I or II"',
      items: [
        'Choose it only when **neither conclusion follows on its own** and the two are a **complementary pair** about the same two groups, so in every picture one of them is true:',
        '**Some A are B** and **No A is B**.',
        '**All A are B** and **Some A are not B**.',
        'Example: statements "Some pens are books" and "Some books are tables" with conclusions "I. Some pens are tables" and "II. No pen is a table": neither is certain, but the pens either overlap tables or they do not, and "some" and "none" cover both cases. The answer is **Either conclusion I or II follows**.',
      ],
    },
    {
      t: 'callout',
      kind: 'trap',
      title: 'Watch out',
      text: '"Some A are not B" does **not** turn round (it does not give "Some B are not A"). "Some A are B" does **not** give "Some A are not B". And "can be" and "may not be" conclusions need only **one** picture, while definite conclusions need **every** picture.',
    },

    { t: 'heading', text: 'Worked examples' },
    {
      t: 'examples',
      items: [
        {
          q: 'Either I or II. Statements: All clocks are keys. Some keys are not mobiles. No mobile is a car. All cars are tables. Conclusions: I. No clock is a mobile. II. Some clocks are mobiles.',
          steps:
            'Clocks sit inside keys, but nothing says whether the clocks overlap the mobiles: the "keys that are not mobiles" can be the clocks, or the clocks can reach into the mobiles. In one picture "No clock is a mobile" is true, in another "Some clocks are mobiles" is true. Neither follows alone, but "no" and "some" about the same two groups are a complementary pair, so one of them is true in every picture.',
          a: 'Either conclusion I or II follows',
        },
        {
          q: 'Only II. Statements: Some cars are roads. All roads are trees. Conclusions: I. All cars are trees. II. Some cars are trees.',
          steps:
            'Join "Some + All": the cars that are roads are inside trees, so "Some cars are trees" follows. The cars that are not roads may stand outside trees, so "All cars are trees" does not follow.',
          a: 'Only conclusion II follows',
        },
        {
          q: 'A possibility. Statements: All lamps are boxes. Some boxes are bags. Conclusions: I. Some lamps can be bags. II. No lamp is a bag.',
          steps:
            'The bags that are boxes may be the lamps, or may be other boxes. One picture where the lamps overlap the bags exists, so the "can be" conclusion I holds. Conclusion II is definite and is false in that same picture, so it does not follow.',
          a: 'Only conclusion I follows',
        },
        {
          q: '"Only a few". Statements: Only a few pens are books. All books are tables. Conclusions: I. Some pens are tables. II. Some pens are not tables.',
          steps:
            '"Only a few pens are books" means some pens are books and some pens are not. The pens that are books are inside tables, so "Some pens are tables" follows. The pens that are not books may or may not be tables, so "Some pens are not tables" is not certain.',
          a: 'Only conclusion I follows',
        },
        {
          q: 'Both follow. Statements: Some apples are fruits. All fruits are sweet. No sweet is sour. Conclusions: I. Some apples are not sour. II. No fruit is sour.',
          steps:
            'Fruits are inside sweet things, and no sweet thing is sour, so "No fruit is sour" is certain (All + No). The apples that are fruits are therefore not sour, so "Some apples are not sour" is certain too (Some + No chained through the fruits).',
          a: 'Both conclusions I and II follow',
        },
        {
          q: 'Neither follows. Statements: Some birds are flowers. Some flowers are stones. Conclusions: I. Some stones are birds. II. All birds are stones.',
          steps:
            'Some + Some gives nothing definite. Both conclusions are open: each is true in some pictures and false in others. They are not a complementary pair either ("Some stones are birds" and "All birds are stones" are not "some" and "none"), so it is not "Either I or II".',
          a: 'Neither conclusion I nor II follows',
        },
        {
          q: '"Which follows?" Statements: All hills are rivers. Only a few hills are boxes. All mobiles are rivers. All boxes are tables. Some rivers are not tables. Which of the following definitely follows? A. Some boxes are not tables. B. All mobiles are tables. C. Some boxes are not mobiles. D. Some tables are hills. E. No table is a hill.',
          steps:
            '"Only a few hills are boxes" means some hills are boxes, and all boxes are tables, so some hills are tables: D follows. A contradicts "All boxes are tables" and E contradicts the hills that are boxes (they are tables), so both are false in every picture. B and C are open: they may be true or false depending on the picture, so they do not definitely follow.',
          a: 'D. Some tables are hills',
        },
        {
          q: 'The tie in an "Only" statement. Statements: No sofa is a chair. No chair is a durable item. Only durable items are tables. Conclusions: I. No sofa is a table. II. Some tables can be sofas.',
          steps:
            '"Only durable items are tables" becomes "All tables are durable items", and tables are tied to durable items alone. Nothing links sofas to durable items, so no table can be a sofa: "No sofa is a table" follows and "Some tables can be sofas" is not possible.',
          a: 'Only conclusion I follows',
        },
      ],
    },
  ],
}

export default doc
