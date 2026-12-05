import type { StudyDoc } from '../../types'

const doc: StudyDoc = {
  id: 'digit-operations',
  title: 'Digit Operations',
  summary:
    'A long number is changed digit by digit (add or subtract on odd, even or prime digits) or has its odd or even places dropped; then repeats are deleted or the digits are sorted, and you read off a digit, a sum, a product or a count.',
  practice: [{ label: 'Play Digit Operations', to: '/reasoning/digit-operations' }],
  blocks: [
    { t: 'heading', text: 'How the game works' },
    {
      t: 'bullets',
      title: 'What you are shown',
      items: [
        'A long number (8 to 12 digits) printed in big spaced digits, and one sentence that tells you what to do to it, e.g. "1 is subtracted from each of the odd digits and 2 is added to each of the remaining digits, and then all the digits are arranged in descending order".',
        'Five options. Pick one; the explanation afterwards shows the number after every step, so you can see exactly where a slip would have happened.',
      ],
    },
    {
      t: 'bullets',
      title: 'The two kinds of question (the "How the number is changed" setting)',
      items: [
        '**Digits changed by a rule:** each digit in a group (odd, even, prime, or "smaller than 4/5/6") gets one change (+1, −2 ...) and all the remaining digits get another. Then comes zero, one or two extra steps: arrange ascending/descending, delete repeated digits, or delete a group of digits (odd / even / prime).',
        '**Digits dropped by position:** no digit is changed. The digits at odd (or even) positions, counted from the left, are dropped; then the rest is arranged in order or has its repeats deleted.',
        '**Both kinds** mixes them (about 4 in 10 are the position kind).',
      ],
    },
    {
      t: 'bullets',
      title: 'The three question types',
      items: [
        '**Which digit:** "which digit is Nth from the left (or right) end of the new number?"',
        '**Sum / product / difference:** of the Nth digit from the left end and the Mth digit from the right end of the new number. A difference is always larger minus smaller.',
        '**How many digits:** how many odd / even / prime / "smaller than k" digits the new number has.',
      ],
    },
    {
      t: 'bullets',
      title: 'Settings',
      items: [
        '**Easy:** 8 digits, the group is odd or even, at most one extra step (arrange). With "All types" selected, easy asks only "which digit" and sum / product / difference questions.',
        '**Medium:** 9 digits (10 for the position kind), the group can also be prime, exactly one extra step (arrange, delete repeats, or delete a group).',
        '**Hard:** 10 digits (12 for the position kind), two extra steps, and the group can be "digits smaller than 4, 5 or 6".',
        '**Mixed** goes easy, medium, hard in turn. Number of questions: 5, 10, 15 or 20.',
      ],
    },
    {
      t: 'bullets',
      title: 'Fixed rules of this game (so every question has one answer)',
      items: [
        'A changed digit always stays a single digit from 0 to 9: you will never see 8 + 2 = 10.',
        '0 and 1 are not prime. The prime digits are only 2, 3, 5, 7.',
        '"All repeated digits are deleted" means keep the first appearance of each digit and delete the later ones.',
        'Positions are counted from the left, starting at 1. Position questions never start the number with 0.',
        'In the position kind, a repeat-deleting or arranging step is only used if it really changes the number.',
      ],
    },

    { t: 'heading', text: 'Shortcuts & tips' },
    {
      t: 'bullets',
      title: 'The 3-row method',
      items: [
        '**Row 1: the digits. Row 2: tag each one** with its change (O −1, E +2, or P +1 / N −2 for prime / not prime). **Row 3: the new digit.** Never do the whole number in your head; one slip ruins everything after it.',
        'Read the rule twice: **which group gets which change**, and remember "the remaining digits" means everyone who is not in the first group.',
        'Only after row 3 is complete, apply the next step (arrange, delete repeats, delete a group) and write the **new number out in full** before you answer.',
      ],
    },
    {
      t: 'bullets',
      title: 'Digit facts that decide the answer',
      items: [
        '**Prime digits are only 2, 3, 5, 7.** 0 and 1 are **not** prime, and 2 is the only even prime: the classic trap.',
        '**0 is even.** Odd digits are 1, 3, 5, 7, 9; even digits are 0, 2, 4, 6, 8.',
        'In this game a changed digit never leaves 0 to 9. If a real paper shows something like 8 + 2, the question setter has made a mistake or means a two-digit result: skip it.',
      ],
    },
    {
      t: 'bullets',
      title: 'Digits dropped by position',
      items: [
        '**Positions are counted from the left, starting at 1.** Odd positions are the 1st, 3rd, 5th ...; even positions are the 2nd, 4th, 6th ....',
        '**Write the place numbers under the digits and cross out the dropped places**, then copy out what is left before doing the next step. Dropping the odd positions keeps the 2nd, 4th, 6th ... digits; dropping the even ones keeps the 1st, 3rd, 5th ....',
        'Positions mean places, not odd or even digits: in 6 2 7 4 ..., the 3rd place holds 7, whatever its value. Later steps (arrange, delete repeats) act only on the digits that remain.',
      ],
    },
    {
      t: 'bullets',
      title: 'Arranging, deleting and counting positions',
      items: [
        '**Sort by tallying:** count how many 9s, 8s, 7s ... you have and write them out, instead of comparing digits pair by pair.',
        '**Repeated digits deleted** here means keep the **first** appearance and cross out the later ones. Do this before arranging if the question says so, and in the order the question lists the steps.',
        '**Recount the length after any deletion.** The Nth digit from the right in an L-digit number is the **(L − N + 1)th from the left**: check it by counting from the right once.',
        'For products, look for a **0 digit first**: any product with 0 is 0. For differences, take the larger minus the smaller.',
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Order of steps matters',
      text: 'Do the steps exactly in the order the sentence gives them. "Delete repeats, then arrange" and "arrange, then delete repeats" can leave different digits in a different order. After every step, write the number again.',
    },
    {
      t: 'callout',
      kind: 'trap',
      title: 'Two traps worth a mark each',
      text: '(1) Treating 1 as prime, or forgetting 2 is prime: the "prime group" is exactly 2, 3, 5, 7. (2) Counting "Nth from the right" as if it were "Nth from the left" after the number has been shortened by deleting digits: recount the length first.',
    },

    { t: 'heading', text: 'Worked examples' },
    {
      t: 'examples',
      items: [
        {
          q: 'In the number 7492636510, 1 is subtracted from each odd digit and 2 is added to each even digit, and then the digits are arranged in descending order. Which digit is 4th from the right end?',
          steps:
            'Tag: 7 O→6, 4 E→6, 9 O→8, 2 E→4, 6 E→8, 3 O→2, 6 E→8, 5 O→4, 1 O→0, 0 E→2 → new digits 6 6 8 4 8 2 8 4 0 2 → descending: 8 8 8 6 6 4 4 2 2 0 → 10 digits, so the 4th from the right is the 7th from the left.',
          a: '4',
        },
        {
          q: 'In the number 549263872, 1 is added to each prime digit and 2 is subtracted from each remaining digit, and then all repeated digits are deleted. What is the product of the 2nd digit from the left end and the 3rd digit from the right end?',
          steps:
            'Primes are 2, 3, 5, 7. 5P→6, 4→2, 9→7, 2P→3, 6→4, 3P→4, 8→6, 7P→8, 2P→3 → 6 2 7 3 4 4 6 8 3 → keep first appearances only: 6 2 7 3 4 8 → 6 digits. 2nd from the left = 2; 3rd from the right = 4th from the left = 3. Product = 2 × 3.',
          a: '6',
        },
        {
          q: 'In the number 63852947, 1 is added to each even digit and 1 is subtracted from each remaining digit, and then all the prime digits are deleted. How many odd digits does the new number have?',
          steps:
            'Evens (+1): 6→7, 8→9, 2→3, 4→5. Odds (−1): 3→2, 5→4, 9→8, 7→6 → 7 2 9 4 3 8 5 6 → delete the primes (2, 3, 5, 7) → 9 4 8 6 → the only odd digit left is 9.',
          a: '1',
        },
        {
          q: 'In the number 8361942750, 3 is added to each digit smaller than 5 and 2 is subtracted from each remaining digit, then all repeated digits are deleted and the digits are arranged in ascending order. Which digit is 5th from the left end?',
          steps:
            'Digits below 5 get +3, the rest get −2: 8→6, 3→6, 6→4, 1→4, 9→7, 4→7, 2→5, 7→5, 5→3, 0→3 → 6 6 4 4 7 7 5 5 3 3 → first appearances: 6 4 7 5 3 → ascending: 3 4 5 6 7 → the 5th from the left is the last digit.',
          a: '7',
        },
        {
          q: 'In the number 6274034728, the digits at odd positions (from left to right) are dropped and the remaining digits are arranged in ascending order. Which digit is 3rd from the right end?',
          steps:
            'Places 1 to 10 under 6 2 7 4 0 3 4 7 2 8. Odd places 1, 3, 5, 7, 9 hold 6, 7, 0, 4, 2 and are crossed out. Kept: 2 4 3 7 8 → ascending: 2 3 4 7 8 → 5 digits, so the 3rd from the right is the 3rd from the left.',
          a: '4',
        },
        {
          q: 'In the number 385124597296, the digits at even positions are dropped, then all repeated digits are deleted, then the remaining digits are arranged in descending order. What is the difference between the 1st digit from the left end and the 2nd digit from the right end?',
          steps:
            'Even places hold 8, 1, 4, 9, 2, 6, so the kept digits (places 1, 3, 5, 7, 9, 11) are 3 5 2 5 7 9 → delete the repeat of 5 → 3 5 2 7 9 → descending: 9 7 5 3 2 → 1st from the left = 9; 2nd from the right = 3. Larger minus smaller: 9 − 3.',
          a: '6',
        },
      ],
    },
  ],
}

export default doc
