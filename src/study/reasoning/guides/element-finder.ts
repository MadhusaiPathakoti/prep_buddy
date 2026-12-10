import type { StudyDoc } from '../../types'

const doc: StudyDoc = {
  id: 'element-finder',
  title: 'Element Finder',
  summary: `A speed drill on one skill: name the element at a place in a row of letters, digits and symbols — the 7th from the left end, the 8th to the right of the 2nd number from the left end, or the same after the row is reversed. Four options, no counting questions.`,
  practice: [{ label: 'Play Element Finder', to: '/reasoning/element-finder' }],
  blocks: [
    { t: 'heading', text: 'How the game works' },
    {
      t: 'bullets',
      title: 'What you are shown',
      items: [
        `You get **one row and five questions on it**. Every question is "Which element is ...?" with **four options** and exactly one right answer.`,
        `Every element appears **once**, so there is always a single answer. Digits are 2 to 9, the vowels are A E I U, and "symbol" means anything that is not a letter or a digit. "Alphabet" means any letter (vowels included), and even or odd apply only to digits.`,
        `**Row length:** easy 14 to 16 elements, medium 18 to 22, hard 26 to 30. **Distance moved:** up to 4 places on easy, 7 on medium, 11 on hard.`,
        `The wrong options are the slips a hurried solver makes: the elements either side of the right one, or the same count taken the other way round. When the answer is "the 2nd number" or "the 3rd symbol", all four options are of that kind.`,
      ],
    },
    {
      t: 'bullets',
      title: 'Question types',
      items: [
        `**From an end:** "the 7th element from the left end", or "the 3rd to the left of the 12th element from the right end".`,
        `**From a kind of element:** "the 8th to the right of the 2nd number from the left end", "the 1st to the left of the 2nd number from the right end", or just "the 3rd symbol from the right end".`,
        `**From a named element:** "the 4th to the left of 'K'".`,
        `**Reversed or dropped row:** "If the series is reversed (written from right to left), ...", and on hard also "If all the digits are dropped from the series, ...".`,
      ],
    },

    { t: 'heading', text: 'Shortcuts & tips' },
    {
      t: 'formulas',
      title: 'The only formulas you need (row of L elements)',
      rows: [
        { name: `n-th from the right end, as a place from the left`, formula: `L + 1 - n`, note: `Number the row from both ends once.` },
        { name: `j-th to the left of X (X at place p)`, formula: `p - j`, note: `X itself is not counted: "1st to the left" is the very next place.` },
        { name: `j-th to the right of X`, formula: `p + j` },
      ],
    },
    {
      t: 'bullets',
      title: 'One routine for every question',
      items: [
        `**Once per row:** count the elements (L) and number the row from the left and from the right, so any place can be read off in one look.`,
        `**1. Find the starting element** (the 11th element from the left end, the 2nd number from the right end, a named element) and note its place p.`,
        `**2. Move j places** to the left (p - j) or the right (p + j). **3. Read the element there.**`,
        `**"The n-th number / symbol / vowel / consonant from an end":** run your finger over **only that kind**, starting from the end named, and ignore everything else.`,
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Reversed row: do not rewrite it',
      text: `For "If the series is reversed, which element is the 2nd to the left of the 11th element from the left end?" **swap left and right in the question**: it becomes the 2nd to the **right** of the 11th element from the **right** end. Read the original row. The same trick works for every reversed question.`,
    },
    {
      t: 'bullets',
      title: 'Traps',
      items: [
        `**An off-by-one slip lands next door**, and the near options are exactly those neighbours. Before you tap, check your place number once more.`,
        `**"From the right end" means count from the right.** Convert to a place from the left first (L + 1 - n) or count backwards; do not count n from the left.`,
        `**Dropped rows (hard):** copy out the survivors once and count places on that new row, not on the original.`,
      ],
    },
    {
      t: 'examples',
      title: 'Worked examples',
      items: [
        {
          q: `Row: H 6 3 S * M 4 X 9 Y 7 @ B & ^ K # 8 5 U C G V F E % J 2 (28 elements). If the series is reversed, which element is the 2nd to the left of the 11th element from the left end?`,
          steps: `Swap left and right: the 2nd to the right of the 11th element from the right end. The 11th from the right is place 28 + 1 - 11 = 18 (the 8). Two places to its right is place 20.`,
          a: `U`,
        },
        {
          q: `Same row. Which element is the 8th to the right of the 2nd number from the left end?`,
          steps: `Numbers only, from the left: 6 (place 2), 3 (place 3). The 2nd number is 3 at place 3. Eight places to its right is place 3 + 8 = 11.`,
          a: `7`,
        },
        {
          q: `Same row. Which element is the 1st to the left of the 2nd number from the right end?`,
          steps: `Numbers only, from the right end: 2 (place 28) is the 1st, 5 (place 19) is the 2nd. The 1st element to the left of place 19 is place 18.`,
          a: `8`,
        },
      ],
    },
  ],
}

export default doc
