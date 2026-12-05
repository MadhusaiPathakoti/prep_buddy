import type { StudyDoc } from '../../types'

const doc: StudyDoc = {
  id: 'input-output',
  title: 'Input–Output',
  summary:
    'A machine rearranges a line of words and numbers step by step. Decode the hidden rule from one worked example, then apply it to a new input. Learn the three looks, the usual selectors, shift versus swap and the fast way to write any step.',
  practice: [{ label: 'Play Input–Output', to: '/reasoning/input-output' }],
  blocks: [
    { t: 'heading', text: 'How the game works' },
    {
      t: 'bullets',
      title: 'What you are shown',
      items: [
        'A machine takes a line of words and two-digit numbers and rearranges it **one step at a time**, using one fixed rule. You see the **input** and **every step** of one worked example, and then a **new input**.',
        'You must spot the hidden rule (which item moves, to which end, and what makes it the one chosen) and apply it to the new input. A puzzle with n items has n − 1 steps; the last one is the final arrangement. Every step really moves something.',
        'Every puzzle is checked so that **no other rule of this kind** fits the worked example and gives a different answer on the new input. Ties never occur (there is always exactly one "largest", "longest" and so on), so the answer never depends on guessing the author\'s mind.',
        'Each question is a 5-option multiple choice. You can tap **Show a hint**, **Skip**, and retry: a wrong option is crossed out and you may pick again. The final review replays the puzzle in two tabs: **1 · Find the rule** (the worked example step by step, ending with the rule written out) and **2 · Apply it** (the same rule on the new input, step by step, with the items considered at each step). Items slide to their new places, the item that moved is lit and the items fixed at the ends are shaded.',
      ],
    },
    {
      t: 'bullets',
      title: 'The hidden rule and the question types',
      items: [
        '**Odd steps** (I, III, V …) pick **one item of one kind** (numbers or words) by a selector and send it to **one end**. **Even steps** (II, IV, VI …) do the same for the **other kind**, to the **other end**. Either kind can go first. Items already at an end stay there.',
        'The chosen item either **shifts** in (all the others slide along and keep their order) or **swaps** with whatever sits in the target spot.',
        'Selectors for numbers: largest, smallest, largest / smallest odd, largest / smallest even, largest / smallest digit sum. Selectors for words: first / last alphabetically, longest, shortest, most / fewest vowels, whose last letter comes first alphabetically.',
        '**What will be Step X for the new input?** (pick the right arrangement).',
        '**In Step X of the new input, which item is 4th from the left (or right)?**',
        '**In which step of the new input does this arrangement appear?**',
        '**How many items are between A and B in Step X of the new input?**',
        'Each puzzle gives up to three questions on the same machine, so you learn the rule once and use it repeatedly.',
      ],
    },
    {
      t: 'bullets',
      title: 'Settings',
      items: [
        '**Easy:** 6 items (3 numbers and 3 words); largest or smallest number, alphabetically first or last word; every item shifts in.',
        '**Medium:** 6 or 7 items; adds odd/even number rules and longest/shortest word rules; items either shift or **swap**.',
        '**Hard:** 8 or 9 items; adds digit sums, vowel counts and last letters; shift or swap. **Mixed** rotates the three levels.',
        '**Number of questions:** 3, 6, 9, 12, 18 or 24 (default 9).',
      ],
    },

    { t: 'heading', text: 'Shortcuts & tips' },
    {
      t: 'bullets',
      title: 'Find the rule in three looks',
      items: [
        '**Input → Step I:** exactly one item has moved, to an end. Note three things: a **number or a word**, the **end** (left or right), and **which** item it was.',
        '**Step I → Step II:** the **other kind** moves, to the **other end**. So odd steps (I, III, V) work on one kind and even steps (II, IV, VI) on the other. Items already at an end never move again.',
        '**Why that item?** Test the usual selectors against every step that works on the same kind (Steps I, III, V for one kind and Steps II, IV, VI for the other). A selector that explains all of them is almost certainly the right one. A selector that fits Step I but not Step III is wrong.',
      ],
    },
    {
      t: 'bullets',
      title: 'The usual selectors',
      items: [
        '**Numbers:** largest · smallest · largest / smallest **odd** · largest / smallest **even** · largest / smallest **digit sum** (e.g. 58 → 5 + 8 = 13).',
        '**Words:** first / last **alphabetically** · longest / shortest · most / fewest **vowels** (a, e, i, o, u) · whose **last letter** comes first in the alphabet.',
        'For "odd" or "even" rules, **cross out the numbers of the wrong parity first**: they are ignored every time.',
        'Compare words alphabetically by the first letter, and by the second letter only if the first letters match. For a last-letter rule, look only at the final letter of each word.',
        'Two selectors can both fit the first steps (for example "alphabetically last" and "last letter earliest" sometimes pick the same word). Keep testing on **later steps**: the one that fails on a later step is the wrong one.',
      ],
    },
    {
      t: 'bullets',
      title: 'Shift or swap?',
      items: [
        '**Shift:** all the other items slide along and keep their order. Easy to spot: the rest of the row looks unchanged.',
        '**Swap:** the chosen item and the item sitting in the target spot just exchange places. Look at where the item that was at the end went: if it took the chosen item\'s old place, it is a swap.',
      ],
    },
    {
      t: 'bullets',
      title: 'Apply it fast',
      items: [
        'Before the first step, write the **numbers** and the **words** in the order the rule picks them (e.g. smallest even first, then the next smallest even …). Those picks are fixed for the whole puzzle.',
        '**With shift** you can write any step directly: after Step k, the items picked so far sit at their ends (the first pick next to the edge, the next pick beside it) and everything else stays in its original order.',
        '**The last step is easy to write in both modes** (shift or swap): the left end holds its picks in pick order from the edge inwards, the right end holds its picks in pick order from the edge inwards, and the one item left over sits in the middle. Use this to answer "what will be the final step" without doing every step.',
        '**With swap** you cannot write a step directly, because the displaced item lands in the chosen item\'s old place. Do the steps one at a time, swapping each pick with the item in the target spot.',
        '**Check before answering:** the line must have the same items as the input, the same count, and the fixed ends must read in pick order.',
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Parity of steps',
      text: 'Step number odd (I, III, V, VII) means one kind (say, words); step number even (II, IV, VI, VIII) means the other. Every step fixes exactly **one more** item at an end, so to answer "in which step does this arrangement appear", count the picks already sitting in their places at the two ends: that count is the step number.',
    },
    {
      t: 'callout',
      kind: 'trap',
      title: 'Traps',
      text: 'Items already at an end are not eligible any more, so the **largest remaining** number is not the largest number overall. In an odd/even rule the numbers of the wrong parity are **never** picked, even if they are the largest. Do not forget that a swap moves **two** items. And keep the ends straight: the numbers go to one end and the words to the **other** end.',
    },

    { t: 'heading', text: 'Worked examples' },
    {
      t: 'examples',
      items: [
        {
          q: 'Find the rule. Input: 26 54 helmet candle 10 wallet. Step I: candle 26 54 helmet 10 wallet. Step II: candle 26 54 helmet wallet 10. Step III: candle helmet 26 54 wallet 10. Step IV: candle helmet 54 wallet 26 10. Step V: candle helmet wallet 54 26 10.',
          steps:
            'Input → Step I: the word candle jumped to the left end and the rest slid along, so a word, left, shift. Words are helmet, candle, wallet: candle is alphabetically first. Step I → Step II: the number 10 went to the right end, the other kind to the other end. The numbers are 26, 54, 10, all even, and 10 is the smallest. Step III: helmet (first alphabetically among helmet and wallet) goes to the left, next to candle. Step IV: 26 (smallest even among 26 and 54) goes to the right, next to 10. Step V: wallet goes to the left.',
          a: 'Odd steps: the word that comes first alphabetically goes to the left end. Even steps: the smallest even number goes to the right end. The other items slide along.',
        },
        {
          q: 'Apply a rule (easy). Worked example: Input: falcon lemon planet 78 94 35. Step I: 94 falcon lemon planet 78 35. Step II: 94 lemon planet 78 35 falcon. Step III: 94 78 lemon planet 35 falcon. Step IV: 94 78 planet 35 lemon falcon. Step V: 94 78 35 planet lemon falcon. New input: nature eagle 87 spider 71 61. What will be Step III for the new input?',
          steps:
            'Rule from the example: odd steps send the largest number to the left end, even steps send the alphabetically first word to the right end, others shift. Number picks for the new input: 87, then 71, then 61. Word picks: eagle, nature, spider. Step I: 87 goes left: 87 nature eagle spider 71 61. Step II: eagle goes right: 87 nature spider 71 61 eagle. Step III: 71 goes left, beside 87: 87 71 nature spider 61 eagle.',
          a: '87 71 nature spider 61 eagle',
        },
        {
          q: 'Same puzzle: in Step III of the new input, which item is 4th from the left? And how many items are between 71 and eagle?',
          steps:
            'Step III is 87 71 nature spider 61 eagle. Counting from the left: 87, 71, nature, spider, so the 4th is spider. Between 71 and eagle lie nature, spider and 61, which is three items.',
          a: '4th from the left: spider. Items between 71 and eagle: 3',
        },
        {
          q: 'Apply a rule (medium). Worked example: Input: 11 mirror 76 umbrella 41 dolphin. Step I: mirror 11 76 umbrella 41 dolphin. Step II: mirror 11 76 umbrella dolphin 41. Step III: mirror dolphin 11 76 umbrella 41. Step IV: mirror dolphin 76 umbrella 11 41. Step V: mirror dolphin umbrella 76 11 41. New input: 11 97 24 umbrella guitar ocean. What will be Step V for the new input?',
          steps:
            'Rule: odd steps send the shortest word to the left end; even steps send the largest odd number to the right end (76 is even and is ignored); others shift. In the example the words mirror (6 letters), dolphin (7), umbrella (8) go left in that order, and the odd numbers 41, then 11 go right. For the new input the word picks are ocean (5), guitar (6), umbrella (8), and the odd numbers 97, then 11 go right; 24 is even, so it never moves. Step V is the final step, so use the "last step" shortcut: left picks ocean guitar umbrella, then the leftover 24, then the right picks 11 97.',
          a: 'ocean guitar umbrella 24 11 97',
        },
        {
          q: 'Which step is it? Same puzzle as above. In which step of the new input does the arrangement "ocean guitar 11 24 umbrella 97" appear?',
          steps:
            'Write the steps: Step I: ocean 11 97 24 umbrella guitar. Step II: ocean 11 24 umbrella guitar 97. Step III: ocean guitar 11 24 umbrella 97. In Step III two words and one number are in place at the ends (ocean, guitar on the left, 97 on the right), which matches the given line.',
          a: 'Step III',
        },
        {
          q: 'Swap rule, digit sums and last letters (hard). Input: 94 29 zebra 61 68 island 27 dolphin flower. Step I: 94 29 flower 61 68 island 27 dolphin zebra. Step II: 68 29 flower 61 94 island 27 dolphin zebra. Step III: 68 29 flower 61 94 dolphin 27 island zebra. Step IV: 68 94 flower 61 29 dolphin 27 island zebra. Step V: 68 94 flower 61 29 27 dolphin island zebra. A new input is nature 81 dragon 34 jacket 62 95 quartz 57. What is Step II for the new input, and which item is 6th from the right in it?',
          steps:
            'Look at the example. Step I: zebra went to the right end and flower, which sat there, took zebra\'s old place: a swap. Step II: 68 went to the left end and 94 took its place (swap). 68 is neither the largest nor the smallest number; digit sums are 94 → 13, 29 → 11, 61 → 7, 68 → 14, 27 → 9, so the largest digit sum is 68. (68 is also the smallest even number, and 94 the next one at Step IV, but at Step VI only odd numbers are left and 29 moves, so "smallest even" cannot be the rule.) For words, "alphabetically last" fits Steps I and III but not Step V (flower comes after dolphin, yet dolphin moved). The words\' last letters are zebra (a), island (d), dolphin (n), flower (r): the word whose last letter comes first in the alphabet moves each time. Rule: odd steps send the word whose last letter is earliest to the right end; even steps send the number with the largest digit sum to the left end; swap. New input: Step I: the last letters of the words are e (nature), n (dragon), t (jacket) and z (quartz), so nature goes to the right end, swapping with 57: 57 81 dragon 34 jacket 62 95 quartz nature. Step II: digit sums are 57 → 12, 81 → 9, 34 → 7, 62 → 8, 95 → 14, so 95 goes to the left end and swaps with 57: 95 81 dragon 34 jacket 62 57 quartz nature. Counting from the right: nature, quartz, 57, 62, jacket, 34.',
          a: 'Step II is 95 81 dragon 34 jacket 62 57 quartz nature; the 6th item from the right is 34',
        },
        {
          q: 'Jump to the final step (hard). Same puzzle. What is Step VIII (the last step) for the new input nature 81 dragon 34 jacket 62 95 quartz 57?',
          steps:
            'Write the pick orders. Numbers, by largest digit sum: 95 (14), 57 (12), 81 (9), 62 (8), then 34 (7) is left over. Words, by earliest last letter: nature (e), dragon (n), jacket (t), quartz (z). Numbers go left in pick order from the edge: 95 57 81 62. Words go right in pick order from the right edge inwards, so the line ends with quartz jacket dragon nature. The leftover 34 sits in the middle.',
          a: '95 57 81 62 34 quartz jacket dragon nature',
        },
      ],
    },
  ],
}

export default doc
