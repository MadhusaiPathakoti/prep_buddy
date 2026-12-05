import type { StudyDoc } from '../../types'

const doc: StudyDoc = {
  id: 'meaningful-words',
  title: 'Meaningful Words',
  summary: `Given a few letters, how many meaningful English words can you form using every letter exactly once, or which of five words can be formed? Try the arrangements in a fixed order (one starting letter at a time), use the vowels to skip impossible ones, and never stop at the first word you find.`,
  practice: [{ label: 'Play Meaningful Words', to: '/reasoning/meaningful-words' }],
  blocks: [
    { t: 'heading', text: 'How the game works' },
    {
      t: 'bullets',
      title: 'What you are shown',
      items: [
        `A set of 3 to 6 letters in a jumbled order, for example E, R, A and N, and one question about them. Every letter must be used exactly once in each word.`,
        `**How many words:** "How many meaningful English words can be formed using the letters E, R, A and N, with each letter used only once in each word?" You choose from five numbers (counts from 1 to 6), shown in increasing order.`,
        `**Which word:** "Which of the following words can be formed using all the letters ...?" One of the five options uses exactly those letters. The wrong options need a different letter, and the nearest ones (one letter away) are shown first because those are the real traps.`,
      ],
    },
    {
      t: 'bullets',
      title: 'What counts as a word',
      items: [
        `A word counts only if it is an ordinary dictionary word that is on the game's vetted list of anagram sets. Names, abbreviations and rare or old-fashioned words never decide an answer.`,
        `A word must use **all** the given letters, **once each**: no letter left out, no letter added.`,
        `Plurals and other forms count when they are real words (STEAM can make TEAMS and MEATS).`,
      ],
    },
    {
      t: 'bullets',
      title: 'Settings',
      items: [
        `**Difficulty:** Easy (3 letters, or 4 letters with one or two words), Medium (4 to 5 letters, two to four words), Hard (5 to 6 letters, or 4-letter sets with four or more words), or Mixed (a blend of all three).`,
        `**Question type:** All types, How many words, or Which word can be formed.`,
        `**Number of questions:** 3, 5, 10, 15 or 20. The same set of letters is not repeated for the same question type in one session.`,
      ],
    },
    {
      t: 'bullets',
      title: 'Answers, hints and results',
      items: [
        `Tap an option. A wrong tap counts as a mistake, crosses that option out and you stay on the question. **Show a hint** tells you the method; **Skip** reveals the answer.`,
        `The review tries **every arrangement for you, one starting letter at a time**, and lights up the meaningful ones, so you can see exactly which words you missed.`,
      ],
    },

    { t: 'heading', text: 'Shortcuts & tips' },
    {
      t: 'bullets',
      title: 'Do it in an order, so nothing is missed',
      items: [
        `**Fix the first letter, then arrange the rest.** Do every arrangement that starts with the first letter, then every one that starts with the next, and so on. 3 letters make 6 arrangements, 4 make 24, 5 make 120.`,
        `Tick the meaningful ones and **count only those**. Never stop at the first word you find: sets of letters often make two, three or four words.`,
      ],
    },
    {
      t: 'bullets',
      title: 'Cut the work with the vowels',
      items: [
        `A word needs a vowel, and vowels and consonants usually take turns. **Skip impossible starts**: words do not begin with RN, NR, or a vowel pair like AE.`,
        `**Look for common patterns:** starts such as ST, TR, PL, CR; endings such as -ER, -ED, -ES, -NG, -ST; and words made by moving one letter (EARN becomes NEAR).`,
        `For 5 or 6 letters, do not write all the arrangements: **build from a pattern** (a likely beginning and ending), then check the middle.`,
      ],
    },
    {
      t: 'callout',
      kind: 'trap',
      title: 'What counts as a word here',
      text: `Use **all** the given letters, **once each**: no letter left out, no letter added. And only **everyday dictionary words** count, not names, abbreviations or rare words. Plurals and other forms count when they are real words (STEAM gives TEAMS and MEATS).`,
    },
    {
      t: 'bullets',
      title: '"Which word can be formed?" questions',
      items: [
        `Check each option **letter by letter** against the given letters. One extra letter, one missing letter or one letter used twice rules it out. The wrong options are often one letter away.`,
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'The sorting check',
      text: `Sort the given letters alphabetically and do the same for each option: the right one gives **exactly the same letters**. For example D, E, A, L sorted is ADEL, and LEAD sorted is also ADEL, while LEAN sorts to AELN and is out.`,
    },

    { t: 'heading', text: 'Worked examples' },
    {
      t: 'examples',
      items: [
        {
          q: `How many meaningful English words can be formed using the letters E, R, A and N, with each letter used only once in each word?`,
          steps: `Four letters give 4 × 3 × 2 × 1 = 24 arrangements. Take them one starting letter at a time, 6 each. A...: AENR, AERN, ANER, ANRE, AREN, ARNE, none is a word. E...: EANR, EARN, ENAR, ENRA, ERAN, ERNA, only EARN. N...: NAER, NARE, NEAR, NERA, NRAE, NREA, only NEAR. R...: RAEN, RANE, REAN, RENA, RNAE, RNEA, none.`,
          a: `2 (EARN, NEAR)`,
        },
        {
          q: `How many meaningful English words can be formed using the letters E, A and T, with each letter used only once in each word?`,
          steps: `Three letters give 3 × 2 × 1 = 6 arrangements. A...: AET, ATE (word). E...: EAT (word), ETA. T...: TAE, TEA (word). ETA (a Greek letter, or an abbreviation), AET and TAE do not count.`,
          a: `3 (ATE, EAT, TEA)`,
        },
        {
          q: `How many meaningful English words can be formed using the letters P, A and T, with each letter used only once in each word?`,
          steps: `6 arrangements: A...: APT (word), ATP. P...: PAT (word), PTA. T...: TAP (word), TPA.`,
          a: `3 (APT, PAT, TAP)`,
        },
        {
          q: `How many meaningful English words can be formed using the letters L, I, V and E, with each letter used only once in each word?`,
          steps: `24 arrangements. This set has several words, so do not stop at the first. E...: EVIL. L...: LIVE. V...: VEIL, VILE. I... gives nothing.`,
          a: `4 (EVIL, LIVE, VEIL, VILE)`,
        },
        {
          q: `How many meaningful English words can be formed using the letters D, O and G, with each letter used only once in each word?`,
          steps: `6 arrangements: D...: DOG (word), DGO. G...: GOD (word), GDO. O...: ODG, OGD. Any arrangement that starts with a vowel and then two consonants rarely works.`,
          a: `2 (DOG, GOD)`,
        },
        {
          q: `Which of the following words can be formed using all the letters D, E, A and L, with each letter used only once? LEAN, DEAR, LEAD, HEAD, READ`,
          steps: `Sort the given letters: ADEL. Sort each option: LEAN gives AELN (has N, no D), DEAR gives ADER (R instead of L), LEAD gives ADEL (exact match), HEAD gives ADEH (H instead of L), READ gives ADER (R instead of L).`,
          a: `LEAD`,
        },
        {
          q: `Can the word TEAMS be formed using all the letters S, T, E, A and M, with each letter used only once?`,
          steps: `Sort both: S, T, E, A, M gives AEMST, and TEAMS gives AEMST, an exact match. With five letters there are 120 arrangements, so build from patterns instead of writing them all: STEAM, TEAMS, MEATS, MATES and TAMES are all real words from this set.`,
          a: `Yes`,
        },
      ],
    },
  ],
}

export default doc
