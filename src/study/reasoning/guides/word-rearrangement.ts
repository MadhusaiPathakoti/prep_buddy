import type { StudyDoc } from '../../types'

const doc: StudyDoc = {
  id: 'word-rearrangement',
  title: 'Word Rearrangement',
  summary: `A word is rearranged by a stated rule (letters swapped end to end, in pairs or in halves, sorted or rotated) and you answer about the new word: how many consonants or vowels stand beside each other, which letter is at a place, or how many letters did not move. Write the new word, tag it V and C, and count from that line only.`,
  practice: [{ label: 'Play Word Rearrangement', to: '/reasoning/word-rearrangement' }],
  blocks: [
    { t: 'heading', text: 'How the game works' },
    {
      t: 'bullets',
      title: 'What you are shown',
      items: [
        `A single question that names a word and says how it is rearranged, for example: In the word 'BENEVOLENT', if the first letter is interchanged with the last letter, the second letter with the second last letter and so on, how many consonants will be immediately preceded by another consonant?`,
        `**Rules fixed by the game:** A, E, I, O and U are the vowels and every other letter is a consonant. Words containing Y are never used, so you never have to decide about Y.`,
        `"Immediately preceded by" means the letter just to the **left**; "immediately followed by" means the letter just to the **right**. A letter at an end has no neighbour on that side, so it cannot count for that side. "Remain at the same position" compares the new word with the original, place by place.`,
      ],
    },
    {
      t: 'bullets',
      title: 'The rearrangements the game can use',
      items: [
        `**Written backwards:** first letter with the last, second with the second last, and so on. In an odd-length word the middle letter stays.`,
        `**Neighbours swapped in pairs:** 1st with 2nd, 3rd with 4th ... With an odd length the last letter stays where it is.`,
        `**Halves exchanged:** the first half block and the last half block trade places. In an odd-length word the middle letter stays in the middle.`,
        `**Sorted:** letters arranged alphabetically (A to Z) or in reverse alphabetical order (Z to A) within the word. (Medium and hard.)`,
        `**Rotated:** the last 2, 3 or 4 letters are moved to the front, keeping their order. (Hard only.)`,
        `On hard questions **two rearrangements are chained**, done in the order given. The second one is never a sort, because sorting would wipe out whatever came before it.`,
      ],
    },
    {
      t: 'bullets',
      title: 'The question types',
      items: [
        `**Count by neighbours:** "how many consonants (or vowels) will be immediately preceded by another consonant, or by a vowel", "... immediately followed by ...", and on hard level the two-sided form "... immediately preceded by a vowel and immediately followed by a vowel".`,
        `**Which letter:** "which letter will be 4th from the left end (or from the right end) of the new word?"`,
        `**Letters that stay put:** "how many letters will remain at the same position as in the original word?"`,
        `Counts are answered from five numbers close to the right one, in increasing order. Letter answers come as five letters in alphabetical order.`,
      ],
    },
    {
      t: 'bullets',
      title: 'Settings',
      items: [
        `**Difficulty:** Easy (6 to 7 letters, one simple rearrangement and questions about neighbours or a letter), Medium (8 to 9 letters, sorting too, letters that stay put), Hard (9 to 11 letters, two rearrangements in a row, rotations, both-sided neighbours), or Mixed.`,
        `**Question type:** All types, Count by neighbours, Which letter, or Letters that stay put.`,
        `**Number of questions:** 3, 5, 10, 15 or 20.`,
      ],
    },
    {
      t: 'bullets',
      title: 'Answers, hints and results',
      items: [
        `Tap an option. A wrong tap counts as a mistake, crosses that option out and you stay on the question. **Show a hint** tells you the method; **Skip** reveals the answer.`,
        `The review is a **step-by-step explanation**: it shows the word being rearranged one swap at a time, then marks every letter V or C and goes through each letter you are counting, saying why it counts or does not.`,
      ],
    },

    { t: 'heading', text: 'Shortcuts & tips' },
    {
      t: 'callout',
      kind: 'tip',
      title: 'The 4-step method',
      text: `**Step 1:** write the word with its places numbered under it. **Step 2:** write the new word on the line below. **Step 3:** put **V** or **C** under every letter of the new word. **Step 4:** count from that line only. Never count on the original word: the question is always about the **new** word.`,
    },
    {
      t: 'bullets',
      title: 'Rearrangement shortcuts',
      items: [
        `**First with last, second with second last, and so on** is just the word written **backwards**. In an odd-length word the middle letter stays.`,
        `**1st with 2nd, 3rd with 4th ...:** swap neighbours in pairs (AB CD EF becomes BA DC FE). With an odd length the last letter stays.`,
        `**Halves exchanged:** cut the word into a left block and a right block and swap the blocks; an odd word keeps its middle letter in the middle.`,
        `**Sorted / last k letters to the front:** write the letters in the new order in one go. If a question does two steps, do them in the order given.`,
      ],
    },
    {
      t: 'bullets',
      title: 'Counting what stands next to what',
      items: [
        `**"Immediately preceded by"** is the letter just to the **left**. **"Immediately followed by"** is the letter just to the **right**. The first letter has nothing before it; the last has nothing after it, so neither can count for that side.`,
        `**Both sides:** check the left neighbour **and** the right neighbour; a letter counts only when both fit.`,
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Runs of the same kind',
      text: `For "consonant preceded by another consonant": in a run of k consonants in a row, **k - 1 of them count**. Add up (k - 1) over every run. The same works for vowels and for "followed by".`,
    },
    {
      t: 'bullets',
      title: 'Which letter, and how many stay put',
      items: [
        `**"From the right end":** the 1st place from the right is the **last** letter. In an n-letter word the k-th from the right is the (n - k + 1)-th from the left.`,
        `**Letters that stay in the same place:** write the old and new word one under the other and compare place by place. Only an exact match counts.`,
      ],
    },
    {
      t: 'callout',
      kind: 'trap',
      title: 'Count on the new word',
      text: `The most common slip is to tag V and C on the original word. Another is to count the letter that is next to the one you want in the sequence you started with. Rewrite the whole new word first, even for short words.`,
    },

    { t: 'heading', text: 'Worked examples' },
    {
      t: 'examples',
      items: [
        {
          q: `In the word 'BENEVOLENT', if the first letter is interchanged with the last letter, the second letter with the second last letter and so on, how many consonants will be immediately preceded by another consonant?`,
          steps: `Interchanging end to end is writing it backwards: TNELOVENEB. Tag V and C: C C V C V C V C V C (T N E L O V E N E B). A consonant counts only if the letter just before it is also a consonant. N (place 2) follows T, a consonant, so it counts. L follows E, V follows O, N follows E, B follows E, so none of those count.`,
          a: `1`,
        },
        {
          q: `In the word 'MARKETING', if the first and second letters are interchanged, the third and fourth letters are interchanged and so on, which letter will be 4th from the right end of the new word?`,
          steps: `Nine letters, so swap neighbours in pairs and the last letter G stays: AM KR TE NI G → AMKRTENIG. 4th from the right = 9 - 4 + 1 = 6th from the left: A M K R T E → E.`,
          a: `E`,
        },
        {
          q: `In the word 'PLANET', if the first 3 letters and the last 3 letters are interchanged as two blocks, which letter will be 3rd from the right end of the new word?`,
          steps: `PLA and NET trade places: NETPLA. 3rd from the right = 6 - 3 + 1 = 4th from the left: N E T P → P.`,
          a: `P`,
        },
        {
          q: `In the word 'DIAMOND', if each letter is interchanged end to end (written backwards), how many letters will remain at the same position as in the original word?`,
          steps: `Backwards gives DNOMAID. Write the old and new word one under the other: D I A M O N D and D N O M A I D. Compare place by place: place 1 D/D same, 2 I/N, 3 A/O, place 4 M/M same, 5 O/A, 6 N/I, place 7 D/D same. The middle letter of an odd word always stays, and here the two Ds also match.`,
          a: `3`,
        },
        {
          q: `In the word 'CAPITAL', if the first and second letters are interchanged, the third and fourth letters are interchanged and so on, how many vowels will be immediately followed by a consonant?`,
          steps: `Seven letters, the last (L) stays: CA PI TA L → ACIPATL. Tag: A C I P A T L = V C V C V C C. Each vowel and its right neighbour: A then C (consonant, counts), I then P (counts), A then T (counts).`,
          a: `3`,
        },
        {
          q: `In the word 'PLANET', if the letters are arranged in alphabetical order within the word, how many letters will remain at the same position as in the original word?`,
          steps: `Sorted: AELNPT. Write it under PLANET and compare: P/A, L/E, A/L, N/N (same), E/P, T/T (same).`,
          a: `2`,
        },
        {
          q: `Hard, two steps: In the word 'PLANET', first the neighbours are swapped in pairs, and then the last 2 letters are moved to the front, keeping their order. How many consonants will be immediately preceded by another consonant?`,
          steps: `Step 1, pairs: LP NA TE → LPNATE. Step 2, last 2 letters (TE) to the front: TELPNA. Tag: C V C C C V (T E L P N A). Consonants with a consonant just before them: P (after L) and N (after P). T is first, L follows E.`,
          a: `2`,
        },
        {
          q: `Hard, two sides: In the word 'MARKETING', first the first 4 letters and the last 4 letters are interchanged as two blocks (the middle letter staying), and then the word is written backwards. How many consonants will be immediately preceded by a vowel and immediately followed by a vowel?`,
          steps: `Step 1, halves: MARK / E / TING become TING E MARK = TINGEMARK. Step 2, backwards: KRAMEGNIT. Tag: C C V C V C C V C (K R A M E G N I T). Look at each consonant's two neighbours. M sits between A and E, so it counts. R is after K, G is after E but before N, N is after G, so those fail. K is first and T is last, so they have a missing side.`,
          a: `1`,
        },
      ],
    },
  ],
}

export default doc
