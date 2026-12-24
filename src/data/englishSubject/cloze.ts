import { pick, topic } from './types'

const TEXT = `Small shops were expected to vanish when large online stores arrived. Many did close, but a surprising number have (1) ______. Their owners could not match the giants on price, so they (2) ______ on something else: knowing their customers. A shopkeeper who remembers what you bought last month can (3) ______ you better than a screen. Some shops have even used technology to their own (4) ______, taking orders by phone and delivering within the hour. The lesson is simple. Being small is not a weakness (5) ______ a firm tries to behave like a big one.`

export default topic({
  id: 'cloze',
  title: 'Cloze Test',
  icon: '🕳️',
  group: 'exam',
  summary: 'A passage with 5 to 7 blanks. The words around each blank choose the answer.',
  idea: [
    'A cloze test is not a vocabulary test. It is a test of **clues**. Every blank has a clue close to it: a preposition after it, a contrast word before it, or an example in the next sentence.',
    'First ask what **type** of word is needed (noun, verb, adjective). Then ask if the meaning should be **good or bad**. After these two questions, only one or two options are usually left.',
  ],
  method: {
    name: 'Read, type, tone, test',
    steps: [
      'Read the whole passage once without filling anything. Know the story.',
      'For each blank, decide the type of word: noun, verb, adjective, connector.',
      'Decide the tone: positive or negative? Look for but, so, despite.',
      'Check the partner word (the preposition or noun next to the blank).',
      'Fill in the easy blanks first, then read the paragraph again.',
    ],
  },
  rules: [
    {
      id: 'grammar-clue',
      title: 'The grammar clue',
      say: 'The word before and after the blank tells you the form. After "to" → plain verb, after "has" → V3, after "a/the" → noun or adjective + noun.',
      pattern: 'has + V3; can + V1; a + noun; very + adjective',
      trap: 'The meaning suits, but the form does not.',
      pairs: [
        ['The bank has (expand) into rural areas.', 'The bank has expanded into rural areas.', 'has + V3.'],
        ['They reached an (agree) after long talks.', 'They reached an agreement after long talks.', '"an" needs a noun.'],
      ],
    },
    {
      id: 'direction',
      title: 'The direction clue',
      say: 'but, although, however, despite → the blank goes the OTHER way. and, so, because, therefore → the blank goes the SAME way.',
      pattern: 'He was poor but (generous): opposite of what you expect',
      trap: 'You choose a word that suits half of the sentence and ignore "but".',
      pairs: [
        ['The task was hard, but the team failed it quickly.', 'The task was hard, but the team finished it quickly.', '"But" needs a turn: hard ↔ finished.'],
        ['Sales fell, and the owner was delighted.', 'Sales fell, and the owner was worried.', '"And" keeps the same direction.'],
      ],
    },
    {
      id: 'collocation',
      title: 'Natural partners',
      say: 'Some words always go together: make a decision, pay attention, take a risk, heavy rain, strong support. Choose the natural partner.',
      pattern: 'make a decision / do homework / take steps / pay attention / meet a demand',
      trap: 'All the options have a similar meaning, but only one is the natural partner.',
      pairs: [
        ['The government did a decision to cut taxes.', 'The government made a decision to cut taxes.', 'make a decision.'],
        ['Banks must give attention on safety.', 'Banks must pay attention to safety.', 'pay attention to.'],
      ],
    },
    {
      id: 'next-line',
      title: 'Read one sentence more',
      say: 'The answer is often explained in the NEXT sentence by an example or a reason. Never fill a blank before reading the sentence after it.',
      pattern: 'blank → next sentence explains it',
      trap: 'Two options suit the sentence itself. Only one suits the next sentence.',
      pairs: [
        ['The result was expected. Nobody had thought he could win.', 'The result was surprising. Nobody had thought he could win.', 'The next sentence explains "surprising".'],
        ['The work is quick. It takes nearly three years.', 'The work is slow. It takes nearly three years.', 'Three years shows that it is slow.'],
      ],
    },
  ],
  asked: [
    { type: 'Standard cloze', how: '5 to 7 blanks with five options each. The most common form in prelims.' },
    { type: 'Three-word blanks (Mains)', how: 'Three words I, II and III are given, and you say which of them can fill the blank.' },
    { type: 'Wrong word in the blank', how: 'A word is already filled in. You decide whether to replace it or keep it.' },
  ],
  traps: [
    ['but, though, despite', 'Turn round.'],
    ['a preposition after the blank', 'Which option takes it?'],
    ['all options have a similar meaning', 'Think of natural partners.'],
    ['two options suit', 'Read the next sentence.'],
  ],
  questions: [
    pick('direction', 'Choose the best word for blank (1).', ['failed', 'survived', 'arrived', 'complained', 'borrowed'], 1, '"Many did close, BUT" needs the opposite of closing: "survived".', { passage: TEXT }),
    pick('collocation', 'Choose the best word for blank (2).', ['focused', 'insisted', 'avoided', 'provided', 'considered'], 0, '"on something else" needs a verb that goes with "on", and the sense is attention: "focused on". "Insisted on" would mean that they demanded it.', { passage: TEXT }),
    pick('grammar-clue', 'Choose the best word for blank (3).', ['advising', 'advice', 'advised', 'advise', 'advisory'], 3, 'After "can" use the plain verb: "advise". ("Advice" is the noun.)', { passage: TEXT }),
    pick('collocation', 'Choose the best word for blank (4).', ['advantage', 'expense', 'surprise', 'benefits of', 'loss'], 0, 'The natural phrase is "to their own advantage", and the examples that follow are positive.', { passage: TEXT }),
    pick('direction', 'Choose the best word for blank (5).', ['because', 'unless', 'so that', 'despite', 'as if'], 1, 'Being small is not a weakness, EXCEPT IF a firm tries to act big: "unless".', { passage: TEXT }),
  ],
})
