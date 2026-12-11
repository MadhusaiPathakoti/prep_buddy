import type { StudyDoc } from '../../types'

const doc: StudyDoc = {
  id: 'number-arrangement',
  title: 'Number Arrangement',
  summary: `Five three-digit numbers and five questions: the third lowest number, the one beside it, a digit of the third highest, how many numbers pass a digit test, and what happens when 3 is added to each number or the digits are swapped. Sort once, rewrite once and tick the numbers one by one.`,
  practice: [{ label: 'Play Number Arrangement', to: '/reasoning/number-arrangement' }],
  blocks: [
    { t: 'heading', text: 'How the game works' },
    {
      t: 'bullets',
      title: 'What you are shown',
      items: [
        `You study **five three-digit numbers** and answer **five questions** on them, as in the exam. The numbers are all different, and no number has 0 as its first or last digit (a 0 can only sit in the middle). The hundreds digits are at least four different values.`,
        `Every question has five options and one right answer. "How many" questions use None, One, Two, Three and More than three; "between" questions use None to Four; others use numbers or digits.`,
        `Ranks go from 1st to 4th only. A "fifth lowest" of five numbers is simply the highest, which nobody would say.`,
      ],
    },
    {
      t: 'bullets',
      title: 'The question types the generator can ask',
      items: [
        `**Ranks and positions:** "Which is the third lowest number?", "Which number is to the immediate right (or left) of the second highest number in the sequence?", "Which is the second digit of the third highest number?", and "How many numbers are there between 156 and 584 when the numbers are arranged in ascending order?"`,
        `**How many numbers (digit tests):** the difference between the first and third digits is less than, more than or equal to some value (the middle digit is not used); the sum of all three digits is even, odd, more than or less than some value; or the middle digit is greater (or smaller) than both the first and third digits.`,
        `**How many numbers after adding or subtracting:** "If 3 is added to each number, how many numbers will be divisible by 3?" The change is 1 to 9, added or subtracted, and the test is divisibility (easy: 2, 3, 5; medium: 2, 3, 4, 5, 6; hard: 3, 4, 6, 7, 9), or on hard also "greater than" or "less than" a value like 450 or 650.`,
        `**Digits changed in every number:** the first and third digits swapped, the first and second swapped, the second and third swapped, the number reversed, or (hard) the digits arranged in ascending or descending order, which on hard can be followed by a second change ("all three digits are arranged in ascending order, and then the positions of the first and third digits within each number are interchanged, which of the following will be the lowest?"). Then either find the Nth lowest or highest of the new numbers, or count how many new numbers are even, odd, greater than or less than a value like 400 to 600.`,
        `**Sums and differences:** the sum of (or difference between) two digits taken from ranked numbers, such as the first digit of the third lowest number and the third digit of the second highest, or the difference between two ranked numbers.`,
      ],
    },
    {
      t: 'bullets',
      title: 'Settings',
      items: [
        `**Difficulty:** Easy (ranks, digits, simple counts; only the swap of first and third digits), Medium (adds swapped or reversed digits and more rules), Hard (adds sorted digits, sums and differences, and more kinds of divisor), or Mixed.`,
        `**Question type:** All types, Ranks and positions, How many numbers, Digits changed, or Sums and differences.`,
        `**Number of questions:** 5, 10, 15 or 20, which means 1 to 4 sets of five. Each set has its own five numbers.`,
      ],
    },
    {
      t: 'bullets',
      title: 'Answers, hints and results',
      items: [
        `Tap an option. A wrong tap counts as a mistake, crosses that option out and you stay on the question. **Show a hint** tells you the method; **Skip** reveals the answer.`,
        `The results screen shows the working for every question: the ascending order, the new numbers after a change, and a tick or cross next to each number you counted.`,
      ],
    },

    { t: 'heading', text: 'Shortcuts & tips' },
    {
      t: 'bullets',
      title: 'Ranking questions (lowest, highest, between, next to)',
      items: [
        `**Sort once, answer everything.** Write the five numbers in ascending order under the sequence. Every "Nth lowest", "Nth highest" and "how many between" question then becomes a lookup.`,
        `**The Nth highest is the (6 - N)th lowest** with five numbers: 2nd highest = 4th lowest, and the 3rd is the middle either way.`,
        `**Compare the hundreds digit first.** Only look at the tens digit when two hundreds digits match, and the units digit when the tens match as well.`,
        `**"Immediate right / left" uses the original order** of the sequence, not the sorted one. Find the ranked number first, then look beside it where it stands in the sequence.`,
        `**"How many between" two numbers:** sort them, then take the difference of their places minus 1.`,
      ],
    },
    {
      t: 'bullets',
      title: 'When the digits change (swap, reverse, sort)',
      items: [
        `**Rewrite all five new numbers in a row first**, then rank or count those. Do not rank the old numbers by mistake.`,
        `For a three-digit number, **swapping the first and third digits is the same as reversing it**: 347 becomes 743. Swapping first and second: 347 becomes 437. Swapping second and third: 347 becomes 374.`,
        `Sorting the digits in ascending order puts the smallest digit in the hundreds place. A number with a 0 digit would lose its first digit, which is why this game keeps 0 away from the ends, and never builds a set where sorting would leave a leading 0.`,
        `**Arrange in order, then a product, sum or difference of digits:** "If all the numbers are arranged in ascending order, then what will be the product of the 2nd digit of the 3rd number from the right end and the 3rd digit of the 2nd number from the left end?" Write the five numbers in order, find each number by counting from the end named, take the digit asked for, and multiply (or add, or subtract). For 746 392 825 157 564: the order is 157, 392, 564, 746, 825; the 3rd number from the right end is 564 (2nd digit 6), the 2nd from the left end is 392 (3rd digit 2); 6 × 2 = 12. The order can also be descending.`,
        `**Two changes in a row (hard):** do both to every number and write the finished row before ranking. 746 becomes 467, then 764; 392 becomes 239, then 932; 825 becomes 258, then 852; 157 becomes 157, then 751; 564 becomes 456, then 654. The lowest is 654. Shortcut: ascending order followed by swapping the first and third digits is the same as writing the digits in descending order.`,
      ],
    },
    {
      t: 'bullets',
      title: 'Counting questions (how many numbers ...)',
      items: [
        `**Tick each of the five numbers one by one** instead of counting in your head. "More than three" means four or five.`,
        `**Digit difference is always positive:** between 3 and 7 the difference is 4, whichever way round. The middle digit is not used.`,
        `**Write the digit sum under each number once** and reuse it for "sum is even", "sum is odd" and "sum is more than ...".`,
      ],
    },
    {
      t: 'table',
      title: 'Divisibility rules',
      head: ['Divisible by', 'Test'],
      rows: [
        ['2', 'last digit is even'],
        ['3', 'digit sum is divisible by 3'],
        ['4', 'last two digits are divisible by 4'],
        ['5', 'last digit is 0 or 5'],
        ['6', 'both the 2 test and the 3 test'],
        ['9', 'digit sum is divisible by 9'],
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Adding or subtracting k',
      text: `A number divisible by d stays divisible only if k is a multiple of d. So "3 is added, how many are divisible by 3?" is simply "how many were divisible by 3 already?". For other k, the number must have the matching remainder: for example, to be divisible by 5 after adding 2, a number must end in 3 or 8.`,
    },
    {
      t: 'callout',
      kind: 'trap',
      title: 'Two easy slips',
      text: `Ranking the old numbers after a change, and reading "to the immediate right" off the sorted list. Neighbours are always read from the original sequence, and changes are always applied to every number before you rank or count.`,
    },

    { t: 'heading', text: 'Worked examples' },
    {
      t: 'text',
      text: `All examples use the sequence **347 156 584 813 262**. In ascending order it is 156 < 262 < 347 < 584 < 813. The digit sums are 14, 12, 17, 12 and 10.`,
    },
    {
      t: 'examples',
      items: [
        {
          q: `Which is the third lowest number in the sequence?`,
          steps: `Ascending: 156, 262, 347, 584, 813. The third in this list is 347. It is also the third highest, because 347 is the middle number.`,
          a: `347`,
        },
        {
          q: `Which number is to the immediate right of the third lowest number in the sequence?`,
          steps: `The third lowest is 347. Now go back to the original order 347 156 584 813 262: the number just to the right of 347 is 156. Do not use the sorted list here.`,
          a: `156`,
        },
        {
          q: `Which is the second highest number in the sequence?`,
          steps: `With five numbers, 2nd highest = (6 - 2) = 4th lowest. Ascending: 156, 262, 347, 584, 813, and the 4th is 584.`,
          a: `584`,
        },
        {
          q: `How many numbers are there between 156 and 584 when the numbers are arranged in ascending order?`,
          steps: `In ascending order 156 is 1st and 584 is 4th. Between them: 4 - 1 - 1 = 2 numbers (262 and 347).`,
          a: `Two`,
        },
        {
          q: `In how many numbers is the difference between the first and third digits less than 5?`,
          steps: `347: |3 - 7| = 4, yes. 156: |1 - 6| = 5, no. 584: |5 - 4| = 1, yes. 813: |8 - 3| = 5, no. 262: |2 - 2| = 0, yes. The middle digit is not used.`,
          a: `Three`,
        },
        {
          q: `In how many numbers is the middle digit greater than both the first and third digits?`,
          steps: `347: 4 vs 3 and 7, no. 156: 5 vs 1 and 6, no. 584: 8 vs 5 and 4, yes. 813: 1 vs 8 and 3, no. 262: 6 vs 2 and 2, yes.`,
          a: `Two`,
        },
        {
          q: `If 3 is added to each number, how many numbers will be divisible by 3?`,
          steps: `Adding 3 never changes divisibility by 3, so the digit sums of the originals are enough. Digit sums: 14, 12, 17, 12, 10. Only 156 and 813 (sum 12) are divisible by 3. Check: 350, 159, 587, 816, 265, and the divisible ones are 159 and 816.`,
          a: `Two`,
        },
        {
          q: `If 2 is added to each number, how many numbers will be divisible by 5?`,
          steps: `A number divisible by 5 after adding 2 must end in 3 or 8. The last digits are 7, 6, 4, 3, 2, so only 813 qualifies. Check: 349, 158, 586, 815, 264, and only 815 ends in 5.`,
          a: `One`,
        },
        {
          q: `If the first and third digits of each number are interchanged, which will be the second highest number?`,
          steps: `Rewrite all five: 347 becomes 743, 156 becomes 651, 584 becomes 485, 813 becomes 318, 262 becomes 262. Ascending: 262, 318, 485, 651, 743. The 2nd highest is the 4th lowest.`,
          a: `651`,
        },
        {
          q: `If the digits of each number are arranged in ascending order from left to right, how many of the new numbers will be even?`,
          steps: `347 becomes 347, 156 becomes 156, 584 becomes 458, 813 becomes 138, 262 becomes 226. A number is even if its last digit is even: 347 is odd; 156, 458, 138 and 226 are even.`,
          a: `Four (More than three)`,
        },
        {
          q: `What is the sum of the first digit of the third lowest number and the third digit of the second highest number?`,
          steps: `The third lowest is 347, its first digit is 3. The second highest is 584, its third digit is 4. Sum: 3 + 4.`,
          a: `7`,
        },
        {
          q: `What is the difference between the second highest number and the lowest number?`,
          steps: `2nd highest = 584, lowest = 156. Difference: 584 - 156.`,
          a: `428`,
        },
      ],
    },
  ],
}

export default doc
