import type { StudyDoc } from '../../types'

const doc: StudyDoc = {
  id: 'alpha-num-series',
  title: 'Alphanumeric Series',
  summary: `You study one long row of letters, digits and symbols (or a row of single-digit numbers) and answer five questions on it: which element is 12th to the left of the 15th from the right, how many sit between two others, and what changes when the row is dropped, reversed or edited. One routine per row and one formula per question type brings each answer under 10 seconds.`,
  practice: [{ label: 'Play Alphanumeric Series', to: '/reasoning/alpha-num-series' }],
  blocks: [
    { t: 'heading', text: 'How the game works' },
    {
      t: 'bullets',
      title: 'What you are shown',
      items: [
        `You get **one row and five questions on it**, exactly as in the exam. Every question is about the same row, so anything you mark or count once helps all five.`,
        `There are two kinds of row. **Letters, numbers and symbols** rows mix alphabets, digits and signs. **Number sequence** rows are a long run of single digits (1 to 9) with repeats.`,
        `Every question has five options and exactly one right answer. A "how many" question can have "None" as an option, and 0 is a real possibility (it is allowed now and then, never as the usual case).`,
      ],
    },
    {
      t: 'bullets',
      title: 'Letters, numbers and symbols rows',
      items: [
        `Every element appears **once**, so "which element" always has a single answer.`,
        `Digits used are **2 to 9** (0 and 1 are left out because they look like O and I). The vowels are **A, E, I, U** (there is no O, as it is too easily read as zero), and each row has only 2 to 4 vowels. Symbols come from @ # $ % & * ^ ! and the copyright sign.`,
        `"Symbol" means anything that is not a letter or a digit. "Alphabet" means any letter (vowels included), "number" means any digit, and even or odd apply only to digits.`,
        `**Row length:** easy 14 to 16 elements, medium 18 to 22, hard 26 to 30.`,
      ],
    },
    {
      t: 'bullets',
      title: 'Number sequence rows',
      items: [
        `The row uses digits 1 to 9 with repeats (never three equal digits in a row), with a fair mix of odd and even digits.`,
        `**Row length:** easy 18 to 20 numbers, medium 22 to 25, hard 26 to 30.`,
        `A question may first **change the row**, then ask about the new row: add to or subtract from some numbers (all the even, odd or prime numbers, even numbers below 6, odd numbers above 4, numbers below 4 or above 6, multiples of 3), drop every 3rd, 4th or 5th number from the left or the right end, sort ascending or descending, reverse the row, or drop a kind of number.`,
        `A changed number can reach 10 or more but never 0 or below, and a question is only asked when the change actually alters the row.`,
      ],
    },
    {
      t: 'bullets',
      title: 'Question types (the generator can ask all of these)',
      items: [
        `**How many (neighbours):** "How many even numbers are immediately preceded by an odd number?" or "... immediately followed as well as preceded by ...". Letters rows can mix any two kinds (vowel, consonant, alphabet, number, even, odd, symbol).`,
        `**Which element (position):** the j-th element to the left or right of the n-th element from an end, of the n-th consonant, alphabet, number or symbol from an end, or of a named element such as T. In number rows: which number is n-th from the left or right end, or the sum of the n-th from the left and the m-th from the right.`,
        `**Between two elements:** how many elements lie between two named or ranked elements, or which element is exactly between them. In number rows: how many numbers (all, or only even, odd or prime ones) lie between the first A and the last B.`,
        `**Dropped, reversed or changed row:** "If all the digits are dropped from the series ...", "If the series is reversed ...", plus the number-row changes listed above. On hard level a "between" question can also be asked in a dropped row.`,
        `**Number counts after a change:** how many numbers are even, odd, prime or perfect squares in the new row (perfect squares and primes appear after an addition).`,
      ],
    },
    {
      t: 'bullets',
      title: 'Settings',
      items: [
        `**Difficulty:** Easy (simple counts), Medium (for example "3rd symbol from the right"), Hard (dropped, reversed or changed rows, longest rows), or Mixed (a blend of all three).`,
        `**Kind of row:** Both kinds (sets of five alternate between letters rows and number rows), Letters, numbers and symbols only, or Number sequence only.`,
        `**Question type:** All types, How many (neighbours), Which element (position), Between two elements, or Dropped / reversed / changed row.`,
        `**Number of questions:** 5, 10, 15 or 20, which means 1 to 4 sets of five. Each set has its own row.`,
      ],
    },
    {
      t: 'bullets',
      title: 'How answers, hints and results behave',
      items: [
        `Tap an option. A **wrong tap counts as a mistake**, crosses that option out and you stay on the question, so a lucky guess costs accuracy.`,
        `**Show a hint** tells you what to look at (for example: find the starting element first, then count one way from it). **Skip** reveals the answer and moves on.`,
        `The results screen lists what you missed with the full working: the row, the matching elements with their neighbours, the new row after a drop or change, and the positions used.`,
      ],
    },

    { t: 'heading', text: 'Shortcuts & tips' },
    {
      t: 'bullets',
      title: 'The 10-second routine (letters, numbers and symbols)',
      items: [
        `**Once per row (about 10 to 15 seconds, shared by five questions):** count the elements (call it L), and tag every element V (vowel), C (consonant), D (digit) or S (symbol) under the row. Know that **from-left place = L + 1 - from-right place**.`,
        `**Per question (under 10 seconds):** 2 seconds to read and name the type, 5 seconds to apply its formula below, 2 seconds to tap. If the working takes more than two steps, you are probably counting the hard way.`,
        `**Never recount from the left end when the question starts from the right.** Convert to a place number, then move.`,
      ],
    },
    {
      t: 'formulas',
      title: 'One formula per question type (letters rows)',
      rows: [
        { name: `j-th to the left of X (X at place p)`, formula: `p - j`, note: `X itself is not counted: "3rd to the left" is three places away.` },
        { name: `j-th to the right of X`, formula: `p + j` },
        { name: `n-th from the right end`, formula: `L + 1 - n`, note: `From-left place when you know the from-right place.` },
        { name: `Elements between places p and q`, formula: `|p - q| - 1`, note: `Never count the two end elements.` },
        { name: `Element exactly between p and q`, formula: `(p + q) ÷ 2`, note: `p + q must be even, i.e. an odd number of elements between.` },
      ],
    },
    {
      t: 'bullets',
      title: 'Applying the formulas',
      items: [
        `**"n-th consonant / digit / symbol from an end":** run your finger over **only that kind**, starting from the end named. Do not count the other kinds.`,
        `**Neighbour counts ("immediately followed by ... and preceded by ..."):** start from the **rarest kind in the question** (vowels are only 2 to 4 per row, even digits are few), look at each one's two neighbours, and count the middle element only. "Immediately" means the very next place, and with "and" both sides must fit. 0 ("None") is possible.`,
        `**"If all the digits / symbols / vowels are dropped":** copy out the survivors once and count places on the new row. Places before the first dropped element do not change.`,
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Reversed row: do not rewrite it',
      text: `For "If the series is reversed, which element is the 2nd to the left of the 5th from the left end?" **swap left and right in the question** (left end becomes right end, to the left becomes to the right) and read the original row. Answer: the 2nd to the right of the 5th from the right end.`,
    },
    {
      t: 'bullets',
      title: 'Traps that cost seconds (letters rows)',
      items: [
        `A "which element" answer is a letter, digit or symbol from the row, never a count. A "how many" answer is a number from 0 up.`,
        `Vowels are alphabets too: "alphabets followed by a number" includes vowels. Even and odd apply only to digits.`,
        `When a question names a kind ("the 2nd consonant"), places are counted among that kind only. When it says "element", count everything.`,
        `Before you tap, glance once at the neighbours of your answer. The options are close to each other (they are often the elements next to the right one, or the same count taken the other way round), so one slip lands on a wrong option.`,
      ],
    },
    {
      t: 'bullets',
      title: 'Number sequences: solve each question in 10 seconds',
      items: [
        `**Write the new row once, as O and E letters** (and P for prime when asked): the row 7 8 6 5 7 7 becomes O E E O O O. Then every neighbour question is just reading letter patterns.`,
        `**Dropped places:** put a tick under places k, 2k, 3k ... counted from the end the question names, then copy the rest. Do not drop by eye.`,
        `**Sorted row shortcut:** after sorting in ascending order, "an odd number is immediately followed by an even number" happens only at the end of each block of equal odd digits. Count the **different** digits present: each odd digit whose next digit present is even adds 1. No need to write the sorted row.`,
        `**Know these by heart:** primes 2, 3, 5, 7, 11; squares 1, 4, 9, 16, 25; multiples of 3: 3, 6, 9, 12. After a change, judge each number by its **new** value.`,
        `**"Between the first A and the last B":** mark both ends on the row first, then count only inside them.`,
      ],
    },
    {
      t: 'bullets',
      title: 'Number sequences: write the new row first',
      items: [
        `Copy the sequence, apply the change **to every number it affects**, and answer from the **new** row only. A changed number can reach 10 or more (9 + 1 = 10): treat it as one number.`,
        `**Every k-th number dropped from the left** means the k-th, 2k-th, 3k-th ... places; **from the right end**, count the places from the right. Number the places under the row and strike them out.`,
        `**Arranged in order:** count how many 1s, 2s, 3s ... there are and write them out instead of comparing pairs.`,
      ],
    },
    {
      t: 'bullets',
      title: 'Number sequences: neighbour questions',
      items: [
        `Put **O** or **E** (or P for prime) under every number, then read the letters off: "an even number preceded by an odd number" is the pattern **O E**; "followed as well as preceded by an odd number" is **O E O**.`,
        `**"Immediately preceded by"** is the number just to the left; **"immediately followed by"** the number just to the right. The first number has nothing before it and the last nothing after it. Overlapping patterns each count once for their middle number.`,
      ],
    },
    {
      t: 'bullets',
      title: 'Number sequences: know the kinds of number',
      items: [
        `**Prime:** 2, 3, 5, 7, 11 ... (1 is not). **Perfect squares:** 1, 4, 9, 16 .... **Multiples of 3:** 3, 6, 9, 12 .... Judge each number by its value **after** the change.`,
        `**"Between the first A and the last B"** uses the leftmost A and the rightmost B; count only the numbers strictly between them (and only those of the kind asked).`,
      ],
    },

    { t: 'heading', text: 'Worked examples' },
    {
      t: 'text',
      text: `**Letters row (20 elements):** K T 8 U 6 E Z 4 5 @ J M X R P * ^ % # 2. Number it once and tag it, then all the questions below reuse the table.`,
    },
    {
      t: 'table',
      title: 'The row, numbered and tagged',
      head: ['From left', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20'],
      rows: [
        ['Element', 'K', 'T', '8', 'U', '6', 'E', 'Z', '4', '5', '@', 'J', 'M', 'X', 'R', 'P', '*', '^', '%', '#', '2'],
        ['From right', '20', '19', '18', '17', '16', '15', '14', '13', '12', '11', '10', '9', '8', '7', '6', '5', '4', '3', '2', '1'],
        ['Kind', 'C', 'C', 'D', 'V', 'D', 'V', 'C', 'D', 'D', 'S', 'C', 'C', 'C', 'C', 'C', 'S', 'S', 'S', 'S', 'D'],
      ],
      note: `V = vowel, C = consonant, D = digit, S = symbol. L = 20, and from-left place = 21 - from-right place.`,
    },
    {
      t: 'examples',
      title: 'Letters, numbers and symbols',
      items: [
        {
          q: `Which element is the 3rd to the left of the 6th element from the right end?`,
          steps: `6th from the right = 20 + 1 - 6 = place 15 (that is P). 3rd to its left = 15 - 3 = place 12.`,
          a: `M`,
        },
        {
          q: `How many elements are there between the 1st symbol from the right end and the 2nd consonant from the right end?`,
          steps: `1st symbol from the right: the right end is 2 (digit), then # → place 19. 2nd consonant from the right: P is the 1st, R is the 2nd → place 14. Between: 19 - 14 - 1 = 4 (P * ^ %). Never count the two ends.`,
          a: `4`,
        },
        {
          q: `If the series is reversed, which element is the 2nd to the left of the 5th element from the left end?`,
          steps: `Do not rewrite the row. Swap left and right and read the original: 2nd to the right of the 5th from the right end. 5th from the right = place 16; 2 to its right = place 18. Check on the reversed row 2 # % ^ * P R X M J @ 5 4 Z E 6 U 8 T K: the 5th from the left is *, and 2 to its left is %.`,
          a: `%`,
        },
        {
          q: `How many consonants are immediately followed by a symbol?`,
          steps: `Look at the C tags and read the next tag. Only P (place 15) is followed by a symbol (*). Z is followed by a digit, R by P, and so on.`,
          a: `1`,
        },
        {
          q: `Which element is exactly between E and M?`,
          steps: `E is at place 6, M at place 12. Elements between: 12 - 6 - 1 = 5, an odd number, so a middle element exists. Middle place = (6 + 12) ÷ 2 = 9.`,
          a: `5 (the digit at place 9)`,
        },
        {
          q: `If all the digits are dropped from the series, which element is the 4th to the right of Z?`,
          steps: `New row: K T U E Z @ J M X R P * ^ % # (15 elements). Z is now at place 5, so 4th to its right is place 9.`,
          a: `X`,
        },
        {
          q: `How many digits are immediately followed by a vowel?`,
          steps: `Start from the rare kind, the vowels: U (place 4) has 8 before it, a digit; E (place 6) has 6 before it, a digit.`,
          a: `2`,
        },
      ],
    },
    {
      t: 'text',
      text: `**Number sequence (26 numbers):** 7 8 6 5 4 4 1 2 4 8 7 5 5 4 3 8 8 6 7 7 2 3 5 4 5 6. These are the four questions from the exam page this type comes from, all on the same row.`,
    },
    {
      t: 'examples',
      title: 'Number sequence',
      items: [
        {
          q: `If 3 is added to all the even numbers less than 6, how many even numbers are immediately followed as well as preceded by an odd number?`,
          steps: `The even numbers below 6 are 2 and 4. They become 5 and 7. New row: 7 8 6 5 7 7 1 5 7 8 7 5 5 7 3 8 8 6 7 7 5 3 5 7 5 6. As O and E: O E E O O O O O O E O O O O O E E E O O O O O O O E. Look for the pattern O E O: only the 8 at place 10 (7 8 7) fits. For example the 8 at place 2 is followed by 6, which is even, so it fails.`,
          a: `1`,
        },
        {
          q: `If every fourth digit starting from the left end of the series is dropped, how many even numbers are immediately preceded by an odd number in the new sequence?`,
          steps: `Strike out places 4, 8, 12, 16, 20 and 24 (the values 5, 2, 5, 8, 7, 4). New row (20 numbers): 7 8 6 4 4 1 4 8 7 5 4 3 8 6 7 2 3 5 5 6. Read the O E pairs: 7-8, 1-4, 5-4, 3-8, 7-2, 5-6.`,
          a: `6`,
        },
        {
          q: `If all the numbers in the sequence are arranged in ascending order, how many odd numbers are immediately followed by an even number?`,
          steps: `Use the sorted-row shortcut, no need to write the row. The different digits present are 1 2 3 4 5 6 7 8. Each odd digit whose next digit present is even counts once: 1 (then 2), 3 (then 4), 5 (then 6), 7 (then 8). Check on the sorted row 1 2 2 3 3 4 4 4 4 4 5 5 5 5 5 6 6 6 7 7 7 7 8 8 8 8: the odd numbers followed by an even number are the last 1, last 3, last 5 and last 7.`,
          a: `4`,
        },
        {
          q: `If 1 is added to all the odd numbers, how many numbers are perfect squares in the new series?`,
          steps: `Every odd number becomes even, so the new row is all even: 8 8 6 6 4 4 2 2 4 8 8 6 6 4 4 8 8 6 8 8 2 4 6 4 6 6. Perfect squares among the digits 2, 4, 6, 8: only 4. Count the 4s (places 5, 6, 9, 14, 15, 22, 24).`,
          a: `7`,
        },
        {
          q: `What is the sum of the 3rd number from the left end and the 2nd number from the right end of the sequence?`,
          steps: `3rd from the left is 6 (place 3). 2nd from the right is place 26 + 1 - 2 = 25, which is 5. Sum = 6 + 5.`,
          a: `11`,
        },
        {
          q: `How many even numbers are there between the first 1 and the last 3 in the sequence?`,
          steps: `The first 1 is at place 7. The last 3 is at place 22 (the other 3 is at place 15). Strictly between them are places 8 to 21: 2 4 8 7 5 5 4 3 8 8 6 7 7 2. The even numbers are 2, 4, 8, 4, 8, 8, 6, 2.`,
          a: `8`,
        },
      ],
    },
  ],
}

export default doc
