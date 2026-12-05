import type { StudyDoc } from '../../types'

const doc: StudyDoc = {
  id: 'digit-positions',
  title: 'Digit Positions',
  summary:
    'The digits of a number are re-arranged in ascending or descending order; then you build the smallest or largest number from the digits at chosen places of the new number, or work out which digits stay put.',
  practice: [{ label: 'Play Digit Positions', to: '/reasoning/digit-positions' }],
  blocks: [
    { t: 'heading', text: 'How the game works' },
    {
      t: 'bullets',
      title: 'What you are shown',
      items: [
        'One sentence with a number (6 to 9 digits, all different) and a re-arrangement: "the digits of the number 73682945 are arranged in descending order within the number", then a question about the new number.',
        'Five options, in increasing order. The explanation afterwards shows the new number, the digits at the chosen places, and how the answer is built.',
      ],
    },
    {
      t: 'bullets',
      title: 'Question types',
      items: [
        '**Form a number:** the smallest or largest 3- or 4-digit number that can be formed using the digits at some places of the new number, e.g. the 1st, 4th, 6th and 8th from the left end (or from the right end).',
        '**Second smallest / second largest** of such a number (hard).',
        '**Difference** between the largest and the smallest number that can be formed from those digits (hard).',
        '**Digits that stay in place:** how many digits (or the sum of the digits) remain at the same position as in the original number.',
        '**Odd / even places only (hard):** only the digits at the odd (or even) places are sorted among themselves, and the others do not move.',
      ],
    },
    {
      t: 'bullets',
      title: 'Settings',
      items: [
        '**Easy:** 6 digits, three-digit smallest / largest, places counted from the left, "how many stay" questions.',
        '**Medium:** 7 or 8 digits, 3 or 4 places, places counted from either end, smallest / largest, and digits that stay in place (how many, or their sum).',
        '**Hard:** 8 or 9 digits, second smallest / second largest, differences, and odd / even places only.',
        '**Mixed** goes easy, medium, hard in turn. Question type: All types, Form a number, or Digits that stay in place. Number of questions: 5, 10, 15 or 20.',
      ],
    },
    {
      t: 'bullets',
      title: 'Fixed rules of this game',
      items: [
        'All the digits of a number are different, so "the digit at a place" and "a digit that stays" are never in doubt.',
        'Places always refer to the **new** number, counted from the end the question names.',
        'The digits you pick are never 0, so a smallest number never needs a leading zero.',
      ],
    },

    { t: 'heading', text: 'Shortcuts & tips' },
    {
      t: 'bullets',
      title: 'The 3-step method',
      items: [
        '**Step 1: write the new number** and number its places under it (1, 2, 3 ...). Sorting all the digits is quick: write them biggest-first for "descending", smallest-first for "ascending".',
        '**Step 2: circle the digits at the places asked for.** The places belong to the **new** number, not the one in the question.',
        '**Step 3: sort only those digits.** Smallest number: increasing order. Largest number: decreasing order.',
      ],
    },
    {
      t: 'bullets',
      title: 'Traps to avoid',
      items: [
        '**"From the right end"**: the 1st place from the right is the **last** digit. In an L-digit number, the Nth from the right is the (L − N + 1)th from the left.',
        'The digits you picked, **left in the order of their places**, are almost never the smallest or the largest: always re-order them.',
        '**Second smallest / second largest:** write the smallest (or largest) number, then swap its **last two digits**.',
        '**Difference of the largest and smallest** number made from the same digits is always a multiple of 9. Use it as a check on your subtraction.',
      ],
    },
    {
      t: 'bullets',
      title: 'How many digits stay in place?',
      items: [
        'Write the old and the new number one under the other and compare **place by place**. Only an exact match counts.',
        'In **ascending** order, a digit stays only if exactly (its place − 1) digits of the number are smaller than it. In **descending** order, only if exactly (its place − 1) digits are larger.',
        'When only the **odd** (or **even**) places are arranged, the other digits do not move at all: sort just those digits among themselves. All the digits at the untouched places count as staying in place.',
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Second smallest in five seconds',
      text: 'Smallest first (digits in increasing order), then swap the last two digits. For 1, 4, 7, 8 the smallest is 1478, so the second smallest is 1487. For the second largest, start from the largest (8741) and swap the last two (8714).',
    },
    {
      t: 'callout',
      kind: 'trap',
      title: 'The two usual wrong options',
      text: 'The game puts these in the options on purpose: the picked digits in the order of their places (not re-sorted), and the places read on the original number instead of the new one. Counting the places from the wrong end is the third.',
    },

    { t: 'heading', text: 'Worked examples' },
    {
      t: 'examples',
      items: [
        {
          q: 'If the digits of 73682945 are arranged in descending order, what is the smallest four-digit number formed using the digits at the 1st, 4th, 6th and 8th place from the left end?',
          steps:
            'New number: 9 8 7 6 5 4 3 2 (places 1 to 8). Places 1, 4, 6, 8 hold 9, 6, 4, 2. Smallest: increasing order of 2, 4, 6, 9.',
          a: '2469',
        },
        {
          q: 'If the digits of 5281947 are arranged in ascending order, what is the largest three-digit number formed using the digits at the 1st, 3rd and 6th place from the right end?',
          steps:
            'New number: 1 2 4 5 7 8 9 (7 digits). From the right: 1st = 9 (7th from the left), 3rd = 7 (5th from the left), 6th = 2 (2nd from the left). Digits 9, 7, 2 in decreasing order.',
          a: '972',
        },
        {
          q: 'If the digits of 61937284 are arranged in descending order, what is the second smallest four-digit number formed using the digits at the 2nd, 3rd, 5th and 8th place from the left end?',
          steps:
            'New number: 9 8 7 6 4 3 2 1. Places 2, 3, 5, 8 hold 8, 7, 4, 1. Smallest: 1478. Swap its last two digits for the second smallest: 1487.',
          a: '1487',
        },
        {
          q: 'If the digits of 492751836 are arranged in ascending order, what is the difference between the largest and the smallest three-digit numbers formed using the digits at the 2nd, 5th and 8th place from the left end?',
          steps:
            'New number: 1 2 3 4 5 6 7 8 9. Places 2, 5, 8 hold 2, 5, 8. Largest: 852; smallest: 258. 852 − 258 = 594 (a multiple of 9, as it should be).',
          a: '594',
        },
        {
          q: 'If the digits of 381627 are arranged in ascending order, how many digits remain at the same position as in the original number?',
          steps:
            'Old: 3 8 1 6 2 7. New: 1 2 3 6 7 8. Compare place by place: 3/1, 8/2, 1/3, 6/6 (same), 2/7, 7/8. Check with the rule: 6 is in place 4 and exactly 3 digits (3, 1, 2) are smaller than it.',
          a: '1',
        },
        {
          q: 'If the digits at the odd positions of 52947186 are arranged among themselves in ascending order while the other digits stay where they are, what is the sum of the digits that remain at the same position?',
          steps:
            'Odd places 1, 3, 5, 7 hold 5, 9, 7, 8. Sorted: 5, 7, 8, 9, put back in the same places: 5 2 7 4 8 1 9 6. The even places (2, 4, 1, 6) never moved, and the 5 in place 1 is also unchanged. Staying: 5, 2, 4, 1, 6, so the count is 5 and the sum is 5 + 2 + 4 + 1 + 6.',
          a: '18',
        },
        {
          q: 'If the digits at the even positions of 48296173 are arranged among themselves in descending order while the other digits stay where they are, what is the largest three-digit number formed using the digits at the 2nd, 4th and 6th place from the left end?',
          steps:
            'Even places 2, 4, 6, 8 hold 8, 9, 1, 3. Sorted descending: 9, 8, 3, 1, put back: 4 9 2 8 6 3 7 1. Places 2, 4, 6 now hold 9, 8, 3. Largest: decreasing order.',
          a: '983',
        },
      ],
    },
  ],
}

export default doc
