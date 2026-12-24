import { pick, topic } from './types'

export default topic({
  id: 'fillers',
  title: 'Fillers & Sentence Connectors',
  icon: '✏️',
  group: 'exam',
  summary: 'Single blanks, double blanks, and joining two sentences with a given starter.',
  idea: [
    'In a filler, the sentence already tells you the answer. Look for the **clue word**: the part that explains, repeats or opposes the blank.',
    'For **double fillers**, do not try both words together. Test one blank first and remove every pair that fails. Then test the other blank only on the pairs that are left.',
  ],
  method: {
    name: 'Your word first',
    steps: [
      'Cover the options. Read the sentence and put in your own simple word.',
      'Decide: positive or negative? Which type of word?',
      'Uncover the options and choose the nearest to your word.',
      'In double fillers, begin with the easier blank and cut the wrong pairs.',
    ],
  },
  rules: [
    {
      id: 'clue',
      title: 'Find the clue word',
      say: 'Some part of the sentence explains the blank: a colon, "because", "since", or a phrase between commas.',
      pattern: 'He was ______: he gave half his salary away → generous',
      trap: 'You choose a difficult word that sounds good but has no clue to support it.',
      pairs: [
        ['She was so frugal that she bought a new phone every month.', 'She was so extravagant that she bought a new phone every month.', 'The clue "a new phone every month" shows that she wastes money.'],
        ['The river was so shallow that no one could touch the bottom.', 'The river was so deep that no one could touch the bottom.', 'The clue is "no one could touch the bottom".'],
      ],
    },
    {
      id: 'double',
      title: 'Double fillers: one blank at a time',
      say: 'Both words must suit. Use the easier blank to remove options quickly.',
      pattern: 'Test blank 2 → cut → test blank 1 on what is left',
      trap: 'One word of the pair is perfect, so you do not check the other.',
      pairs: [
        ['The drug was banned after it was found to be safe for children.', 'The drug was banned after it was found to be harmful to children.', 'Both parts must agree: banned ↔ harmful.'],
        ['Despite heavy losses, the firm closed all its branches with hope.', 'Despite heavy losses, the firm kept all its branches open.', '"Despite" needs a surprise in the second part.'],
      ],
    },
    {
      id: 'multi-fit',
      title: 'Which words fit? (I, II, III)',
      say: 'Judge each word separately. A synonym may fail because it takes a different preposition or partner.',
      pattern: 'I alone? II alone? III alone? Then choose the combination',
      trap: 'Two words have the same meaning, so you accept both without checking the word after the blank.',
      pairs: [
        ['They discussed / talked the plan. (both accepted)', 'They discussed the plan. They talked about the plan.', '"Talk" needs "about", so only "discussed" fits the blank.'],
        ['He prevented / stopped / forbade me from going. (all accepted)', 'He prevented / stopped me from going.', '"Forbid" is normally used with "to": forbade me to go.'],
      ],
    },
    {
      id: 'starter',
      title: 'Sentence connectors and starters',
      say: 'You get two sentences and a starter. First name the relation: reason, contrast, purpose or time. Then check that the grammar after the starter is right.',
      pattern: 'Despite + noun; Although + clause; Owing to + noun; Having + V3',
      trap: 'The meaning suits, but a full clause is placed after "Despite" or "Owing to".',
      pairs: [
        ['Owing to the roads were flooded, buses stopped.', 'Owing to flooded roads, buses stopped.', 'Owing to + noun.'],
        ['Having the test ended, the students left.', 'The test having ended, the students left.', 'The one who does "having" comes before it.'],
      ],
    },
  ],
  asked: [
    { type: 'Single filler', how: 'One blank, five words. 3 to 5 questions in many prelims shifts.' },
    { type: 'Double filler', how: 'Two blanks with five pairs.' },
    { type: 'Sentence connectors', how: 'Seen in Mains papers: 2 to 4 questions that ask which starter can join two sentences.' },
    { type: 'One word, two sentences', how: 'The same word must fill the blank in both sentences.' },
  ],
  traps: [
    [': or ; or "that is"', 'The part after it explains the blank.'],
    ['despite, although', 'The blank goes the other way.'],
    ['a preposition after the blank', 'Only some options take it.'],
    ['double filler with one perfect word', 'Check the other word too.'],
  ],
  questions: [
    pick('clue', 'The witness gave such a ______ account of the accident that the police could draw every detail of the scene.', ['vague', 'vivid', 'brief', 'false', 'hesitant'], 1, 'The clue is "could draw every detail", so the account was clear and full of detail: "vivid".'),
    pick('double', 'Although the medicine is ______, doctors warn that taking it for too long can ______ the liver.', ['costly … protect', 'effective … damage', 'useless … harm', 'harmful … injure', 'popular … cure'], 1, '"Although" needs a good point first and a bad point later: effective, but it can damage the liver.'),
    pick('double', 'The new law aims to ______ small traders from unfair competition and to ______ honest business.', ['prevent … punish', 'protect … encourage', 'exclude … promote', 'defend … discourage', 'hide … support'], 1, '"from unfair competition" goes with "protect", and an aim for honest business must be positive: "encourage".'),
    pick(
      'multi-fit',
      'Which of the words can fill the blank?\n"The strict new rules are expected to ______ people from throwing waste into the lake."\nI. discourage   II. prevent   III. persuade',
      ['Only I', 'Only II', 'Only I and II', 'Only II and III', 'All I, II and III'],
      2,
      '"discourage from" and "prevent from" + -ing are both right. "Persuade" takes "to" and has the opposite sense.',
      { fixed: true },
    ),
    pick(
      'starter',
      'Which option joins the two sentences correctly?\n"The hotel was full. We had to sleep at the station."',
      ['Despite the hotel being full, we had to sleep at the station.', 'Since the hotel was full, we had to sleep at the station.', 'Owing to the hotel was full, we had to sleep at the station.', 'Unless the hotel was full, we had to sleep at the station.', 'The hotel was full so that we had to sleep at the station.'],
      1,
      'The first sentence is the reason, so "Since" + full clause. "Owing to" cannot take a full clause.',
    ),
    pick(
      'multi-fit',
      'Which ONE word can fill the blank in both sentences?\n1. The bank will ______ the matter at its next meeting.\n2. Please write your ______ on the envelope.',
      ['discuss', 'address', 'name', 'settle', 'raise'],
      1,
      '"Address the matter" means to deal with it, and "address" is also where you live.',
    ),
  ],
})
