import type { StudyDoc } from '../../types'

const doc: StudyDoc = {
  id: 'blood-relations',
  title: 'Blood Relations',
  summary:
    'Work out how two people are related from a pointing statement, a string of coded symbols or a whole family described in clues. Learn the chain method, the relation table and the traps that cost marks.',
  practice: [
    { label: 'Play Blood Relations', to: '/reasoning/blood-relations' },
    { label: 'Play Family Tree', to: '/reasoning/family-tree' },
    { label: 'Open Puzzle Solver (draws family trees)', to: '/reasoning/puzzle-solver' },
  ],
  blocks: [
    { t: 'heading', text: 'How the game works' },
    {
      t: 'bullets',
      title: 'What you are shown',
      items: [
        'Every question is a 5-option multiple choice. The answer is worked out from an explicit family tree built while the question is made, so it is exact and never a matter of opinion.',
        'You can tap **Show a hint**, **Skip**, and keep trying: a wrong option is crossed out and you may pick again. At the end the review shows the full chain of relations for each question, and you can replay the ones you missed.',
        'The four wrong options are near misses: the same gender and a nearby generation as the right answer (for example "Maternal aunt" is surrounded by "Paternal aunt", "Maternal uncle" and so on). So check gender and generation separately, then side (father\'s or mother\'s).',
      ],
    },
    {
      t: 'bullets',
      title: 'The three question types',
      items: [
        '**Pointing statements.** "Pointing to a woman, Meera said, \'She is the daughter of the wife of my father\'s brother.\' How is the woman related to Meera?" The statement is worded either as a possessive chain ("my father\'s brother\'s wife") or a nested chain ("the son of the wife of the brother of my father"). Sometimes a link says **only** ("my father\'s only brother").',
        '**Coded relations.** Symbols stand for relations, e.g. "P + Q means P is the father of Q; P − Q means P is the sister of Q". You get an expression such as "A − B + C" and must say how the first letter is related to the last.',
        '**Family sets.** A block of clues about 6 to 10 relatives ("Mohan is the husband of Sita. Ravi is the son of Mohan…"), then up to three questions on the same family. The questions are either "How is X related to Y?" (pick the relation) or "Who is the [relation] of Y?" (pick a name).',
      ],
    },
    {
      t: 'bullets',
      title: 'Settings',
      items: [
        '**Difficulty. Easy:** pointing statements of 2-3 links of blood relations, coded chains of 2 links with 4 symbols, families of 6 people. **Medium:** 3-4 links with in-laws, 3-link codes with 5 symbols, 8-member families. **Hard:** 4-5 links with a spouse in the chain plus tricks, 4-5 link codes with 6 symbols, 10-member families (and some clues say "X is the brother of Y" instead of naming the parent). **Mixed** rotates easy, medium, hard.',
        '**Question type.** All types (about half pointing, a quarter coded, a quarter family), or only Pointing statements, Coded relations or Family sets.',
        '**Number of questions:** 8, 12, 16, 20 or 24.',
        'The answers use these words: father, mother, son, daughter, brother, sister, husband, wife, paternal / maternal grandfather and grandmother, grandson, granddaughter, great-grandparents and great-grandchildren, paternal / maternal uncle and aunt, nephew, niece, cousin, and the in-laws (father-, mother-, brother-, sister-, son-, daughter-in-law).',
        'The game never asks a step that would be truly ambiguous in an exam (for example "my father\'s son" when you could be that son). In a real paper you must watch for exactly that trap, see below.',
      ],
    },

    { t: 'heading', text: 'Shortcuts & tips' },
    {
      t: 'callout',
      kind: 'tip',
      title: 'The one routine that solves everything',
      text: 'Start from the person the question is about. Follow the relations **one at a time**, and write down each person you meet **with their gender** (+ for male, − for female). Never try to jump two links in your head. After the last link, name the relation of the final person to the starting person.',
    },
    {
      t: 'bullets',
      title: 'Reading a pointing statement',
      items: [
        '**Possessive chain** ("my father\'s brother\'s wife\'s daughter"): read it **left to right**. Me → father → his brother → his wife → her daughter.',
        '**Nested chain** ("the daughter of the wife of the brother of my father"): read it **from the end, inside out**. The first person is the one next to "my" (my father), then the brother, then the wife, then the daughter. Turn it into a possessive chain before you start.',
        '**"Only"** ("my father\'s only brother", "the only son of …"): it tells you there is exactly one such person, so there is no choice to make about who is meant. Just follow it like any other link.',
        'The speaker is **"me"**. The question is always "how is the pointed person related to the speaker".',
        '"Pointing to a **man**/**woman**" tells you the final person\'s gender. Use it to choose between son/daughter, uncle/aunt, nephew/niece and so on.',
      ],
    },
    {
      t: 'bullets',
      title: 'Coded relations: the symbol method',
      items: [
        '**Step 1 – decode.** Write every symbol next to its meaning: "+" = father of, "−" = sister of, "×" = wife of, and so on. "P # Q means P is the **mother of** Q" always means the **left** person is the relation holder.',
        '**Step 2 – split the expression into pairs.** "A − B + C" is the two statements "A − B" and "B + C", so A is the sister of B, and B is the father of C.',
        '**Step 3 – walk backwards from the last letter.** You are asked how the first letter is related to the last, so start at the last letter and follow the pairs leftwards: C\'s father is B, B\'s sister is A. Now name A\'s relation to C: A is C\'s father\'s sister, a **paternal aunt**.',
        '**Gender comes from the relation word**, never from the letter. "Father" fixes the person as male, "wife" as female. The other person in a pair stays unknown until another pair fixes it.',
      ],
    },
    {
      t: 'bullets',
      title: 'Family sets and puzzles with many clues',
      items: [
        '**Sketch the tree first.** Couples side by side (draw the marriage with ═), their children in a row beneath, the oldest generation on top. The same legend the Puzzle Solver uses: [+] for a man, [–] for a woman, ═ married, a bracket for brothers and sisters, a vertical line for parent to child.',
        'Go through the clues one at a time and attach each person where the clue puts them. A clue that does not attach to anyone yet: note it on the side and return to it.',
        'Brothers and sisters share the same parents. Two people who are both children of the same couple are siblings; a husband and wife are of the same generation and are not blood relatives.',
        'For "Who is the … of Y?" **count the steps from Y** on the tree, one per line you cross. For "How is X related to Y?" go the other way: start at Y, end at X.',
        'Every person named exists; a relative who is not named does not exist, except the parents of the oldest generation, who sit outside the puzzle.',
        'Easy family sets state the clues in tree order (couple, then their children). Harder ones shuffle the clues and may give "X is the brother of Y" instead of naming a parent, so a clue may only fit after another one has been placed.',
      ],
    },
    {
      t: 'bullets',
      title: 'Generation lines (the quickest sanity check)',
      items: [
        'Give every relation a generation number relative to the starting person (you = 0): parent, uncle, aunt, parent-in-law = **+1**; grandparent = **+2**; great-grandparent = **+3**; child, nephew, niece, son/daughter-in-law = **−1**; grandchild = **−2**.',
        'Brother, sister, husband, wife, cousin and brother/sister-in-law are in **your own generation (0)**.',
        'Add the generation numbers along the chain. If the total says +1 the answer must be an uncle, aunt or parent type; if 0, a sibling, spouse or cousin type; if −1, a child, nephew, niece type. This often removes three of the five options in seconds.',
        'Then decide the side (paternal or maternal), and the gender from the last word of the chain.',
      ],
    },
    {
      t: 'callout',
      kind: 'trap',
      title: 'Traps that cost marks',
      text: '"My father\'s son" can be **you** (if you are male). "My mother\'s only child" **is** you. "My father\'s only daughter" is your sister only if you are not female. Always ask "could this person be me?" before you name a new person in the chain. Also keep blood relatives and relatives by marriage apart: "my father\'s sister" is a paternal aunt, but "the wife of my father\'s brother" is an aunt by marriage, and her daughter is still your cousin.',
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Sibling shortcut',
      text: 'Your child\'s brother is your son (if he is the only brother) and your child\'s sister is your daughter. So "the only brother of my daughter" is simply "my son", and "the wife of the only brother of my daughter" is your **daughter-in-law**. Collapse such "child, then sibling" pairs the moment you see them.',
    },
    {
      t: 'table',
      title: 'Relation table: common chains and what they equal',
      head: ['Chain from you', 'Equals'],
      rows: [
        ["Father's father / Father's mother", 'Paternal grandfather / grandmother'],
        ["Mother's father / Mother's mother", 'Maternal grandfather / grandmother'],
        ["Father's brother / Father's sister", 'Paternal uncle / paternal aunt'],
        ["Mother's brother / Mother's sister", 'Maternal uncle / maternal aunt'],
        ["Child of father's or mother's brother or sister", 'Cousin'],
        ["Brother's or sister's son / daughter", 'Nephew / niece'],
        ["Son's wife / Daughter's husband", 'Daughter-in-law / son-in-law'],
        ["Husband's or wife's father / mother", 'Father-in-law / mother-in-law'],
        ["Husband's or wife's brother; sister's husband", 'Brother-in-law'],
        ["Husband's or wife's sister; brother's wife", 'Sister-in-law'],
        ["Son's son / Daughter's daughter", 'Grandson / granddaughter'],
        ["Grandson's son", 'Great-grandson'],
        ["Father's wife (only wife) / Mother's husband", 'Mother / father'],
        ["Daughter's brother / Son's sister", 'Your son / your daughter'],
      ],
      note: 'These are the exact relations the game uses for answers. The exam sometimes also asks for "uncle" meaning a mother\'s or father\'s sister\'s husband; the game does not ask that one.',
    },
    {
      t: 'table',
      title: 'Which relation words fix the gender?',
      head: ['Male for certain', 'Female for certain', 'Not fixed (need another clue)'],
      rows: [
        ['father, son, brother, husband', 'mother, daughter, sister, wife', 'cousin, spouse, parent, child'],
        ['grandfather, grandson, uncle, nephew', 'grandmother, granddaughter, aunt, niece', 'sibling, friend, person, in-law (unless it says father-in-law, etc.)'],
      ],
      note: 'A name or a letter never tells the gender. Only the relation words do.',
    },

    { t: 'heading', text: 'Worked examples' },
    {
      t: 'examples',
      items: [
        {
          q: 'Pointing statement, easy. Pointing to a woman, Meera said, "She is the daughter of the wife of my father\'s brother." How is the woman related to Meera?',
          steps:
            'Meera → her father → his brother (paternal uncle) → his wife (the uncle\'s wife, an aunt) → her daughter. The daughter of my paternal uncle and his wife is the child of my father\'s brother.',
          a: 'Cousin',
        },
        {
          q: 'Nested chain with "only". Pointing to a man, Arun said, "He is the only son of the father of my mother." How is the man related to Arun?',
          steps:
            'Read from the inside: my mother → her father (maternal grandfather) → his only son. A son of my mother\'s father, who is not me and not my father, is my mother\'s brother.',
          a: 'Maternal uncle',
        },
        {
          q: 'Spouse in the chain. Pointing to a man, Chetan said, "He is the husband of my mother\'s only daughter." How is the man related to Chetan?',
          steps:
            'Chetan is a man. Chetan → mother → her only daughter (not Chetan, so his sister) → her husband. A sister\'s husband is a brother-in-law.',
          a: 'Brother-in-law',
        },
        {
          q: 'Sibling shortcut. Pointing to a woman, Ramesh said, "She is the wife of the only brother of my daughter." How is the woman related to Ramesh?',
          steps:
            'Ramesh → his daughter → her only brother (that is Ramesh\'s son) → his wife. The wife of my son is my daughter-in-law.',
          a: 'Daughter-in-law',
        },
        {
          q: 'The "is it me?" trap. Pointing to a photograph, Rekha said, "He is the son of my mother\'s only child." How is the man in the photograph related to Rekha?',
          steps:
            'Rekha\'s mother\'s only child is Rekha herself, because there is no other child. So "the son of my mother\'s only child" is the son of Rekha.',
          a: 'Son',
        },
        {
          q: 'Coded relations, easy. "P @ Q means P is the sister of Q. P # Q means P is the mother of Q." In "A @ B # C", how is A related to C?',
          steps:
            'Split into pairs: A @ B means A is the sister of B; B # C means B is the mother of C. Walk back from C: C\'s mother is B; B\'s sister is A. A is the sister of C\'s mother.',
          a: 'Maternal aunt',
        },
        {
          q: 'Coded relations, medium. "P − Q means P is the son of Q. P + Q means P is the father of Q. P % Q means P is the wife of Q." In "A − B + C % D", how is A related to D?',
          steps:
            'Pairs: A − B (A is B\'s son), B + C (B is C\'s father), C % D (C is D\'s wife). Walk back from D: D\'s wife is C; C\'s father is B; B\'s son is A. A and C are children of the same father, so A is C\'s brother, and C is D\'s wife. A is the brother of D\'s wife.',
          a: 'Brother-in-law',
        },
        {
          q: 'Family set. Mohan is the husband of Sita. Ravi is the son of Mohan. Geeta is the daughter of Sita. Nisha is the wife of Ravi. Tina is the daughter of Nisha. Dev is the husband of Geeta. Kunal is the son of Dev. (a) How is Tina related to Mohan? (b) How is Kunal related to Ravi? (c) How is Dev related to Ravi? (d) Who is the mother-in-law of Nisha?',
          steps:
            'Tree: Mohan ═ Sita (top). Their children: Ravi (son) and Geeta (daughter). Ravi ═ Nisha, with daughter Tina. Geeta ═ Dev, with son Kunal. (a) Tina\'s father Ravi is Mohan\'s son, so Tina is Mohan\'s son\'s daughter. (b) Kunal\'s mother Geeta is Ravi\'s sister, so Kunal is a sister\'s son. (c) Dev is the husband of Ravi\'s sister. (d) Nisha\'s husband is Ravi, and Ravi\'s mother is Sita.',
          a: '(a) Granddaughter, (b) Nephew, (c) Brother-in-law, (d) Sita',
        },
      ],
    },
  ],
}

export default doc
