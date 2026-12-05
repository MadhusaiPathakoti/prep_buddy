import type { StudyDoc } from '../../types'

const doc: StudyDoc = {
  id: 'letter-pairs',
  title: 'Letter Pairs',
  summary: `In a word like FINANCIAL, how many pairs of letters have as many letters between them as they do in the alphabet? The same idea also shows up as "which pair" and as alphabetical-order puzzles. One rule (places apart = alphabet numbers apart) solves all of it.`,
  practice: [{ label: 'Play Letter Pairs', to: '/reasoning/letter-pairs' }],
  blocks: [
    { t: 'heading', text: 'How the game works' },
    {
      t: 'bullets',
      title: 'What you are shown',
      items: [
        `One word at a time, written large with spaces between the letters (for example F I N A N C I A L), and one question about it. The words are everyday English words from 5 to 11 letters.`,
        `Every question is multiple choice, and every answer is computed from the word, never typed in by hand. The review shows the alphabet number under every letter.`,
      ],
    },
    {
      t: 'bullets',
      title: 'The three question types',
      items: [
        `**How many pairs:** "In the word X, how many pairs of letters have the same number of letters between them as in the English alphabetical series?" Options: None, One, Two, Three, More than three.`,
        `**Which pair:** the same rule, but exactly one pair of letters in the word qualifies and you pick it from five letter pairs. The wrong options are other pairs from the same word, and the near misses (off by exactly one) come first because those are the real slips.`,
        `**Alphabetical order:** "If the letters of the word X are arranged in alphabetical order (or reverse alphabetical order, Z to A) from left to right, how many letters will remain at the same position?" Options: None, One, Two, Three, More than three. About 3 in 10 of these ask for Z to A.`,
      ],
    },
    {
      t: 'bullets',
      title: 'Settings',
      items: [
        `**Difficulty:** Easy (5 to 6 letters), Medium (7 to 8 letters), Hard (9 to 11 letters, with repeated letters), or Mixed (a blend of all three).`,
        `**Question type:** All types (a mix that is mostly How many pairs, with Which pair and Alphabetical order in between), How many pairs, Which pair, or Alphabetical order.`,
        `**Number of questions:** 5, 10, 15 or 20. The game avoids reusing a word within one session.`,
      ],
    },
    {
      t: 'bullets',
      title: 'Answers, hints and results',
      items: [
        `Tap an option. A wrong tap counts as a mistake, crosses that option out and you stay on the question. **Show a hint** tells you the method; **Skip** reveals the answer.`,
        `The review lists each pair that qualified (its places in the word, and its alphabet numbers), or the sorted word with the letters that did not move, so you can see exactly where you slipped.`,
      ],
    },

    { t: 'heading', text: 'Shortcuts & tips' },
    {
      t: 'bullets',
      title: 'Pairs with the same gap: the 3-step method',
      items: [
        `**Write the alphabet number under every letter** (A = 1 ... Z = 26). Learn the landmarks so this takes seconds: E = 5, J = 10, O = 15, T = 20, Y = 25.`,
        `**Compare differences, not "letters between".** Both counts shrink by one in the same way, so a pair qualifies exactly when its **places differ by d** and its **alphabet numbers differ by d**.`,
        `**Work from each letter outwards:** for the letter at place 1 check place 2 (needs a number differing by 1), place 3 (needs a difference of 2), place 4 (difference of 3) ... then repeat from place 2. A 9-letter word has only 36 pairs, so a tidy pass takes well under a minute.`,
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'The qualifying test in one line',
      text: `A pair of letters qualifies when **|alphabet number difference| = place difference**. Directions do not matter, so A...C and C...A both count.`,
    },
    {
      t: 'bullets',
      title: 'Shortcuts and traps',
      items: [
        `Neighbouring letters (place gap 1) qualify only if they are **consecutive in the alphabet**, like D-E or M-L. Gap 2 needs letters two apart, like A-C or C-A.`,
        `Direction does not matter: **A...C and C...A both count**, whichever of the two comes first in the word.`,
        `**Two identical letters never qualify** (their alphabet numbers differ by 0). But a repeated letter makes **extra pairs**: in FINANCIAL the A at place 4 and the A at place 8 each pair with the C at place 6.`,
        `Scan for **close letters first** (J-K-L-M-N, A-B-C, S-T-U ...): matching pairs almost always come from letters that are near each other in the alphabet.`,
        `Tick pairs off as you find them, and do **not** count the same two places twice. "More than three" is a real option, so keep going to the end before you choose it.`,
      ],
    },
    {
      t: 'bullets',
      title: 'Which-pair questions',
      items: [
        `Check one option at a time: find its two letters in the word, note how many places apart they are, then see whether their alphabet numbers differ by the same amount.`,
        `Exactly one letter pair matches. If a repeated letter makes the same pair appear at two sets of places, it is still the one pair.`,
      ],
    },
    {
      t: 'bullets',
      title: 'Alphabetical-order questions',
      items: [
        `Write the sorted word **directly under** the original and compare column by column. Each column that matches is a letter that did not move.`,
        `For Z to A, just read your A to Z word backwards. Repeated letters that sit side by side in the sorted word can still match the original.`,
      ],
    },

    { t: 'heading', text: 'Worked examples' },
    {
      t: 'table',
      title: 'FINANCIAL, numbered',
      head: ['Letter', 'F', 'I', 'N', 'A', 'N', 'C', 'I', 'A', 'L'],
      rows: [
        ['Place', '1', '2', '3', '4', '5', '6', '7', '8', '9'],
        ['Alphabet no.', '6', '9', '14', '1', '14', '3', '9', '1', '12'],
      ],
    },
    {
      t: 'examples',
      items: [
        {
          q: `In the word FINANCIAL, how many pairs of letters have the same number of letters between them as in the alphabet?`,
          steps: `Write the alphabet numbers under the letters (table above). Look for pairs whose places differ by the same amount as their numbers. A (place 4) and C (place 6): places differ by 2, numbers 1 and 3 differ by 2, yes. C (place 6) and A (place 8): places differ by 2, numbers 3 and 1 differ by 2, yes. The two As each pair with the same C. No other pair fits.`,
          a: `Two`,
        },
        {
          q: `In the word CAPITAL, how many pairs of letters have the same number of letters between them as in the alphabet?`,
          steps: `C3 A1 P16 I9 T20 A1 L12 at places 1 to 7. P (place 3) and L (place 7): places differ by 4, numbers 16 and 12 differ by 4, yes. I (place 4) and L (place 7): places differ by 3, numbers 9 and 12 differ by 3, yes. No other pair works.`,
          a: `Two`,
        },
        {
          q: `In the word PLANET, how many pairs of letters have the same number of letters between them as in the alphabet?`,
          steps: `P16 L12 A1 N14 E5 T20. L (place 2) and N (place 4): places differ by 2, numbers 12 and 14 differ by 2, yes. Nothing else fits.`,
          a: `One`,
        },
        {
          q: `Which pair of letters in the word BRIDGE has the same number of letters between them as in the alphabet?`,
          steps: `B2 R18 I9 D4 G7 E5. Test the likely close letters. I (place 3) and G (place 5): places differ by 2, numbers 9 and 7 differ by 2, yes. D (place 4) and E (place 6) look close but the numbers 4 and 5 differ by only 1 while the places differ by 2, so they fail. No other pair matches.`,
          a: `I and G (GI)`,
        },
        {
          q: `If the letters of the word PLANET are arranged in alphabetical order from left to right, how many letters will remain at the same position?`,
          steps: `Sorted word: AELNPT. Write it under PLANET and compare column by column: P/A, L/E, A/L, N/N (same), E/P, T/T (same). Place 4 (N) and place 6 (T) did not move.`,
          a: `Two`,
        },
        {
          q: `If the letters of the word PLANET are arranged in reverse alphabetical order (Z to A), how many letters will remain at the same position?`,
          steps: `Read AELNPT backwards: TPNLEA. Compare with PLANET: P/T, L/P, A/N, N/L, E/E (same), T/A. Only place 5 (E) stayed.`,
          a: `One`,
        },
        {
          q: `If the letters of the word MARKET are arranged in alphabetical order from left to right, how many letters will remain at the same position?`,
          steps: `Sorted: AEKMRT. Compare with MARKET: M/A, A/E, R/K, K/M, E/R, T/T (same). Only the T at place 6 stayed.`,
          a: `One`,
        },
      ],
    },
  ],
}

export default doc
