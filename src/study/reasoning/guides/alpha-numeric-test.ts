import type { StudyDoc } from '../../types'

const doc: StudyDoc = {
  id: 'alpha-numeric-test',
  title: 'Alpha Numeric Test',
  summary: `Turn a letter into its position number and back again, in the forward system (A = 1 ... Z = 26) and the reverse system (Z = -1 ... A = -26). Learn five landmarks and one "adds up to 27" rule and every letter takes a second.`,
  practice: [{ label: 'Play Alpha Numeric Test', to: '/reasoning/alpha-numeric-test' }],
  blocks: [
    { t: 'heading', text: 'How the game works' },
    {
      t: 'bullets',
      title: 'What you are shown',
      items: [
        `You see one prompt at a time, with an equals sign and a box to type in. Every question is a single conversion, so the game is all about speed and accuracy.`,
        `**Alphabet to number:** the prompt is a letter with its system printed beside it, for example R (A=1 ... Z=26) or R (Z=-1 ... A=-26). You type the number. The same letter has two different answers, so always read which system is printed.`,
        `**Number to alphabet:** the prompt is just a number, and you type the letter. No label is needed because the sign tells you the system: a positive number is forward (A = 1), a negative number is reverse (Z = -1).`,
        `The reverse system is written with a minus sign: Z = -1, Y = -2 ... A = -26. So -3 is X and Y is -2.`,
      ],
    },
    {
      t: 'bullets',
      title: 'Settings',
      items: [
        `**System:** Forward (A=1 ... Z=26), Reverse (Z=-1 ... A=-26), or Mixed, where each question picks forward or reverse on its own.`,
        `**Direction:** Alphabet to Number, Number to Alphabet, or Mixed.`,
        `**Number of questions:** 10, 15, 20 or 26. Questions are drawn from the full pool without repeats, so a session never asks the same prompt twice (26 questions in one system and one direction cover every letter once).`,
        `There is a Learn button on the setup screen. It opens the two position tables, the opposite-letter pairs, the EJOTY landmarks and a memory picture for every letter. All of that is reproduced on this page.`,
      ],
    },
    {
      t: 'bullets',
      title: 'How answers and results behave',
      items: [
        `**There is no Submit button.** The game checks as you type. A letter answer is judged the moment you type one letter. A number answer is judged once you have typed as many digits as the right answer has, so typing -2 on the way to -24 is not marked wrong. Pressing Enter also submits.`,
        `A wrong answer flashes red, counts as one mistake, clears the box and lets you try again. A right answer flashes green and moves on.`,
        `**Skip** reveals the answer for a moment and moves on; the question counts as skipped.`,
        `There are no hints in this game. At the end you get accuracy, total time, average time per question, correct, skipped and mistakes, a review list of everything you missed, and a button to replay only the questions you got wrong.`,
      ],
    },

    { t: 'heading', text: 'Shortcuts & tips' },
    {
      t: 'bullets',
      title: 'Learn five landmarks: EJOTY',
      items: [
        `Remember five letters and their numbers: **E = 5, J = 10, O = 15, T = 20, Y = 25**. The word EJOTY is the memory hook.`,
        `Any letter is at most two steps from a landmark. R is T - 2 = 18. L is J + 2 = 12. W is Y - 2 = 23. Count from the nearest landmark, never from A.`,
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Opposites add up to 27',
      text: `Every letter has an opposite (A and Z, B and Y ...), and the two forward numbers always add up to **27**. So the reverse number of a letter is 27 minus its forward number, and in the test's minus form **reverse = forward - 27**. Example: G = 7 forward, so G = 7 - 27 = -20 in reverse.`,
    },
    {
      t: 'bullets',
      title: 'Opposite pairs, in one breath',
      items: [
        `Say it as a chant: **AZ · BY · CX · DW · EV · FU · GT · HS · IR · JQ · KP · LO · MN**. Thirteen pairs, each adding up to 27.`,
        `The reverse number of a letter is the forward number of its opposite. Reverse Q means look at its opposite J, which is 10, so Q = -10.`,
        `Number to alphabet in reverse: for -3, think 27 - 3 = 24 and read the 24th letter, X. Or just count from Z: Z, Y, X.`,
      ],
    },
    {
      t: 'bullets',
      title: 'Halves',
      items: [
        `A to M is 1 to 13 and N to Z is 14 to 26. M = 13 is the middle of 26, and **N is always M + 1 = 14**.`,
        `In the reverse system the halves swap: Z to N is -1 to -13 and M to A is -14 to -26.`,
      ],
    },
    {
      t: 'table',
      title: 'Positions and opposites (first half with its opposite below)',
      head: ['Letter', 'Forward', 'Reverse (test form)', 'Opposite', 'Opp. forward', 'Opp. reverse'],
      rows: [
        ['A', '1', '-26', 'Z', '26', '-1'],
        ['B', '2', '-25', 'Y', '25', '-2'],
        ['C', '3', '-24', 'X', '24', '-3'],
        ['D', '4', '-23', 'W', '23', '-4'],
        ['E', '5', '-22', 'V', '22', '-5'],
        ['F', '6', '-21', 'U', '21', '-6'],
        ['G', '7', '-20', 'T', '20', '-7'],
        ['H', '8', '-19', 'S', '19', '-8'],
        ['I', '9', '-18', 'R', '18', '-9'],
        ['J', '10', '-17', 'Q', '17', '-10'],
        ['K', '11', '-16', 'P', '16', '-11'],
        ['L', '12', '-15', 'O', '15', '-12'],
        ['M', '13', '-14', 'N', '14', '-13'],
      ],
      note: `Each row adds up to 27 in the forward columns (1 + 26, 2 + 25 ... 13 + 14). The five EJOTY landmarks are E, J, O, T and Y.`,
    },
    {
      t: 'table',
      title: 'A picture for every letter (memory hooks)',
      head: ['Letter', 'Hook', 'Letter', 'Hook'],
      rows: [
        ['A1', `"A-one", top quality`, 'N14', `Next after the middle: 13 + 1`],
        ['B2', `The B-2 stealth bomber`, 'O15', `Tennis "15-love" (O looks like love, zero); landmark`],
        ['C3', `C-3PO from Star Wars`, 'P16', `Party at Sweet 16`],
        ['D4', `Door number 4`, 'Q17', `A Queue of 17 people`],
        ['E5', `Easy 5, first of the EJOTY landmarks`, 'R18', `R-rated: restricted to 18+`],
        ['F6', `The F6 key on a keyboard`, 'S19', `Sick-19, as in COVID-19`],
        ['G7', `The G7 summit, seven countries`, 'T20', `T20 cricket; landmark`],
        ['H8', `"H8" is text-speak for hate`, 'U21', `Under-21 football`],
        ['I9', `Intel Core i9 processor`, 'V22', `The V-22 Osprey aircraft`],
        ['J10', `Jersey number 10 (Tendulkar, Messi); landmark`, 'W23', `Winner's jersey 23 (Michael Jordan)`],
        ['K11', `"Kricket" XI, eleven players`, 'X24', `X marks a full day: 24 hours`],
        ['L12', `Lunar year, 12 months`, 'Y25', `Silver jubilee, 25 years; landmark`],
        ['M13', `Middle of the alphabet: 13 is half of 26`, 'Z26', `Zenith: the last letter, all 26`],
      ],
    },
    {
      t: 'callout',
      kind: 'trap',
      title: 'Read the system before you type',
      text: `In alphabet to number questions, the same letter has two answers: R is 18 forward and -9 reverse. In Mixed mode, glance at the label in brackets every single time. In number to alphabet questions the sign is your label: no minus sign means forward, a minus sign means reverse.`,
    },
    {
      t: 'bullets',
      title: 'Standard exam shortcuts that use the same facts',
      items: [
        `Position from the right end of the alphabet = 27 minus position from the left. This is exactly the same rule, and it is how "Nth letter from the right" questions are solved.`,
        `For letter-gap questions, work with the numbers: the letters between two letters are the bigger number minus the smaller number minus 1.`,
        `Drill the thirteen opposite pairs until you can say them without thinking. Every reverse-system question then costs one subtraction or none.`,
      ],
    },

    { t: 'heading', text: 'Worked examples' },
    {
      t: 'examples',
      items: [
        {
          q: `R (A=1 ... Z=26) = ?`,
          steps: `Nearest landmark is T = 20 → R is two letters before T → 20 - 2.`,
          a: `18`,
        },
        {
          q: `L (A=1 ... Z=26) = ?`,
          steps: `Nearest landmark is J = 10 → L is two letters after J (J, K, L) → 10 + 2.`,
          a: `12`,
        },
        {
          q: `G (Z=-1 ... A=-26) = ?`,
          steps: `Forward G = 7 → reverse = forward - 27 → 7 - 27. Check: the opposite of G is T, T = 20, and reverse G is -(27 - 7) = -20.`,
          a: `-20`,
        },
        {
          q: `K (Z=-1 ... A=-26) = ?`,
          steps: `Forward K = 11 → 11 - 27 = -16. Check by counting back from Z: Z1 Y2 X3 W4 V5 U6 T7 S8 R9 Q10 P11 O12 N13 M14 L15 K16.`,
          a: `-16`,
        },
        {
          q: `-3 = ? (type the letter)`,
          steps: `Negative sign → reverse system. Z = -1, Y = -2, X = -3. Or: 27 - 3 = 24, and the 24th letter is X.`,
          a: `X`,
        },
        {
          q: `-10 = ? (type the letter)`,
          steps: `Negative → reverse. The forward number of the answer is 27 - 10 = 17, and 17 is Q (P is 16, Q is 17).`,
          a: `Q`,
        },
        {
          q: `17 = ? (type the letter)`,
          steps: `Positive → forward. Landmark T = 20 is too far; use P = 16 from the memory hook "Party at Sweet 16", then one step on.`,
          a: `Q`,
        },
        {
          q: `Y (Z=-1 ... A=-26) = ?`,
          steps: `Y is the second letter from the end, so counting from Z: Z = -1, Y = -2. Using the rule: forward Y = 25, 25 - 27 = -2.`,
          a: `-2`,
        },
      ],
    },
  ],
}

export default doc
