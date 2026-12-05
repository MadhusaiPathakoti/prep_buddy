import type { StudyDoc } from '../../types'

const doc: StudyDoc = {
  id: 'family-tree',
  title: 'Family Tree',
  summary:
    'A short passage describes a family of 6 to 9 people ("N is the brother-in-law of A, who has only one daughter ..."). You rebuild the tree and answer who is related to whom, how many of a kind, or which statement is true.',
  practice: [
    { label: 'Play Family Tree', to: '/reasoning/family-tree' },
    { label: 'Puzzle Solver (draws the family as a tree)', to: '/reasoning/puzzle-solver' },
  ],
  blocks: [
    { t: 'heading', text: 'How the game works' },
    {
      t: 'bullets',
      title: 'What you are shown',
      items: [
        'A passage that starts with a header ("There is a family of seven people spread across two generations") and then gives one statement per line: "X is the brother-in-law of Y", "R, who does not have any siblings, is the mother of P", "G is married to H", "There are three married couples in the family" and so on.',
        'A question about that family, with five options. Each passage has exactly **one** family that fits it; the game builds the passage so that no clue is wasted and no second family fits.',
        'The people are all there is: a relative who is not named does not exist, and a person whose parents are not named has parents outside the puzzle.',
      ],
    },
    {
      t: 'bullets',
      title: 'Question types',
      items: [
        '**How is X related to Y?** Choose the relation from five words (e.g. Brother-in-law, Uncle, Cousin, Niece ...). Read it as "X is the ___ of Y".',
        '**Who is the ___ of Y?** Choose the person from five letters.',
        '**How many ...?** The count of men, women, married couples, unmarried people, people in a generation, or of a person\'s sons, daughters, brothers, sisters, nephews, cousins and so on.',
        '**Which of the following is true?** Five statements of the form "X is the ___ of Y"; one is true (or, in some questions, exactly one is **NOT** true, so read the question stem).',
      ],
    },
    {
      t: 'bullets',
      title: 'Settings',
      items: [
        '**Easy:** 6 people, 2 generations, direct relations (father, mother, son, daughter, brother, sister, husband, wife, grandparents and grandchildren, uncle, aunt, nephew, niece).',
        '**Medium:** 7 or 8 people, 2 generations, and the in-laws (brother-in-law, mother-in-law ...) and cousins. Some unmarried people have children (single parents), and "which statement is NOT true" can appear.',
        '**Hard:** 8 or 9 people, 3 generations, fewer clues so more inference, general words (parent, child, sibling, spouse, grandparent), and "paternal / maternal" uncles, aunts and grandparents. "NOT true" questions are common.',
        '**Mixed** picks a level for each question. Question type: All types, How is X related to Y?, Who is ...?, How many ...?, or Which is true? Number of questions: 5, 10, 15 or 20.',
      ],
    },
    {
      t: 'bullets',
      title: 'Help in the game',
      items: [
        'Press **Solve with Puzzle Solver** on any question to see the family drawn as a tree, then come back to the same question.',
        'The explanation after each answer names the exact link ("N is married to T, a sister of A, who is a parent of P") and prints the whole family in words.',
      ],
    },

    { t: 'heading', text: 'Shortcuts & tips' },
    {
      t: 'bullets',
      title: 'Draw it, do not hold it in your head',
      items: [
        '**One row per generation**, oldest on top. Join a married couple with **=** and hang their children underneath. Write M or F beside each letter as soon as a clue tells you.',
        'Begin with the clues that give the most: a gendered relation (mother, uncle, husband), "is a male", a couple ("G is married to H"), or "does not have any siblings".',
        '**In-laws come from outside.** A person who marries into the family has parents who are not on the chart, and no brothers or sisters on it.',
      ],
    },
    {
      t: 'bullets',
      title: 'Reading the sentences',
      items: [
        '**"who / whom / whose"** refers to the person named just before it: in "N is the brother-in-law of A, who has only one daughter" the daughter is A\'s.',
        '**"and / but"** refers to the first person of the sentence: "X is the uncle of Y and the father of Z" is about X.',
        'A gender is fixed only when the text says so or a relation forces it (mother, uncle, wife ...). A letter tells you nothing about gender.',
        '**"Has only one daughter"** means exactly one daughter in this family, not "at least one". **"Has no siblings"** rules out everyone who has the same parents.',
        'Some passages add whole-family facts ("There are two married couples", "There are no single parents", "There are more women than men"). Use them to count and to rule out shapes.',
      ],
    },
    {
      t: 'table',
      title: 'What the relation words mean in this game',
      head: ['Word', 'Means'],
      rows: [
        ['Brother-in-law / sister-in-law', 'Your husband\'s or wife\'s brother or sister, or your brother\'s or sister\'s husband or wife.'],
        ['Father-in-law / mother-in-law', 'Your husband\'s or wife\'s father or mother.'],
        ['Son-in-law / daughter-in-law', 'Your child\'s husband or wife.'],
        ['Uncle / aunt', 'A parent\'s brother or sister, or their husband or wife (so the husband of your father\'s sister is your uncle).'],
        ['Nephew / niece', 'The son or daughter of your brother or sister, or of your spouse\'s brother or sister.'],
        ['Cousin', 'The child of your uncle or aunt. Cousins are always of the same generation, and may be male or female.'],
        ['Paternal / maternal (hard)', 'On your father\'s side / on your mother\'s side: paternal uncle = father\'s brother; maternal aunt = mother\'s sister.'],
        ['Parent, child, sibling, spouse, grandparent, grandchild (hard)', 'The same relations without a gender.'],
      ],
      note: 'The game does not count the husband or wife of your spouse\'s brother or sister as your brother-in-law or sister-in-law.',
    },
    {
      t: 'bullets',
      title: 'Before you answer',
      items: [
        'Read a relation question as **"X is the ___ of Y"**: the order matters. The father of a girl is not her son.',
        'Check **both ends**: confirm the gender and the generation gap of the answer, then follow the links person by person.',
        'For "how many", list the people you are counting by letter before you count.',
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Use the generation gap to rule out options',
      text: 'Parents, uncles, aunts, fathers-in-law and mothers-in-law are one generation above; sons, daughters, nephews, nieces are one below; brothers, sisters, cousins, spouses and brothers-in-law are the same generation. Cross out options with the wrong gap and the wrong gender first.',
    },
    {
      t: 'callout',
      kind: 'trap',
      title: 'A husband of an aunt is still an uncle',
      text: 'In these puzzles N, the husband of A\'s sister T, is the uncle of A\'s daughter P (not "no relation"). Likewise the wife of your father\'s brother is your aunt. Do not stop at blood relatives.',
    },

    { t: 'heading', text: 'Worked examples' },
    {
      t: 'text',
      text: '**Passage A (six people).** There is a family of six people spread across two generations. K is the husband of M. L is the brother of D, who is the wife of F. B is the sister of L. K is the father of B.',
    },
    {
      t: 'text',
      text: '**Reading it:** K and M are a couple (generation 1). D is F\'s wife, so F came in by marriage. L, D and B are brothers and sisters, B is K\'s daughter, so all three are the children of K and M. The tree: K = M with B (daughter), D (daughter), L (son); D = F.',
    },
    {
      t: 'examples',
      title: 'Questions on Passage A',
      items: [
        {
          q: 'How is F related to L?',
          steps: 'L is D\'s brother, and D is F\'s wife, so L is F\'s wife\'s brother. Read it the right way round: F is L\'s sister\'s husband.',
          a: 'Brother-in-law',
        },
        {
          q: 'Who is the mother-in-law of F?',
          steps: 'F\'s wife is D; D\'s mother is M.',
          a: 'M',
        },
        {
          q: 'How many daughters does K have?',
          steps: 'The children of K are B, D and L. B and D are women, L is a man.',
          a: '2',
        },
      ],
    },
    {
      t: 'text',
      text: '**Passage B (seven people).** There is a family of seven people spread across two generations. N is the brother-in-law of A, who has only one daughter. R, who does not have any siblings is the mother of P. A is the uncle of H, who is a male. T is the mother-in-law of G, who is married to H.',
    },
    {
      t: 'bullets',
      title: 'Reading Passage B, clue by clue',
      items: [
        '**R has no siblings and is P\'s mother:** R is not a sister of anyone, so R is married into the family and R\'s husband is P\'s father.',
        '**A is the uncle of H** and **N is A\'s brother-in-law:** A and T are brother and sister; N is T\'s husband, so H is the son of N and T. A, with R, are P\'s parents.',
        '**T is the mother-in-law of G, who is married to H:** G is H\'s wife, from outside the family.',
        'The tree (the same one the solver finds): Generation 1: A = R and N = T, with A and T brother and sister. Generation 2: H (son of N and T) = G; P (daughter of A and R), unmarried.',
      ],
    },
    {
      t: 'examples',
      title: 'Questions on Passage B',
      items: [
        {
          q: 'How is H related to P?',
          steps: 'H\'s mother T is the sister of A, and A is P\'s father, so H and P are the children of a brother and a sister.',
          a: 'Cousin',
        },
        {
          q: 'How is N related to P?',
          steps: 'N is the husband of T, who is the sister of P\'s father A. The husband of a parent\'s sister counts as an uncle.',
          a: 'Uncle',
        },
        {
          q: 'Who is the brother-in-law of A?',
          steps: 'T is A\'s sister, and T\'s husband is N. (R is A\'s wife, not a brother-in-law; H and P are a generation below.)',
          a: 'N',
        },
        {
          q: 'How many married couples are there in the family?',
          steps: 'The couples are A and R, N and T, H and G.',
          a: '3',
        },
        {
          q: 'Which of these statements is NOT true? (a) T is the aunt of P. (b) R is the mother-in-law of G. (c) H is the cousin of P. (d) G is the daughter-in-law of N. (e) A is the brother of T.',
          steps: 'Check each on the tree. (a) T is A\'s sister, so P\'s aunt: true. (b) G\'s mother-in-law is H\'s mother, T, not R: false. (c) true. (d) G is married to N\'s son H: true. (e) true.',
          a: '(b) R is the mother-in-law of G',
        },
      ],
    },
  ],
}

export default doc
