import type { StudyDoc } from '../../types'

const doc: StudyDoc = {
  id: 'word-set',
  title: 'Five Words',
  summary: `Five four-letter words (like CLIP GOES PLAN GRAD LORE) and five questions on them: letters between two letters of the alphabet, the letter midway, shifting every vowel and consonant, interchanging two letters to make meaningful words, and sorting letters and then words. One routine per set and a shortcut per type gets each answer under 10 seconds.`,
  practice: [{ label: 'Play Five Words', to: '/reasoning/word-set' }],
  blocks: [
    { t: 'heading', text: 'How the game works' },
    {
      t: 'bullets',
      title: 'What you are shown',
      items: [
        `You get **five four-letter words and five questions on them**, just like the exam. Every question is about the same five words, so the work you write down once (the alphabet places, the new words) serves several questions.`,
        `"Meaningful English word" means an ordinary dictionary word. Names, abbreviations and rare words are never used, and a question only appears when every swapped word is clearly a word or clearly not one.`,
        `Every question has five options and one right answer. Count answers use five consecutive numbers (0 reads "None"), "which letter" answers are letters, and "which word" answers are words from the sorted list.`,
      ],
    },
    {
      t: 'bullets',
      title: 'The question types',
      items: [
        `**Between (alphabet gap):** "How many letters are there between the fourth letter of the second word from the left end and the third letter of the second word from the right end, according to the English alphabetical series?" The two letters are always in different words.`,
        `**Midway:** "Which letter lies exactly midway between the first letter of the third word from the left end and the fourth letter of the second word from the right end?" The two letters are at least 4 places apart and their places add to an even number.`,
        `**Replace letters:** "If each vowel is replaced by the next letter and each consonant by the previous letter, how many words will contain repeated letters?" The shift can be vowels and consonants in opposite directions, everything next, everything previous, or only the vowels or only the consonants. Some questions instead ask "how many vowels will there be in all the newly formed words together?"`,
        `**Interchange two letters:** "If the first letter is interchanged with the third letter in each word, how many meaningful English words will be formed?" The pair of places can be 1st-3rd, 2nd-4th, 1st-2nd, 2nd-3rd, 3rd-4th or 1st-4th. A variant asks how many new words have a vowel as the 2nd (or 1st, 3rd, 4th) letter.`,
        `**Sort letters, then words:** "If the letters in each word are arranged alphabetically, and the resulting words are then arranged in dictionary order, how many words will retain their original positions?" or "... which word will be 2nd from the left end?" Higher levels use reverse alphabetical order for the letters, reverse dictionary order for the words, or both.`,
        `Letters are named through their word, such as "the 3rd letter of the 2nd word from the right end" or "the last letter ...". On easy, letters are counted from the left only; medium sometimes counts from the right; hard uses every kind of reference.`,
      ],
    },
    {
      t: 'bullets',
      title: 'Settings',
      items: [
        `**Difficulty:** Easy (letters counted from the left, simple replacements), Medium (letters from either end, more kinds of replacement), Hard (every kind of reference, reverse orders, all letter pairs), or Mixed.`,
        `**Question type:** All types (one of each in every set), Between / midway, Replace letters, Interchange letters, or Sort letters and words.`,
        `**Number of questions:** 5, 10, 15 or 20, which means 1 to 4 sets of five. Each set has its own five words.`,
      ],
    },
    {
      t: 'bullets',
      title: 'Answers, hints and results',
      items: [
        `Tap an answer. A wrong tap counts as a mistake and you stay on the question; the hint tells you where to look and the results screen shows the full working (the new words, which ones count, and every alphabet place used).`,
        `Before you tap, check the end of the question: "how many" answers are counts (0 to 5 for words), while "which letter" and "which word" answers are taken from the options.`,
      ],
    },

    { t: 'heading', text: 'Shortcuts & tips' },
    {
      t: 'bullets',
      title: 'The 10-second routine',
      items: [
        `**Once per set (10 to 15 seconds):** write the alphabet place under the first letter of each word and, for the position questions, number the five words.`,
        `**Per question (under 10 seconds):** 2 seconds to name the type, 5 seconds for its shortcut below, 2 seconds to tap.`,
        `**Before you tap,** check the end of the question: "how many" answers are counts (0 to 5 for words), while "which letter" and "which word" answers are taken from the options.`,
      ],
    },
    {
      t: 'bullets',
      title: 'Between and midway (alphabet places)',
      items: [
        `**Know the landmarks:** E = 5, J = 10, O = 15, T = 20, Y = 25, Z = 26. Reach any letter from the nearest landmark instead of counting from A.`,
        `**Words from the right:** with five words, "the 2nd word from the right" is the 4th from the left (6 - 2). **Letters from the right:** in a four-letter word the 3rd from the right is the 2nd from the left (5 - 3).`,
        `**Mirror letters add up to 27:** A and Z, B and Y, C and X.`,
      ],
    },
    {
      t: 'formulas',
      title: 'Between and midway formulas',
      rows: [
        { name: `Letters between two letters`, formula: `bigger place - smaller place - 1` },
        { name: `Letter exactly midway`, formula: `(first + second) ÷ 2`, note: `Both places must be odd or both even.` },
        { name: `n-th word from the right (5 words)`, formula: `6 - n from the left` },
        { name: `n-th letter from the right (4-letter word)`, formula: `5 - n from the left` },
      ],
    },
    {
      t: 'bullets',
      title: 'Replace every letter (repeated letters)',
      items: [
        `**Do not write all five new words.** After the change, two letters are equal only if they were equal before, or if they stood exactly as far apart as the two shifts bring them together.`,
        `**Vowel to the next letter, consonant to the previous letter:** a repeat appears when a vowel and a consonant stand **two places apart in the alphabet**: A and C, E and G, I and K, O and Q, U and W (E becomes F and G becomes F, as in GOES). Look for those pairs inside each word.`,
        `**Everything shifted the same way** (all next, or all previous): nothing new can repeat, so only words that already had a repeated letter count. **Only vowels (or only consonants) shifted:** a vowel and a consonant meet when the vowel moves onto the consonant's place, such as A becoming B beside a B.`,
        `**Vowels in the new words:** a vowel always lands on a consonant (the letters beside A, E, I, O, U are never vowels), so only a consonant can become a vowel: going back from F, J, P or V (to E, I, O, U), or going forward from D, H, N or T.`,
      ],
    },
    {
      t: 'table',
      title: 'Shift cheat sheet (vowel next, consonant previous)',
      head: ['Pair in the word', 'What happens'],
      rows: [
        ['A and C', 'A becomes B, C becomes B: a repeat'],
        ['E and G', 'E becomes F, G becomes F: a repeat'],
        ['I and K', 'I becomes J, K becomes J: a repeat'],
        ['O and Q', 'O becomes P, Q becomes P: a repeat'],
        ['U and W', 'U becomes V, W becomes V: a repeat'],
      ],
      note: `Consonants that turn into vowels: F, J, P, V when shifted back (E, I, O, U); D, H, N, T when shifted forward (E, I, O, U).`,
    },
    {
      t: 'bullets',
      title: 'Interchange two letters (meaningful words)',
      items: [
        `**Swap, then say the word aloud.** Words that survive a swap come in pairs that are each other's swap: LORE and ROLE, TAME and MATE, DOGS and GODS. If the swap leaves a run of consonants at the end (CLIP becomes ILCP, GRAD becomes ARGD), it is not a word.`,
        `Letter pairs such as BK, DT, KC or GD never sit side by side in an ordinary English word, and three consonants in a row at the start of a word are rare (only starts like STR, SPR, SCR, SHR, THR). Spot one, and you can say "not a word" at once.`,
        `Check **every word**, but stop thinking about a swap as soon as it gives a stack of consonants: those are the quick "no" answers, so spend your seconds on the swaps that look like words.`,
      ],
    },
    {
      t: 'bullets',
      title: 'Sort the letters, then the words',
      items: [
        `**Sort each word first** (CLIP becomes CILP), then **order the new words by their first letter**; only on a tie look at the second letter. You can ignore the later letters of most words.`,
        `**"Retain original positions":** write the sorted words in the order given, write the ordered list under it, and count the places where the two lists are the same word. Words that are already the first, or last, of the order are the easy ones to check first.`,
        `**"Reverse alphabetical order"** means Z to A inside each word, **"reverse dictionary order"** means the whole list is read from the last word of the dictionary order to the first.`,
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Sorting, in one line',
      text: `Sort inside every word, then compare **first letters** of the five new words to order them. Count a word as "retaining its position" only if the same word stands in the same place in both lists.`,
    },

    { t: 'heading', text: 'Worked examples' },
    {
      t: 'text',
      text: `All examples use the five words **CLIP GOES PLAN GRAD LORE**, the set from the exam page this game is based on.`,
    },
    {
      t: 'examples',
      items: [
        {
          q: `How many letters are there between the fourth letter of the second word from the left end and the third letter of the second word from the right end, according to the English alphabetical series?`,
          steps: `The 2nd word from the left is GOES, and its 4th letter is S (19th letter). The 2nd word from the right is GRAD (from the right: LORE, GRAD), and its 3rd letter is A (1st letter). Between them: 19 - 1 - 1.`,
          a: `17`,
        },
        {
          q: `Which letter lies exactly midway between the first letter of the third word from the left end and the fourth letter of the second word from the right end?`,
          steps: `The 3rd word from the left is PLAN, first letter P (16th). The 2nd word from the right is GRAD, 4th letter D (4th). Both places are even, so a middle letter exists: (16 + 4) ÷ 2 = 10, the 10th letter.`,
          a: `J`,
        },
        {
          q: `If each vowel is replaced by the next letter and each consonant by the previous letter, how many words will contain repeated letters?`,
          steps: `CLIP becomes BKJO, GOES becomes FPFR, PLAN becomes OKBM, GRAD becomes FQBC, LORE becomes KPQF. Only GOES repeats a letter (E becomes F and G becomes F: E and G are two places apart, one vowel and one consonant).`,
          a: `1`,
        },
        {
          q: `If each vowel is replaced by the next letter and each consonant by the previous letter, how many vowels will there be in all the newly formed words together?`,
          steps: `Use the new words BKJO, FPFR, OKBM, FQBC, KPQF. Only a consonant going back from P, F, J or V can become a vowel, so look for the vowels in the new words: O in BKJO (from P in CLIP) and O in OKBM (from P in PLAN).`,
          a: `2`,
        },
        {
          q: `If the first letter is interchanged with the third letter in each word, how many meaningful English words will be formed?`,
          steps: `CLIP becomes ILCP (a run of consonants at the end, not a word), GOES becomes EOGS (not a word), PLAN becomes ALPN (not a word), GRAD becomes ARGD (not a word), LORE becomes ROLE (a word, LORE and ROLE are each other's swap).`,
          a: `1`,
        },
        {
          q: `If the first letter is interchanged with the second letter in each word, how many of the newly formed words will have a vowel as the first letter?`,
          steps: `LCIP, OGES, LPAN, RGAD, OLRE. The first letter of the new word is the old second letter, so look for vowels in the second place of the old words: GOES (O) and LORE (O).`,
          a: `2`,
        },
        {
          q: `If the letters in each word are arranged alphabetically, and the resulting words are then arranged in dictionary order, how many words will retain their original positions?`,
          steps: `Sorted letters: CILP, EGOS, ALNP, ADGR, ELOR. In dictionary order: ADGR, ALNP, CILP, EGOS, ELOR. Compare place by place: CILP/ADGR, EGOS/ALNP, ALNP/CILP, ADGR/EGOS, ELOR/ELOR. Only place 5 (ELOR) is the same word.`,
          a: `1`,
        },
        {
          q: `If the letters in each word are arranged in reverse alphabetical order, and the resulting words are then arranged in reverse dictionary order from left to right, which word will be 2nd from the left end?`,
          steps: `Z to A inside each word: PLIC, SOGE, PNLA, RGDA, ROLE. Dictionary order of these is PLIC, PNLA, RGDA, ROLE, SOGE. Reverse dictionary order: SOGE, ROLE, RGDA, PNLA, PLIC. The 2nd from the left is ROLE.`,
          a: `ROLE`,
        },
      ],
    },
  ],
}

export default doc
