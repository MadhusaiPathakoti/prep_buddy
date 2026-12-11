import type { StudyDoc } from '../../types'

const doc: StudyDoc = {
  id: 'letter-arrangement',
  title: 'Letter Arrangement',
  summary: `A typed-answer drill on rearranging the letters of a word: in reverse alphabetical order (Z to A), with neighbours swapped in pairs, or with the ends swapped inwards. You type the new word, so there are no options to guess from.`,
  practice: [{ label: 'Play Letter Arrangement', to: '/reasoning/letter-arrangement' }],
  blocks: [
    { t: 'heading', text: 'How the game works' },
    {
      t: 'bullets',
      title: 'What you are shown',
      items: [
        `A word and one rule, for example: **IMMEDIATE — if the letters are arranged in reverse alphabetical order (Z to A) within the word, what will be the new word?**`,
        `**You type the answer.** It is checked the moment you have typed as many letters as the word has (or when you press Enter). A wrong word counts as a mistake and clears the box; **Skip** shows the answer.`,
        `**Word length:** easy 5 to 6 letters, medium 7 to 8, hard 9 to 12. Every answer is made of exactly the same letters as the word, so you can check the length and the letter count at the end.`,
      ],
    },
    {
      t: 'bullets',
      title: 'The three rules',
      items: [
        `**Alphabetical order:** all the letters arranged in reverse alphabetical order (Z to A), and now and then in alphabetical order (A to Z). Equal letters stay together.`,
        `**Neighbours swapped:** the first and second letters are interchanged, the third and fourth letters are interchanged, and so on. In a word with an odd number of letters the last letter has no partner and **stays where it is**.`,
        `**Ends swapped inwards:** the first letter is interchanged with the last, the second with the second last, and so on. This is the word **written backwards**; in an odd-length word the middle letter stays.`,
      ],
    },

    { t: 'heading', text: 'Shortcuts & tips' },
    {
      t: 'bullets',
      title: 'Z to A without sorting pairs',
      items: [
        `Scan the word for the letter **nearest the end of the alphabet**, write **every copy** of it, then look for the next one down. Tick each letter off the word as it goes into your answer.`,
        `IMMEDIATE has the letters A D E E I I M M T. From the end of the alphabet: T, M M, I I, E E, D, A → **TMMIIEEDA**.`,
        `Finish by counting: the answer must have as many letters as the word (9 here).`,
      ],
    },
    {
      t: 'bullets',
      title: 'Pairs and ends',
      items: [
        `**Pairs:** cut the word into pairs from the left and turn each pair round. IM ME DI AT E → MI EM ID TA E → **MIEMIDTAE**.`,
        `**Ends swapped:** read the word from the last letter to the first. IMMEDIATE → **ETAIDEMMI**.`,
        `Both rules keep the same letters, only their places change: if your answer has a letter the word does not, you have slipped.`,
      ],
    },
    {
      t: 'examples',
      title: 'Worked examples on IMMEDIATE',
      items: [
        { q: `If the letters are arranged in reverse alphabetical order (Z to A) within the word, what will be the new word?`, steps: `Letters: A D E E I I M M T. From T down to A: T, MM, II, EE, D, A.`, a: `TMMIIEEDA` },
        { q: `If the first and second letters are interchanged, the third and fourth letters are interchanged and so on, what will be the new word?`, steps: `Pairs: IM ME DI AT E. Each turned round: MI EM ID TA, and the last letter E has no partner and stays.`, a: `MIEMIDTAE` },
        { q: `If the first letter is interchanged with the last letter, the second letter is interchanged with the second last letter and so on, what will be the new word?`, steps: `I↔E, M↔T, M↔A, E↔I, and the middle letter D stays. That is the word written backwards.`, a: `ETAIDEMMI` },
      ],
    },
  ],
}

export default doc
