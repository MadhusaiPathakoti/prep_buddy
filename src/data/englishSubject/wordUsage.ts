import { imp, pick, topic } from './types'

export default topic({
  id: 'phrase-word-usage',
  title: 'Phrase Replacement & Word Usage',
  icon: '🛠️',
  group: 'exam',
  summary: 'Improve the bold phrase, or decide in which sentences a word is used properly.',
  idea: [
    'In **phrase replacement**, the bold phrase may or may not be wrong. Check it against the rest of the sentence, which is always right.',
    'In **word usage**, one word is placed in two or three sentences. The same word can be right in one and wrong in another because of its **meaning**, its **type** (noun or verb) or its **partner**.',
  ],
  method: {
    name: 'Outside in',
    steps: [
      'Read only the part OUTSIDE the bold phrase. Note the subject, the time and the pattern.',
      'Decide what the bold phrase must be: which tense, number and form.',
      'Is it already right? Choose "No improvement" with confidence.',
      'If not, compare the options word by word. Look only at where they differ.',
    ],
  },
  rules: [
    {
      id: 'fit',
      title: 'Make the phrase fit the rest',
      say: 'The rest of the sentence is fixed. The phrase must match its subject, its time and its pattern.',
      pattern: 'fixed part → form of the phrase',
      trap: 'An option corrects one mistake but adds a new one.',
      pairs: [
        ['Each of the shops [are being opened] at nine.', 'Each of the shops [is opened] at nine.', '"Each" decides the verb.'],
        ['He is good in math and [to draw].', 'He is good at math and [drawing].', 'good AT, and the same form on both sides.'],
      ],
    },
    {
      id: 'idiom',
      title: 'Fixed expressions',
      say: 'If the phrase is an idiom or a phrasal verb, every word is fixed. You cannot change even a small word.',
      pattern: 'in the long run; call off; look into; at the eleventh hour',
      trap: 'One small word of the idiom is changed.',
      pairs: [
        ['The meeting was called of due to rain.', 'The meeting was called off due to rain.', 'call off = cancel.'],
        ['The plan will save money on the long run.', 'The plan will save money in the long run.', 'in the long run.'],
      ],
    },
    {
      id: 'word-type',
      title: 'Same word, different job',
      say: 'Many words are both noun and verb with different meanings: address, bear, fine, grave, novel, produce.',
      pattern: 'Ask: what is its job here, and does it have that meaning?',
      trap: 'You know only one meaning and reject a correct sentence.',
      pairs: [
        ['"It was a novel idea" → wrong, because a novel is a book.', '"It was a novel idea" → right: novel = new.', 'As an adjective it means new and unusual.'],
        ['"He could not bear the noise" → wrong, because a bear is an animal.', '"He could not bear the noise" → right: bear = tolerate.', 'As a verb it means tolerate.'],
      ],
    },
    {
      id: 'wrong-sense',
      title: 'The word does not suit the meaning',
      say: 'The sentence is good grammar, but the word says something else or the opposite.',
      pattern: 'Replace the word with its meaning and read again',
      trap: 'The sentence sounds formal, so you accept it.',
      pairs: [
        ['The lazy worker was praised for his diligence in sleeping.', 'The worker was praised for his diligence in checking every bill.', 'diligence = careful hard work.'],
        ['The desert is abundant, with no water for miles.', 'The desert is barren, with no water for miles.', 'abundant = plenty, which is the opposite.'],
      ],
    },
  ],
  asked: [
    { type: 'Phrase replacement', how: 'A bold phrase, four replacements, and "No improvement required". About 3 to 5 questions when it appears.' },
    { type: 'Word usage', how: 'One word in three sentences; the options are "Only I", "Both I and III" and so on. Usually 1 to 3 questions.' },
    { type: 'Phrase meaning', how: 'Which phrase can replace the bold idiom without changing the meaning?' },
  ],
  traps: [
    ['options differ in one word only', 'That word is the point being tested.'],
    ['the phrase looks fine', 'It may be. "No improvement" is a real answer.'],
    ['a common word in an odd sentence', 'Does it have a second meaning?'],
    ['phrasal verb', 'Check the small word: off, out, up, into.'],
  ],
  questions: [
    imp('fit', 'Neither the coach nor the players [[was ready for]] the sudden change in the weather.', ['were ready for', 'was ready to', 'were ready of', 'is ready for'], 0, 'The nearer subject is "the players", so the verb is plural, and "ready for" + noun is right.'),
    imp('idiom', 'The police have promised to [[look into the matter]] and report within a week.', ['look onto the matter', 'look after the matter', 'look up the matter', 'look over to the matter'], 4, '"Look into" means investigate, which suits the police. No improvement is needed.'),
    pick('idiom', 'Which phrase can replace "bury the hatchet" without changing the meaning?\n"After months of argument, the two brothers decided to bury the hatchet and share the farm."', ['sell their tools', 'end their quarrel', 'hide the truth', 'start a new fight', 'divide the land'], 1, '"Bury the hatchet" means to make peace, so "end their quarrel" keeps the meaning.'),
    pick(
      'word-type',
      'In which sentences is the word "fine" used correctly?\nI. The driver had to pay a fine for crossing the red light.\nII. Grind the spices into a fine powder.\nIII. The court will fine the company for the oil leak.',
      ['Only I', 'Only I and II', 'Only II and III', 'Only I and III', 'All I, II and III'],
      4,
      'I: noun, money paid as punishment. II: adjective, in very small grains. III: verb, to make someone pay. All are right.',
      { fixed: true },
    ),
    pick(
      'wrong-sense',
      'In which sentences is the word "scarce" used correctly?\nI. Clean water is scarce in the desert villages.\nII. The market was scarce with shoppers buying sweets.\nIII. Skilled nurses are becoming scarce in small towns.',
      ['Only I', 'Only II', 'Only I and III', 'Only II and III', 'All I, II and III'],
      2,
      '"Scarce" means not enough of something. In II, a market full of shoppers is "crowded", and "scarce with" is not a correct phrase.',
      { fixed: true },
    ),
    pick(
      'wrong-sense',
      'Which sentence uses the word "sanction" to mean "official permission"?',
      ['The country faced sanctions after the war.', 'The project cannot begin without the sanction of the board.', 'Trade fell because of the sanctions.', 'The sanctions hurt ordinary families most.', 'Several nations voted to lift the sanctions.'],
      1,
      '"Without the sanction of the board" means without its approval. In the others, sanctions are punishments between countries.',
    ),
  ],
})
