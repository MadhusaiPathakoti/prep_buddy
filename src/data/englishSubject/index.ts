// All Learn English chapters, most asked first within each group. The order comes from the past-paper study in research.ts.
import adjectives from './adjectives'
import articles from './articles'
import cloze from './cloze'
import conditionals from './conditionals'
import confusingWords from './confusingWords'
import conjunctions from './conjunctions'
import errorSpotting from './errorSpotting'
import fillers from './fillers'
import inversion from './inversion'
import nonFinite from './nonFinite'
import nouns from './nouns'
import paraJumble from './paraJumble'
import parallelism from './parallelism'
import prepositions from './prepositions'
import pronouns from './pronouns'
import questionTags from './questionTags'
import reading from './reading'
import speech from './speech'
import subjectVerb from './subjectVerb'
import tenses from './tenses'
import type { Topic } from './types'
import usage from './usage'
import verbForms from './verbForms'
import voice from './voice'
import wordSwap from './wordSwap'
import wordUsage from './wordUsage'

export const GRAMMAR_TOPICS: Topic[] = [subjectVerb, prepositions, tenses, verbForms, conditionals, nouns, conjunctions, inversion, adjectives, parallelism, voice, articles, nonFinite, usage, pronouns, speech, questionTags]
export const EXAM_TOPICS: Topic[] = [reading, errorSpotting, paraJumble, cloze, fillers, wordUsage, wordSwap]
export const TOPICS: Topic[] = [...GRAMMAR_TOPICS, ...EXAM_TOPICS]

/** Lessons with a section of their own (src/pages/confusing); they share the lesson and practice pages but are not Learn English chapters. */
const OWN_SECTION: Topic[] = [confusingWords]
export const ALL_TOPICS: Topic[] = [...TOPICS, ...OWN_SECTION]

const BY_ID = new Map(ALL_TOPICS.map((t) => [t.id, t]))
export const topicById = (id: string): Topic | undefined => BY_ID.get(id)
