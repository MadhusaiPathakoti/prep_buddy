// The study set-up (Learn today / Revise favourites) of the four shared banks, and how to load each bank.
import { createBankStudy } from './bankStudy'
import { getFullIdiomsBank, getIdiomsCount } from './idiomsStore'
import { getFullOneWordBank, getOneWordCount } from './oneWordStore'
import { getFullPhrasalVerbsBank, getPhrasalVerbsCount } from './phrasalVerbsStore'
import { getFullVocabBank, getVocabCount } from './vocabularyStore'

export const vocabStudy = createBankStudy({
  bankKey: 'vocabulary',
  basePath: '/english/vocabulary',
  title: 'Vocabulary',
  noun: 'word',
  nounPlural: 'words',
  swapped: false,
  pronounce: 'term',
  forward: { label: '📝 Word → Meaning', hint: 'See the word, pick what it means.', ask: 'What does this word mean?' },
  reverse: { label: '🔁 Meaning → Word', hint: 'See the meaning, pick the word.', ask: 'Which word has this meaning?' },
})
export const loadVocab = getFullVocabBank
export const countVocab = getVocabCount

export const idiomsStudy = createBankStudy({
  bankKey: 'idioms',
  basePath: '/english/idioms',
  title: 'Idioms',
  noun: 'idiom',
  nounPlural: 'idioms',
  swapped: false,
  pronounce: null,
  forward: { label: '📝 Idiom → Meaning', hint: 'See the idiom, pick what it means.', ask: 'What does this idiom mean?' },
  reverse: { label: '🔁 Meaning → Idiom', hint: 'See the meaning, pick the idiom.', ask: 'Which idiom has this meaning?' },
})
export const loadIdioms = getFullIdiomsBank
export const countIdioms = getIdiomsCount

export const oneWordStudy = createBankStudy({
  bankKey: 'one-word-substitution',
  basePath: '/english/one-word-substitution',
  title: 'One Word Substitution',
  noun: 'word',
  nounPlural: 'words',
  swapped: true,
  pronounce: 'meaning',
  forward: { label: '📝 Phrase → Word', hint: 'See the phrase, pick the one word that replaces it.', ask: 'Which one word replaces this phrase?' },
  reverse: { label: '🔁 Word → Phrase', hint: 'See the word, pick the phrase it stands for.', ask: 'Which phrase does this word stand for?' },
})
export const loadOneWord = getFullOneWordBank
export const countOneWord = getOneWordCount

export const phrasalStudy = createBankStudy({
  bankKey: 'phrasal-verbs',
  basePath: '/english/phrasal-verbs',
  title: 'Phrasal Verbs',
  noun: 'phrasal verb',
  nounPlural: 'phrasal verbs',
  swapped: false,
  pronounce: null,
  forward: { label: '📝 Verb → Meaning', hint: 'See the phrasal verb, pick what it means.', ask: 'What does this phrasal verb mean?' },
  reverse: { label: '🔁 Meaning → Verb', hint: 'See the meaning, pick the phrasal verb.', ask: 'Which phrasal verb has this meaning?' },
})
export const loadPhrasal = getFullPhrasalVerbsBank
export const countPhrasal = getPhrasalVerbsCount
