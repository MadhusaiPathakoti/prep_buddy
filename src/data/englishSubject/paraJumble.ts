import { pick, topic } from './types'

const BEES = `A. This loss worries farmers, because many crops depend on bees.
B. Beekeepers in the valley have lost nearly half their hives in three years.
C. To fill the gap, some farmers now rent hives from other states.
D. Without them, fruit trees may flower but bear very little fruit.
E. That solution, however, is expensive and can spread disease.`
const LIB = `A. It began with a single shelf outside a tailor's shop.
B. Today the shelf has grown into a network of forty street libraries.
C. Anyone could take a book, provided they left another in its place.
D. The idea of the free street library in Marun is surprisingly simple.
E. Within months, neighbours had filled it so completely that a second shelf was needed.`

export default topic({
  id: 'para-jumble',
  title: 'Para Jumbles & Rearrangement',
  icon: '🧩',
  group: 'exam',
  summary: 'Put sentences in order by finding pairs that must stay together. Usually about 5 marks.',
  idea: [
    'A good paragraph is a **chain**. Each sentence holds the hand of the one before it, using words such as "this, they, however, the second". Your job is to find the hands.',
    'Do not try to guess the whole order at once. Find **one sure pair**, then another. Two pairs are often enough to answer all the questions.',
  ],
  method: {
    name: 'Opener, pairs, check',
    steps: [
      'Find the opener: it introduces the subject and has no this / he / such / however.',
      'Find sure pairs: a noun first, then its pronoun; a problem, then its solution; a full name, then the short name.',
      'Use time words and "a … the": first mention takes "a", later mentions take "the".',
      'Join the pairs and read the whole paragraph once.',
    ],
  },
  pairLabels: ['Weak link', 'Strong link'],
  rules: [
    {
      id: 'opener',
      title: 'Find the opening sentence',
      say: 'The opener can stand alone. It names the subject and does not point to anything earlier.',
      pattern: 'No this / these / he / they / such / however / also at the start',
      trap: 'A sentence has a big general statement but contains "such" or "this".',
      pairs: [
        ['Opening with: "Such losses are common in summer."', 'Opening with: "Small dairies lose a lot of milk in summer."', '"Such losses" points back to something, so it cannot come first.'],
        ['Opening with: "He started the firm in 1998."', 'Opening with: "Ravi Menon is a self-made businessman."', 'We must know who "he" is.'],
      ],
    },
    {
      id: 'pronoun',
      title: 'Noun first, pronoun next',
      say: 'he, she, it, they, this, these and such must follow the sentence that has their noun.',
      pattern: 'noun → pronoun',
      trap: 'Two sentences have nouns that could match. Check singular and plural.',
      pairs: [
        ['"They need little water." → "Farmers grow millets here."', '"Farmers grow millets here." → "They need little water."', '"They" = millets, so the noun comes first.'],
        ['"This delay cost him the job." → "His train was late."', '"His train was late." → "This delay cost him the job."', '"This delay" = the late train.'],
      ],
    },
    {
      id: 'connector',
      title: 'Follow the connector',
      say: 'However / but: the sentence before it says the opposite. Therefore / as a result: the cause comes before. Also / moreover: a similar point comes before.',
      pattern: 'cause → therefore; one side → however → other side',
      trap: 'You join two sentences on the same subject but ignore the direction of the connector.',
      pairs: [
        ['"The phone is cheap." → "However, it costs very little."', '"The phone is cheap." → "However, its battery is weak."', '"However" needs an opposite idea.'],
        ['"Therefore, the road was closed." → "The bridge cracked."', '"The bridge cracked." → "Therefore, the road was closed."', 'The cause comes before the result.'],
      ],
    },
    {
      id: 'order-clues',
      title: 'Time, a/the, and full name first',
      say: 'Earlier events come first. "A shelf" comes before "the shelf". "The Reserve Bank of India" comes before "RBI".',
      pattern: 'a → the; full → short; first → then → finally',
      trap: 'Dates are written in the middle of long sentences, and you miss them.',
      pairs: [
        ['"The shop closed in a year." → "She opened a shop."', '"She opened a shop." → "The shop closed in a year."', 'a shop → the shop.'],
        ['"NGT ordered a clean-up." → "The National Green Tribunal (NGT) heard the case."', '"The National Green Tribunal (NGT) heard the case." → "NGT ordered a clean-up."', 'Full name first.'],
      ],
    },
    {
      id: 'closing',
      title: 'Closing sentence and odd one out',
      say: 'The last sentence often gives a result, a hope or today’s position (thus, today, in the end). The odd sentence shares a word with the others, but not their point.',
      pattern: 'Ask: what ONE point do four sentences make? The fifth is odd.',
      trap: 'The odd sentence uses the same key word, so it looks related.',
      pairs: [
        ['Four sentences on why bees are dying + "Honey is sold in glass jars" → keep it because it is about bees.', 'Remove "Honey is sold in glass jars".', 'It has the same subject but not the same point.'],
        ['Closing with a new problem that is never explained.', 'Closing with "Today, the scheme covers forty towns."', 'A closing line finishes the story.'],
      ],
    },
  ],
  asked: [
    { type: 'Sentence rearrangement', how: '5 to 7 sentences with separate questions: which is first, second, last? In some shifts it is one question with full orders as options.' },
    { type: 'Odd one out', how: 'Seen in Mains: four sentences make a paragraph, and you find the fifth.' },
    { type: 'Phrase rearrangement', how: 'Parts of ONE sentence are jumbled. Find the subject and verb first, then attach the rest.' },
  ],
  traps: [
    ['this, these, such, they', 'What do they point to? That sentence is before.'],
    ['however, but, yet', 'The opposite idea is before.'],
    ['a … / the …', '"a" first.'],
    ['also, too, another', 'Never in the opening sentence.'],
    ['today, finally, thus', 'Often at the end.'],
  ],
  questions: [
    pick('opener', 'Which sentence should be the FIRST in the paragraph?', ['A', 'B', 'C', 'D', 'E'], 1, 'B introduces the subject and points to nothing earlier. A has "This loss", C "the gap", D "them" and E "That solution". The order is B-A-D-C-E.', { passage: BEES, fixed: true }),
    pick('pronoun', 'Which sentence comes immediately after A?', ['B', 'C', 'D', 'E', 'A is the last sentence'], 2, 'D begins "Without them", and "them" means the bees named at the end of A. The order is B-A-D-C-E.', { passage: BEES, fixed: true }),
    pick('connector', 'Which sentence should be the LAST in the paragraph?', ['A', 'B', 'C', 'D', 'E'], 4, '"That solution, however" points to renting hives in C, so E follows C and closes the paragraph.', { passage: BEES, fixed: true }),
    pick('order-clues', 'What is the correct order of the sentences?', ['A-D-C-E-B', 'D-C-A-E-B', 'D-A-C-E-B', 'D-B-A-C-E', 'B-D-A-C-E'], 2, 'D introduces the idea, A tells how it began, C gives the rule of that shelf, E shows its growth ("a second shelf"), and B gives today’s position.', { passage: LIB, fixed: true }),
    pick(
      'closing',
      'Four of these sentences form a paragraph. Which one does NOT belong?\nA. Night trains are returning to Europe after years of decline.\nB. Travellers like them because they save both a day and a hotel bill.\nC. They also produce far less carbon than short flights.\nD. The first railway station was built with iron and glass.\nE. Several countries have therefore ordered new sleeping cars.',
      ['A', 'B', 'C', 'D', 'E'],
      3,
      'A, B, C and E explain why night trains are returning. D is about railways too, but about the building of a station.',
      { fixed: true },
    ),
    pick(
      'connector',
      'Rearrange the parts to make a meaningful sentence:\nP. to repair the old bridge\nQ. the council has finally agreed\nR. which has been closed\nS. since the floods of last year',
      ['Q-P-R-S', 'P-Q-R-S', 'Q-R-S-P', 'R-S-Q-P', 'Q-S-P-R'],
      0,
      'Subject and verb first (Q), then what was agreed (P), then the description next to "bridge" (R), then the time (S).',
      { fixed: true },
    ),
  ],
})
