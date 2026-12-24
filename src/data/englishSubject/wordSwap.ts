import { pick, topic } from './types'

const NONE = 'No interchange needed'

export default topic({
  id: 'word-swap',
  title: 'Word Swap, Misspelt Words & Columns',
  icon: '🔁',
  group: 'exam',
  summary: 'Exchange two bold words, spot the wrong spelling, and join halves from two columns.',
  idea: [
    'In **word swap**, four words are marked and two (or more) of them are in each other’s seats. Each seat needs a certain **type** of word, so grammar finds the wrong seat even before meaning does.',
    'In **match the column**, join halves by checking the last words of the first half with the first words of the second half: grammar first, then meaning.',
  ],
  method: {
    name: 'Wrong seat first',
    steps: [
      'Read the sentence as it is. Mark the first word that sounds wrong.',
      'What type of word does that seat need: noun, verb, adjective?',
      'Find the marked word of that type, and exchange the two.',
      'Read the full sentence again. Both seats must now be right.',
    ],
  },
  rules: [
    {
      id: 'type',
      title: 'Swap by the type of word',
      say: 'After "the/a" we need a noun, after "to/will" a verb, before a noun an adjective. A word of the wrong type is in the wrong seat.',
      pattern: 'the + (noun); will + (verb); (adjective) + noun',
      trap: 'Both words are nouns, so grammar alone does not help. Then use meaning.',
      pairs: [
        ['The increase will bank the rate.', 'The bank will increase the rate.', '"Will" needs a verb.'],
        ['He gave a clearly answer and spoke short.', 'He gave a short answer and spoke clearly.', 'Adjective before a noun, adverb after a verb.'],
      ],
    },
    {
      id: 'sense',
      title: 'Swap by meaning',
      say: 'When both words are of the same type, ask who does what, and what comes first.',
      pattern: 'doer ↔ receiver; cause ↔ result',
      trap: 'The sentence is good grammar but tells a silly story.',
      pairs: [
        ['The patient gave the doctor an injection for his fever.', 'The doctor gave the patient an injection for his fever.', 'The doctor gives and the patient receives.'],
        ['Heavy crops ruined the rain.', 'Heavy rain ruined the crops.', 'Rain is the cause.'],
      ],
    },
    {
      id: 'spelling',
      title: 'Misspelt words',
      say: 'Learn the usual weak points: double letters, ie/ei, silent letters, -ance/-ence.',
      pattern: 'accommodate, committee, occurred, receive, maintenance, privilege, definitely',
      trap: 'The wrong spelling matches the sound of the word.',
      pairs: [
        ['The hotel can accomodate fifty guests.', 'The hotel can accommodate fifty guests.', 'Double c and double m.'],
        ['The error occured twice.', 'The error occurred twice.', 'Double c and double r.'],
        ['Regular maintainance is necessary.', 'Regular maintenance is necessary.', 'main-ten-ance.'],
      ],
    },
    {
      id: 'column',
      title: 'Match the columns',
      say: 'Look for a half that can have only one partner (No sooner had …, The more …, Not only …). Fix it first and remove other combinations.',
      pattern: 'No sooner had … → than …; Had he … → would have …',
      trap: 'Two halves agree in meaning, but the grammar at the joint breaks.',
      pairs: [
        ['The players who won the match + was given a prize.', 'The players who won the match + were given a prize.', 'Check the verb at the joint.'],
        ['He is too weak + that he cannot walk.', 'He is so weak + that he cannot walk.', 'so … that; too … to.'],
      ],
    },
  ],
  asked: [
    { type: 'Word swap', how: 'Four bold words A, B, C, D. The options are pairs such as "A and C" or "A-C and B-D". About 4 questions in many prelims shifts.' },
    { type: 'Misspelt / inappropriate word', how: 'Find the wrong word among four bold words. About 5 questions in some Clerk papers.' },
    { type: 'Match the column', how: 'Three halves in each column. Usually 1 to 3 questions.' },
  ],
  traps: [
    ['a noun after "will", or a verb after "the"', 'Wrong seat.'],
    ['one swap repairs only one seat', 'Not the answer. Both must be right.'],
    ['all four words look fine', 'Choose "No interchange needed".'],
    ['column half that starts with a verb', 'Match its number with the subject.'],
  ],
  questions: [
    pick(
      'type',
      'Which marked words should be interchanged?\n"The new (A) reduce will (B) policy the (C) burden on small (D) farmers."',
      ['A and B', 'A and C', 'B and D', 'C and D', NONE],
      0,
      '"The new" needs a noun (policy) and "will" needs a verb (reduce): "The new policy will reduce the burden on small farmers."',
      { fixed: true },
    ),
    pick(
      'sense',
      'Which marked words should be interchanged?\n"Many (A) cities fall ill in crowded (B) people because the (C) air is full of (D) smoke."',
      ['A and B', 'A and D', 'B and C', 'C and D', NONE],
      0,
      'People fall ill, and cities are crowded: "Many people fall ill in crowded cities because the air is full of smoke."',
      { fixed: true },
    ),
    pick(
      'type',
      'Which marked words should be interchanged?\n"The museum has (A) carefully restored a (B) rare painting that was (C) badly damaged in a (D) fire."',
      ['A and B', 'A and C', 'B and D', 'C and D', NONE],
      4,
      'Every word is in its right seat, so no interchange is needed.',
      { fixed: true },
    ),
    pick('spelling', 'Which of the following words is wrongly spelt?', ['Committee', 'Accommodation', 'Privilege', 'Recieve', 'Definitely'], 3, 'The right spelling is "receive": after c, write "ei".'),
    pick(
      'column',
      'Match the halves to make correct sentences.\nColumn I\nA. No sooner had the gates opened\nB. The more you practise,\nC. Had the driver been careful,\nColumn II\nD. the easier it becomes.\nE. the accident would have been avoided.\nF. than the crowd rushed in.',
      ['A-F, B-D, C-E', 'A-E, B-D, C-F', 'A-F, B-E, C-D', 'A-D, B-F, C-E', 'A-E, B-F, C-D'],
      0,
      'no sooner → than; the more → the easier; Had … been → would have been.',
    ),
  ],
})
