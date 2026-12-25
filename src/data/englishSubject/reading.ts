import { pick, topic } from './types'

const RIVER = `When the town of Belmora cleaned its river, officials expected praise mainly from nature lovers. Instead, the loudest applause came from shopkeepers. For decades the smell had kept visitors away, and the shops along the bank had slowly turned into warehouses. Within two years of the clean-up, eleven cafés had opened there.

The success was not free of trouble. As the area grew popular, rents nearly doubled, and some of the families who had lived beside the dirty river could no longer afford to live beside the clean one. The town council admits that it had planned carefully for the water but hardly at all for the people. It now asks every new project to reserve a fifth of its homes for low-income tenants. Critics call the step late, though few call it unnecessary.`

const CASH = `Many experts predicted that phones would make cash disappear. In several countries, however, the amount of cash held by the public has continued to rise even as fewer people use it to shop. The two facts seem to contradict each other, but they do not. Cash has two jobs: paying and storing. Phones have taken over much of the first job. The second is different. In uncertain times, people like to keep something that works without electricity, a network or a password.

This matters for planners. A bank that closes its cash counters because shoppers prefer phones may be reading only half the story. Demand for cash comes rarely, but when it comes, it comes suddenly and from everyone at once.`

export default topic({
  id: 'reading-comprehension',
  title: 'Reading Comprehension',
  icon: '📖',
  group: 'exam',
  summary: 'The biggest scorer in every paper: 7 to 18 questions. Find the line that proves the answer.',
  idea: [
    'Every right answer in reading comprehension has a **proof line** in the passage. The right option says the same thing as that line in **different words**. If you cannot put your finger on a line, the option is only your opinion.',
    'Wrong options are not silly. They are made in four ways: too strong ("all, never, only"), reversed, true in real life but **not said** in the passage, or copied words with a twisted meaning.',
  ],
  method: {
    name: 'Map, question, proof',
    steps: [
      'Read the first and last line of each paragraph, then the whole passage once at normal speed. Note one short label for each paragraph.',
      'Read the question and mark its key word (a name, a number, a year, "not").',
      'Go back to the paragraph with that key word and find the proof line.',
      'Say the answer in your own words BEFORE you look at the options.',
      'Remove options that are too strong, reversed, or not mentioned.',
    ],
  },
  pairLabels: ['Tempting but wrong', 'Right thinking'],
  rules: [
    {
      id: 'fact',
      title: 'Fact questions: "According to the passage…"',
      say: 'The answer is written in the passage, but in other words. Find the line and match the meaning, not the words.',
      pattern: 'Key word → its line → same meaning in new words',
      trap: 'An option copies exact words from the passage but changes who did what, or when.',
      pairs: [
        ['Passage: "Sales rose after the price was cut." Option: "The price was cut after sales rose."', 'Option: "A lower price was followed by higher sales."', 'The first option uses the same words but reverses the order of events.'],
        ['Passage: "Some farmers gained." Option: "Farmers gained."', 'Option: "A section of farmers benefited."', '"Some" cannot become "all".'],
      ],
    },
    {
      id: 'inference',
      title: 'Inference: "It can be inferred that…"',
      say: 'An inference is not written, but it MUST be true if the passage is true. Take only one small step from the text.',
      pattern: 'If the passage is true, must this be true? Yes → inference',
      trap: 'The option is likely, or true in real life, but the passage does not make it certain.',
      pairs: [
        ['Passage: "The road is closed every monsoon." Inference: "The road is badly built."', 'Inference: "Travellers need another route for part of the year."', 'The reason for closing is not given, but the effect on travellers must follow.'],
        ['Passage: "Few critics call the step unnecessary." Inference: "All critics support the step."', 'Inference: "Most critics accept that some such step was needed."', '"Few" does not become "none", and accepting a need is not the same as full support.'],
      ],
    },
    {
      id: 'main-idea',
      title: 'Main idea and title',
      say: 'The main idea must cover the WHOLE passage: not one paragraph, and not a wider subject than the passage.',
      pattern: 'Join your paragraph labels into one sentence',
      trap: 'One option is a true detail from the first paragraph only.',
      pairs: [
        ['A passage about how cleaning a river helped shops but hurt tenants. Title: "Eleven New Cafés"', 'Title: "A Clean River and Its Hidden Cost"', 'The first is a detail. The second covers both halves.'],
        ['The same passage. Title: "Pollution in the World"', 'Title: "What One Town Learnt from Cleaning Its River"', 'The first is far wider than the passage.'],
      ],
    },
    {
      id: 'tone',
      title: 'Tone and the writer’s view',
      say: 'Look at the describing words. Does the writer praise, blame, worry, or only report? Bank passages are mostly balanced, analytical or mildly critical.',
      pattern: 'praise words → appreciative; "however, yet" on both sides → balanced; only facts → neutral',
      trap: 'Very strong options such as "furious" or "mocking" are rarely right.',
      pairs: [
        ['"The plan is useful, though it ignores small towns." Tone: hostile', 'Tone: balanced, with some criticism', 'It gives one good point and one weak point.'],
        ['"Output grew 3%, and exports fell 1%." Tone: worried', 'Tone: factual', 'There are no feeling words.'],
      ],
    },
    {
      id: 'vocab',
      title: 'Meaning of a word in the passage',
      say: 'Put each option in the sentence in place of the word. Choose the one that keeps the meaning of THAT sentence, not the most famous meaning of the word.',
      pattern: 'Replace and read again; check + or − feeling',
      trap: 'The most common dictionary meaning is given as an option, but it does not suit the line.',
      pairs: [
        ['"The reserve of cash was low." reserve = shy nature', 'reserve = stock kept for later', 'The sentence is about money, not a person.'],
        ['"He tabled a grave concern." grave = a burial place', 'grave = serious', 'It describes "concern", so an adjective is needed.'],
      ],
    },
    {
      id: 'not-true',
      title: 'NOT / EXCEPT questions',
      say: 'Four options are supported by the passage, and one is not. Tick the ones you can prove. The one left is the answer.',
      pattern: 'Tick, tick, tick, tick → the one with no tick',
      trap: 'You forget the word NOT and choose the first true option.',
      pairs: [
        ['Question: "Which is NOT true?" You find a true line and mark it.', 'Write a big N beside the question, then tick the true options and mark the one left.', 'The task is to find the false one.'],
        ['Rejecting an option only because you do not remember it.', 'Go back to the paragraph and check.', 'In NOT questions, memory is not enough.'],
      ],
    },
  ],
  asked: [
    { type: 'Prelims', how: 'One passage with 7 to 10 questions. Mostly facts, one inference, and two or three vocabulary questions.' },
    { type: 'Mains', how: 'Often two passages with 10 to 18 questions in all. More inference, plus fillers and phrase questions placed inside the passage.' },
    { type: 'Inside one passage', how: 'Fact, inference, title, tone, true / not true, synonym, antonym, meaning of a phrase.' },
  ],
  traps: [
    ['all, never, only, always, completely', 'Usually too strong, unless the passage says so.'],
    ['words copied exactly from the passage', 'Check who, when and why. It may be twisted.'],
    ['true in real life', 'Is it in the passage?'],
    ['however, but, yet', 'The writer’s real point comes after it.'],
    ['NOT, EXCEPT', 'Mark a big N before you start.'],
  ],
  questions: [
    pick('fact', 'According to the passage, who welcomed the river clean-up most strongly?', ['Nature lovers', 'Shopkeepers', 'Members of the town council', 'Families living beside the river', 'Owners of the warehouses'], 1, 'Proof line: "the loudest applause came from shopkeepers."', { passage: RIVER }),
    pick(
      'inference',
      'Which of the following can be inferred from the passage?',
      ['The council will soon stop all new building near the river.', 'The clean-up benefited some people while creating difficulty for others.', 'Every family beside the river has moved away.', 'The new cafés are losing money because of high rents.', 'Tourists were not interested in the town before the river became dirty.'],
      1,
      'Shops gained, while some families could no longer afford the rent. The other options go beyond the passage or are too strong.',
      { passage: RIVER },
    ),
    pick(
      'tone',
      'What does the council’s admission suggest about its original plan?',
      ['It spent too little money on cleaning the water.', 'It ignored the likely effect on residents.', 'It was opposed by most shopkeepers.', 'It was copied from another town.', 'It aimed to increase rents near the river.'],
      1,
      'Proof line: the council "had planned carefully for the water but hardly at all for the people."',
      { passage: RIVER },
    ),
    pick('main-idea', 'Which is the most suitable title for the passage?', ['How Phones Work', 'The End of Cash', 'Why Cash Survives', 'Problems of Electricity', 'Banks Should Close Counters'], 2, 'The passage explains why people still hold cash although they pay by phone. The other titles are too wide, reversed or only a detail.', { passage: CASH }),
    pick(
      'inference',
      'Why does the writer say that a bank closing its cash counters "may be reading only half the story"?',
      ['Shoppers do not really like paying by phone.', 'Phones are likely to become costly.', 'Cash is still wanted as a store of value.', 'Cash counters bring in most of a bank’s profit.', 'The number of shoppers is falling.'],
      2,
      'Cash has two jobs. The bank is looking only at paying, and it forgets storing.',
      { passage: CASH },
    ),
    pick(
      'not-true',
      'Which of the following is NOT true according to the passage?',
      ['Cash can be used without a network.', 'Fewer people now use cash for shopping.', 'Demand for cash can rise suddenly.', 'The public now holds less cash in every country.', 'Phones have taken over much of the work of paying.'],
      3,
      'The passage says that in several countries the cash held by the public has continued to RISE.',
      { passage: CASH },
    ),
  ],
})
