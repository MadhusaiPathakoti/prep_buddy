import type { StudyDoc } from '../../types'

const doc: StudyDoc = {
  id: 'coding-decoding',
  title: 'Coding–Decoding',
  summary:
    'Several statements are written in a made-up code with the code words in scrambled order. Words and codes that two statements share reveal which code belongs to which word.',
  practice: [{ label: 'Play Coding–Decoding', to: '/reasoning/coding-decoding' }],
  blocks: [
    { t: 'heading', text: 'How the game works' },
    {
      t: 'bullets',
      title: 'What you are shown',
      items: [
        'A set of coded statements: "In a certain coded language: 1. Book school good is coded as ril ilu uko, 2. Good school story is coded as ilu col uko ...". The codes are scrambled, so **position tells you nothing**: the first code is not the code of the first word.',
        'Each code is a three-letter word (like ril, ilu, uko). Every word has one code of its own and every code belongs to one word. A code is not built from the letters of its word.',
        'A set of statements comes with several questions (3 per set on easy, 4 on medium and hard). The same statements are shown with each question of the set.',
        'The question asks either "What is the code for \'book\'?" (code for a word) or "Which word is coded as \'col\'?" (word for a code), with five options.',
        'The game only asks about words the statements really force. A word that cannot be pinned down (see the trap below) is never asked, so every answer is certain, not a guess.',
        'After the round, every answer is worked out step by step: the statements used, then each deduction ("statement 1 and statement 2 have these in common ...").',
      ],
    },
    {
      t: 'bullets',
      title: 'Settings',
      items: [
        '**Easy:** 3 statements of 3 words each, 6 different words, 1 to 2 steps of deduction.',
        '**Medium:** 4 statements of 4 words, 9 different words, 2 to 3 steps, like the exam.',
        '**Hard:** 5 statements of 5 words, 11 different words, 2 to 5 steps, and every set contains at least one word that needs a 3-step chain.',
        '**Mixed** picks a level for each set. Question type: Both ways, Code for a word, or Word for a code. Number of questions: 3, 5, 8, 12, 16, 20 or 24.',
      ],
    },

    { t: 'heading', text: 'Shortcuts & tips' },
    {
      t: 'bullets',
      title: 'The two moves that solve everything',
      items: [
        '**Common words, common codes (intersection).** If two statements share exactly one word and exactly one code, that word and that code match.',
        '**What is left over (difference).** If you have a group of words matched with a group of codes, and you already know part of the group, the leftover words match the leftover codes. A statement minus another statement works the same way.',
        'Both moves only work when the number of words and the number of codes in the group are equal, so always count them.',
        'You can combine results again: a pair you found can be intersected with a third statement, or taken out of a fourth. A 3-step chain is just three of these moves in a row.',
      ],
    },
    {
      t: 'bullets',
      title: 'A routine that works',
      items: [
        'Start with the pair of statements that share the **fewest** words. List the words they share and the codes they share. One word and one code? It is a match: write it down.',
        'Two shared words and two shared codes? Write them as a pair "{we, they} = {szs, mmv}", in some order. Use a third statement to split the pair.',
        'Cross out each word and code you have matched in every statement. The statements shrink, and new "one word, one code" overlaps appear.',
        'Write each result as a short line in a table (word : code). When the asked word is matched, stop. Do not try to decode every word.',
        'For a "word for a code" question, find the code in the statements first and work with the statements that contain it; the same moves apply.',
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Check with a second statement',
      text: 'When you find a match, test it against any other statement that contains the word: its code must be there too, and any statement without the word must not contain the code. A match that breaks this is wrong.',
    },
    {
      t: 'callout',
      kind: 'trap',
      title: 'Some words cannot be pinned down',
      text: 'If two words always appear together, and their two codes always appear together, you cannot tell which is which. In the first example below, "she" and "are" are exactly like that. The game never asks such a word, and in the exam you should not guess: choose from what the statements force.',
    },
    {
      t: 'bullets',
      title: 'Common slips',
      items: [
        'Matching by position (first word with first code). The codes are scrambled on purpose.',
        'Treating words that look alike as one word: "play" and "playing", or "read" and "reading", are different words with different codes.',
        'Counting "is coded as" as a word. It is the fixed wording, not part of the code.',
        'Stopping at a pair: {they, we} = {mmv, szs} is not an answer until you know which is which.',
      ],
    },
    { t: 'heading', text: 'Other kinds of coding you will meet in exams' },
    {
      t: 'bullets',
      title: 'Letter coding (the "Letter codes" kind of the game)',
      items: [
        '**Letter shift:** every letter moves the same number of places, e.g. +1. If CAT is coded DBU, DOG is coded EPH. Find the shift from one letter of the first word.',
        '**Opposite letters:** A with Z, B with Y ... The positions add to 27, so the opposite of position p is 27 − p. BAT becomes YZG.',
        '**Changing shifts:** +1, +2, +3 ... on successive letters. CAT with these shifts becomes DCW.',
        '**Position sums:** the word is coded as the sum of the letter positions (A = 1 ... Z = 26). BAD = 2 + 1 + 4 = 7.',
        '**Reversal:** the letters are written backwards. TRAIN becomes NIART.',
        'In every letter type: write the positions of one word and its code under each other and look at the differences: constant, changing in a pattern, or sums to 27.',
      ],
    },
    {
      t: 'bullets',
      title: 'Letter + number codes (the "Letter + number codes" kind of the game)',
      items: [
        'Sentences are written with **one code of a letter and a number for every word**, e.g. "Farmers produce fresh vegetables" is written as "V16 I6 X41 H5". The codes of a sentence are usually in scrambled order, and the words are not repeated across the sentences, so you must find the rule itself.',
        '**Match the numbers first.** The number is usually the easiest part to spot: try the sum of the alphabet positions of the vowels (A=1, E=5, I=9, O=15, U=21), of the consonants, of all the letters, or the number of letters. FRESH has one vowel, E = 5, and the code H5 has the number 5.',
        '**Then find the letter.** It comes from one letter of the word: the first, the second, the last, the second-last ... Compare the code letter with those letters: it is the same letter, moved a fixed number of places, or the **opposite letter** (A↔Z, B↔Y ..., positions add to 27). FRESH: second-last letter S, opposite H, so FRESH = H5.',
        'Y counts as a **consonant** unless the sentences show otherwise: ENJOY has only E and O as vowels (5 + 15 = 20, code L20).',
        'Test the rule on **every** word of the sentences before using it. A rule that fits two words can still be wrong.',
        'Questions: "What is the code for ...?" (one word or two: give the codes in the order of the words) and "Which word represents the code ...?" (work backwards: the letter tells you the second-last letter, the number the vowel sum, then test each option).',
        'The game only asks about words whose code the sentences really force, so a word with a Y is asked only when the sentences show whether Y counts.',
      ],
    },

    { t: 'heading', text: 'Worked examples' },
    {
      t: 'text',
      text: '**Set 1 (easy).** In a certain coded language: 1. Book school good is coded as ril ilu uko. 2. Good school story is coded as ilu col uko. 3. She good are is coded as zum uko nez.',
    },
    {
      t: 'examples',
      title: 'Questions on Set 1',
      items: [
        {
          q: 'What is the code for "book"?',
          steps:
            'Statements 1 and 2 share the words {school, good} and the codes {ilu, uko}: a pair. Statement 1 is left with {book} once statement 2 is taken out, and its codes are left with {ril}.',
          a: 'ril',
        },
        {
          q: 'Which word is coded as "uko"?',
          steps:
            'Statements 1 and 3 share exactly one word, good, and exactly one code, uko. So good = uko. (Check against statement 2: it has good and the code uko.)',
          a: 'good',
        },
        {
          q: 'Which word is coded as "col"?',
          steps:
            'Statement 2 is left with {story} once statement 1 is taken out, and its codes are left with {col}.',
          a: 'story',
        },
        {
          q: 'Could the game ask the code for "she"?',
          steps:
            '"she" and "are" appear only in statement 3, with the codes zum and nez: after good = uko is removed, {she, are} = {zum, nez} in either order. Nothing separates them.',
          a: 'No: it cannot be decided, so such a word is never asked',
        },
      ],
    },
    {
      t: 'text',
      text: '**Set 2 (medium).** 1. Reading book good story is coded as tts lav keb cib. 2. Book story school she is coded as lav tts diz zik. 3. Story class read school is coded as lij dis zik tts. 4. Story are she read is coded as tts dos lij diz.',
    },
    {
      t: 'examples',
      title: 'Questions on Set 2',
      items: [
        {
          q: 'Which word is coded as "lav"?',
          steps:
            'Step 1: statements 1 and 2 share {book, story} and {tts, lav}: a pair. Step 2: take statement 3 out of that pair. Statement 3 contains story and the code tts, so what is left is book = lav.',
          a: 'book',
        },
        {
          q: 'Which word is coded as "dos"?',
          steps:
            'Step 1: statement 2 minus statement 1 leaves {she, school} = {diz, zik}. Step 2: statement 4 minus statement 3 leaves {she, are} = {diz, dos}. Step 3: take step 1 out of step 2: the common word she goes with the common code diz, so are is left with dos.',
          a: 'are',
        },
      ],
    },
    {
      t: 'text',
      text: '**Set 3 (hard).** 1. We board team they winning is coded as mmv eka szs drf duc. 2. Are is we chess they is coded as mmv soc baf szs umu. 3. Board they we match winning is coded as usa szs duc mmv drf. 4. Is match we team winning is coded as eka usa drf szs umu. 5. She match chess game board is coded as duc baf usa opi stf. (In statement 2 and 4, "is" at the start is one of the words; the "is" before "coded as" is the fixed wording.)',
    },
    {
      t: 'examples',
      title: 'Questions on Set 3',
      items: [
        {
          q: 'What is the code for "we"?',
          steps:
            'Step 1: statements 1 and 2 share the words {we, they} and the codes {mmv, szs}: a pair. Step 2: statement 4 has we but not they, and the code szs but not mmv, so intersecting the pair with statement 4 gives we = szs.',
          a: 'szs',
        },
        {
          q: 'Which word is coded as "mmv"?',
          steps:
            'The same pair {we, they} = {szs, mmv}. We showed we = szs, so they takes the leftover code: they = mmv.',
          a: 'they',
        },
      ],
    },
    {
      t: 'text',
      text: '**Set 4 (letter + number codes).** 1. "Farmers produce fresh vegetables" is written as "V16 I6 X41 H5". 2. "Teachers inspire students" is written as "G26 I11 I23". 3. "Bright children enjoy playing outdoors" is written as "M10 S9 I66 V14 L20". 4. "Ancient temples attract tourists" is written as "G45 M15 V10 X2".',
    },
    {
      t: 'examples',
      title: 'Questions on Set 4',
      items: [
        {
          q: 'Find the rule.',
          steps:
            'Statement 4: ATTRACT has the vowels A, A: 1 + 1 = 2, and the only code with 2 is X2. ANCIENT has A, I, E: 1 + 9 + 5 = 15, so ANCIENT = M15. So the number is the sum of the vowel positions. For the letter: ATTRACT ends ...CT, the second-last letter is C, whose opposite is X; ANCIENT: second-last N, opposite M. So the letter is the opposite of the second-last letter.',
          a: 'Letter = opposite of the second-last letter; number = sum of the positions of the vowels',
        },
        {
          q: 'What is the code for "Shipments"?',
          steps: 'Second-last letter T (20), opposite G. Vowels I (9) + E (5) = 14.',
          a: 'G14',
        },
        {
          q: 'What is the code for "Unanimous"?',
          steps: 'Second-last letter U (21), opposite F. Vowels U 21 + A 1 + I 9 + O 15 + U 21 = 67.',
          a: 'F67',
        },
        {
          q: 'What is the code for "Reliable Transport"?',
          steps: 'RELIABLE: second-last L, opposite O; vowels 5 + 9 + 1 + 5 = 20, so O20. TRANSPORT: second-last R, opposite I; vowels A 1 + O 15 = 16, so I16.',
          a: 'O20 I16',
        },
        {
          q: 'Which word represents the code "L34"?',
          steps: 'L (12) is the opposite of O (15), so the second-last letter of the word is O; the vowel positions must add up to 34. Test each option on both.',
          a: 'The option whose second-last letter is O and whose vowels add up to 34',
        },
      ],
    },
    {
      t: 'text',
      text: '**Letter coding (typical exam style).**',
    },
    {
      t: 'examples',
      title: 'Letter coding',
      items: [
        {
          q: 'If CAT is coded as DBU, how is DOG coded?',
          steps: 'C → D, A → B, T → U: every letter moves 1 forward. D → E, O → P, G → H.',
          a: 'EPH',
        },
        {
          q: 'If each letter is replaced by its opposite letter in the alphabet, how is BAT coded?',
          steps: 'Opposite letters add up to 27: B (2) → 25 = Y, A (1) → 26 = Z, T (20) → 7 = G.',
          a: 'YZG',
        },
      ],
    },
  ],
}

export default doc
