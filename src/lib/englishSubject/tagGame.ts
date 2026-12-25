// Question Tag game: sentences are put together from word lists, and the tag is worked out from the helping verb, the subject
// and the sign that were used. So every sentence has a known right tag, needs no AI and is ready at once.
import type { ChooseQuestion } from '../../data/englishSubject/types'
import type { Round } from './game'
import { shuffle } from './session'

export const TAG_TOPIC = 'question-tags'
export const TAG_GAME_ID = 'question-tags'
export type TagMode = 'mixed' | 'fill' | 'judge'

export interface TagItem {
  rule: string
  /** The sentence without its tag or final mark. */
  text: string
  tag: string
  /** Wrong tags a learner is likely to choose. */
  tempting: string[]
  /** Other tags that are also accepted, so never offered as wrong. */
  accepted?: string[]
  why: string
}

const one = <T>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)]
const coin = () => Math.random() < 0.5

const NEGATIVE: Record<string, string> = {
  am: "aren't", is: "isn't", are: "aren't", was: "wasn't", were: "weren't", has: "hasn't", have: "haven't", had: "hadn't",
  do: "don't", does: "doesn't", did: "didn't", will: "won't", would: "wouldn't", can: "can't", could: "couldn't", should: "shouldn't", must: "mustn't",
}
/** The tag for a sentence with this helping verb, pronoun and sign. */
const tagFor = (verb: string, pronoun: string, positive: boolean) => `${positive ? NEGATIVE[verb] : verb} ${pronoun}`

interface Subject {
  text: string
  pronoun: string
  plural: boolean
}
const who = (text: string, pronoun: string): Subject => ({ text, pronoun, plural: ['they', 'we', 'you'].includes(pronoun) })
const PEOPLE = [
  who('My father', 'he'), who('Your sister', 'she'), who('Her uncle', 'he'), who('His mother', 'she'), who('My brother', 'he'), who('Your aunt', 'she'), who('Their grandfather', 'he'),
  who('The students', 'they'), who('Your neighbours', 'they'), who('The clerks', 'they'), who('My cousins', 'they'), who('The two players', 'they'), who('You', 'you'), who('We', 'we'),
]
/** Subjects whose pronoun is a different word, for the pronoun rule. */
const NOUNS = PEOPLE.filter((p) => p.text.toLowerCase() !== p.pronoun)

// [with he/she/it, plain verb]. No verb whose past looks the same (read, put, cut): the tag could then be "didn't" too.
const HABITS = [['works in a bank', 'work in a bank'], ['lives near the station', 'live near the station'], ['speaks Tamil', 'speak Tamil'], ['walks to work', 'walk to work'], ['drinks green tea', 'drink green tea'], ['plays chess on Sundays', 'play chess on Sundays'], ['watches the news every night', 'watch the news every night']]
/** Habits that make sense with never, seldom and hardly ever. */
const SOMETIMES = [['speaks Tamil at home', 'speak Tamil at home'], ['walks to work', 'walk to work'], ['drinks green tea', 'drink green tea'], ['plays chess', 'play chess'], ['watches the news', 'watch the news'], ['arrives late', 'arrive late'], ['eats outside', 'eat outside']]
// [past, plain verb]
const PAST = [['finished the work yesterday', 'finish the work yesterday'], ['went to Delhi last week', 'go to Delhi last week'], ['bought a new phone', 'buy a new phone'], ['missed the last bus', 'miss the last bus'], ['won the first prize', 'win the first prize'], ['paid the bill in cash', 'pay the bill in cash']]
const DONE = ['finished the work', 'paid the bill', 'seen this film', 'met the new manager', 'left the office', 'sent the letter']
const STATES = ['at home today', 'busy this week', 'ready for the test', 'good at chess', 'happy with the result', 'late for the meeting']
const PAST_STATES = ['at home yesterday', 'busy last week', 'angry about the delay', 'late for the meeting', 'absent on Monday']
const PLANS = ['come to the meeting tomorrow', 'pay the fee next week', 'help us with the work', 'reach the station by six', 'sign the form tomorrow']
const SKILLS = ['drive a truck', 'swim across the river', 'solve this puzzle', 'speak three languages', 'repair a bicycle']
const DUTIES = ['take more rest', 'tell the truth', 'check the bill again', 'reply to the letter', 'wear a helmet']

interface Clause {
  s: Subject
  verb: string
  positive: boolean
  text: string
}

/** A sentence with a helping verb of its own. */
function helperClause(s: Subject, positive: boolean): Clause {
  const no = positive ? '' : ' not'
  const [verb, rest] = one([
    [s.plural ? 'are' : 'is', one(STATES)],
    [s.plural ? 'were' : 'was', one(PAST_STATES)],
    [s.plural ? 'have' : 'has', one(DONE)],
    ['will', one(PLANS)],
    ['can', one(SKILLS)],
    ['should', one(DUTIES)],
  ])
  return { s, verb, positive, text: verb === 'can' && !positive ? `${s.text} cannot ${rest}` : `${s.text} ${verb}${no} ${rest}` }
}

/** A sentence with a main verb only. */
function plainClause(s: Subject, past = coin()): Clause {
  if (past) return { s, verb: 'did', positive: true, text: `${s.text} ${one(PAST)[0]}` }
  return { s, verb: s.plural ? 'do' : 'does', positive: true, text: `${s.text} ${one(HABITS)[s.plural ? 1 : 0]}` }
}

const be = (s: Subject) => (s.plural ? 'are' : 'is')
const sign = (positive: boolean) => (positive ? 'The sentence is positive, so the tag is negative' : 'The sentence is negative, so the tag is positive')
const lower = (s: string) => (/^(The|My|Your|Her|His|Their|You|We)\b/.test(s) ? s[0].toLowerCase() + s.slice(1) : s)

const MAKERS: Record<string, () => TagItem> = {
  opposite() {
    const c = helperClause(one(PEOPLE), coin())
    const tag = tagFor(c.verb, c.s.pronoun, c.positive)
    return { rule: 'opposite', text: c.text, tag, tempting: [tagFor(c.verb, c.s.pronoun, !c.positive)], why: `${sign(c.positive)}: "${tag}".` }
  },
  'same-helper'() {
    const c = helperClause(one(PEOPLE), true)
    const tag = tagFor(c.verb, c.s.pronoun, true)
    const wrong = ['did', c.s.plural ? 'do' : 'does', be(c.s)].filter((v) => v !== c.verb)
    return { rule: 'same-helper', text: c.text, tag, tempting: wrong.map((v) => tagFor(v, c.s.pronoun, true)), why: `The helping verb is "${c.verb}", so repeat it in the tag: "${tag}".` }
  },
  'do-does-did'() {
    const c = plainClause(one(PEOPLE))
    const tag = tagFor(c.verb, c.s.pronoun, true)
    const other = c.verb === 'did' ? (c.s.plural ? 'do' : 'does') : 'did'
    return {
      rule: 'do-does-did', text: c.text, tag, tempting: [be(c.s), other].map((v) => tagFor(v, c.s.pronoun, true)),
      why: `There is no helping verb and the main verb is in the ${c.verb === 'did' ? 'past' : 'present'}, so use "${NEGATIVE[c.verb]}": "${tag}".`,
    }
  },
  pronoun() {
    if (coin()) {
      const s = one(NOUNS)
      const c = helperClause(s, true)
      const tag = tagFor(c.verb, s.pronoun, true)
      const other = s.pronoun === 'he' ? 'she' : s.pronoun === 'she' ? 'he' : 'we'
      return { rule: 'pronoun', text: c.text, tag, tempting: [`${NEGATIVE[c.verb]} ${lower(s.text)}`, tagFor(c.verb, other, true)], why: `"${s.text}" becomes "${s.pronoun}" in the tag: "${tag}".` }
    }
    const positive = coin()
    const [start, verb, pronoun, rest] = one([
      ['This', 'is', 'it', one(['your umbrella', 'the right platform', 'the last page'])],
      ['That', 'was', 'it', one(['a difficult paper', 'your first match', 'the best answer'])],
      ['These', 'are', 'they', one(['your keys', 'fresh mangoes', 'the new forms'])],
      ['Those', 'were', 'they', one(['old coins', 'your books', 'the final results'])],
      ['There', 'is', 'there', one(['a bank near the station', 'enough milk for all of us', 'a doctor on duty tonight'])],
      ['There', 'were', 'there', one(['many people at the counter', 'enough chairs in the hall'])],
    ])
    const tag = tagFor(verb, pronoun, positive)
    const wrongPronouns = pronoun === 'there' ? (verb === 'is' ? ['it'] : ['they']) : [start.toLowerCase(), 'there']
    return { rule: 'pronoun', text: `${start} ${verb}${positive ? '' : ' not'} ${rest}`, tag, tempting: wrongPronouns.map((p) => tagFor(verb, p, positive)), why: pronoun === 'there' ? `"There" stays "there" in the tag: "${tag}".` : `"${start}" becomes "${pronoun}" in the tag: "${tag}".` }
  },
  'everyone-nothing'() {
    if (Math.random() < 0.65) {
      const negative = coin()
      const subject = one(negative ? ['Nobody', 'No one'] : ['Everyone', 'Everybody', 'Somebody', 'Someone'])
      const [verb, singular, rest] = one([['have', 'has', ` has ${one(DONE)}`], ['did', 'did', ` ${one(PAST)[0]}`], ['were', 'was', ` was ${one(PAST_STATES)}`]])
      const tag = tagFor(verb, 'they', !negative)
      return {
        rule: 'everyone-nothing', text: subject + rest, tag,
        tempting: [tagFor(verb, 'they', negative), ...(singular !== verb ? [tagFor(singular, 'they', !negative)] : []), tagFor(singular, 'it', !negative)],
        // older books also allow "he" here, so it is never offered as a wrong tag
        accepted: [tagFor(singular, 'he', !negative), tagFor(singular, 'she', !negative)],
        why: `"${subject}" takes "they"${negative ? ' and is negative, so the tag is positive' : ' in the tag, with a plural verb where there is one'}: "${tag}".`,
      }
    }
    const negative = coin()
    const subject = negative ? 'Nothing' : 'Everything'
    const [verb, rest] = one([['is', one(['ready for the function', 'in its place'])], ['was', one(['clear after the talk', 'under control'])], ['has', 'changed since last year']])
    const tag = tagFor(verb, 'it', !negative)
    const plural = verb === 'is' ? 'are' : verb === 'was' ? 'were' : 'have'
    return { rule: 'everyone-nothing', text: `${subject} ${verb} ${rest}`, tag, tempting: [tagFor(verb, 'it', negative), tagFor(plural, 'they', !negative)], why: `"${subject}" is a thing word, so it takes "it"${negative ? '. It is negative, so the tag is positive' : ''}: "${tag}".` }
  },
  'half-negative'() {
    const kind = Math.random()
    if (kind < 0.6) {
      const s = one(PEOPLE)
      const word = one(['hardly ever', 'seldom', 'never', 'rarely'])
      const verb = s.plural ? 'do' : 'does'
      const tag = tagFor(verb, s.pronoun, false)
      return { rule: 'half-negative', text: `${s.text} ${word} ${one(SOMETIMES)[s.plural ? 1 : 0]}`, tag, tempting: [tagFor(verb, s.pronoun, true), tagFor(be(s), s.pronoun, false)], why: `"${word[0].toUpperCase()}${word.slice(1)}" makes the sentence negative, so the tag is positive: "${tag}".` }
    }
    const some = coin()
    if (kind < 0.8) {
      const tag = tagFor('did', 'they', some)
      const noun = one(['students', 'people', 'members', 'customers'])
      return { rule: 'half-negative', text: `${some ? 'A few' : 'Few'} ${noun} ${one(['came to the meeting', 'understood the question', 'opened the letter', 'agreed with the plan'])}`, tag, tempting: [tagFor('did', 'they', !some), tagFor('were', 'they', some)], why: some ? `"A few" means some, so the sentence is positive and the tag is negative: "${tag}".` : `"Few" means almost none, so the sentence is negative and the tag is positive: "${tag}".` }
    }
    const tag = tagFor('was', 'it', some)
    return { rule: 'half-negative', text: `${some ? 'A little' : 'Little'} ${one(['milk', 'money', 'water', 'time'])} was left`, tag, tempting: [tagFor('was', 'it', !some), tagFor('did', 'it', some)], why: some ? `"A little" means some, so the sentence is positive and the tag is negative: "${tag}".` : `"Little" means almost none, so the sentence is negative and the tag is positive: "${tag}".` }
  },
  orders() {
    const acts = ['close the window', 'switch off the fan', 'lock the main door', 'wait outside the room', 'open that box', 'call me after nine', 'show this letter to anyone', 'touch the wet paint', 'shout in the library']
    const kind = one(['do', 'dont', 'lets'])
    if (kind === 'lets') return { rule: 'orders', text: `Let's ${one(['take a short break', 'start the meeting', 'go by train', 'watch the match', 'finish the work first', 'invite the neighbours', 'ask the manager', 'sit in the garden'])}`, tag: 'shall we', tempting: ["don't we", 'will we', 'do we', "shan't we", 'will you'], why: '"Let\'s" makes a suggestion, and it always takes "shall we".' }
    if (kind === 'dont') return { rule: 'orders', text: `Don't ${one(acts)}`, tag: 'will you', tempting: ['do you', "don't you", "won't you", 'shall we'], why: 'A negative order takes only "will you".' }
    return {
      rule: 'orders', text: `Please ${one(acts.slice(0, 6))}`, tag: 'will you', tempting: ['do you', "don't you", 'shall we', 'are you'],
      accepted: ["won't you", 'would you', 'can you', "can't you", 'could you'], why: 'An order or a request takes "will you".',
    }
  },
  'i-am'() {
    const positive = Math.random() < 0.65
    const rest = one(['on the list', 'the next person in the queue', 'late for the meeting', 'in the right room', 'your oldest friend', 'the only witness', 'too early', 'your new trainer', 'on the wrong train', 'in the final team', 'the first to arrive'])
    return positive
      ? { rule: 'i-am', text: `I am ${rest}`, tag: "aren't I", tempting: ["amn't I", 'am I', "isn't I", "don't I"], why: 'English has no word "amn\'t", so "I am" takes "aren\'t I".' }
      : { rule: 'i-am', text: `I am not ${rest}`, tag: 'am I', tempting: ["aren't I", "amn't I", 'are I', 'do I'], why: 'The sentence is negative, so the tag is positive: "am I".' }
  },
  'special-verbs'() {
    const s = one(PEOPLE)
    const p = s.pronoun
    const Short = p[0].toUpperCase() + p.slice(1)
    const single = one([who('He', 'he'), who('She', 'she')])
    const make = (text: string, verb: string, wrong: string[], why: string, pron = p): TagItem => ({ rule: 'special-verbs', text, tag: tagFor(verb, pron, true), tempting: wrong.map((v) => tagFor(v, pron, true)), why: `${why} "${tagFor(verb, pron, true)}".` })
    return one([
      () => make(`${s.text} used to ${one(['live in this street', 'travel by bus', 'play cricket here'])}`, 'did', [s.plural ? 'were' : 'was', s.plural ? 'do' : 'does', s.plural ? 'are' : 'is'], '"Used to" is a past habit, so it takes'),
      () => make(`${s.text} ${s.plural ? 'have' : 'has'} to ${one(['leave early today', 'fill in this form', 'work on Saturday'])}`, s.plural ? 'do' : 'does', [s.plural ? 'have' : 'has', be(s), 'did'], `In "${s.plural ? 'have' : 'has'} to", the main verb is have, so the tag borrows do or does:`),
      () => make(`${Short}'d better ${one(['leave now', 'call a doctor', 'check the time'])}`, 'had', ['would', 'did', 'should'], `"${Short}'d better" is "${Short} had better", so the tag is`),
      () => make(`${Short}'d rather ${one(['stay at home', 'walk than wait', 'pay by card'])}`, 'would', ['did', 'should', s.plural ? 'do' : 'does'], `"${Short}'d rather" is "${Short} would rather", so the tag is`),
      () => make(`${single.text}'s ${one(DONE)}`, 'has', ['is', 'does', 'did'], `Here "${single.text}'s" is "${single.text} has", so the tag is`, single.pronoun),
      () => make(`${single.text}'s ${one(STATES)}`, 'is', ['has', 'does', 'was'], `Here "${single.text}'s" is "${single.text} is", so the tag is`, single.pronoun),
    ])()
  },
  'long-sentence'() {
    const s = one(NOUNS)
    if (coin()) {
      const speaker = one([who('My father', 'he'), who('Your sister', 'she'), who('The clerks', 'they'), who('The students', 'they')])
      const [clause, verb, pronoun] = one([['the road was closed', 'was', 'it'], ['the bank would open late', 'would', 'it'], ['the results were good', 'were', 'they']])
      const tag = tagFor('did', speaker.pronoun, true)
      return { rule: 'long-sentence', text: `${speaker.text} said that ${clause}`, tag, tempting: [tagFor(verb, pronoun, true), tagFor('did', speaker.pronoun, false)], why: `The main part is "${speaker.text} said", so the tag follows it: "${tag}".` }
    }
    const positive = coin()
    const c = helperClause(s, true)
    const opener = positive ? one(['I think', 'I believe', 'I suppose']) : one(["I don't think", "I don't believe"])
    const tag = tagFor(c.verb, s.pronoun, positive)
    return {
      rule: 'long-sentence', text: `${opener} ${lower(c.text)}`, tag, tempting: [positive ? "don't I" : 'do I', tagFor(c.verb, s.pronoun, !positive)],
      why: `After "${opener}", the tag follows the next part${positive ? '' : ', and the "not" makes the idea negative'}: "${tag}".`,
    }
  },
}

export const TAG_RULES = Object.keys(MAKERS)
export const makeTagItem = (rule: string): TagItem => MAKERS[rule]()

const SINGULAR = ['is', 'was', 'has', 'does', 'did', 'will', 'can']
const PLURAL = ['are', 'were', 'have', 'do', 'did', 'will', 'can']

/** Three different wrong tags, the most tempting ones first. */
export function wrongTags(item: TagItem): string[] {
  const bad = new Set([item.tag, ...(item.accepted ?? [])])
  const pronoun = item.tag.split(' ')[1]
  const negative = item.tag.includes("n't")
  const verbs = pronoun === 'there' ? ['is', 'are', 'was', 'were', 'has', 'have'] : pronoun === 'I' ? ['was', 'have', 'did', 'will'] : ['he', 'she', 'it'].includes(pronoun) ? SINGULAR : PLURAL
  const more = shuffle(verbs).map((v) => tagFor(v, pronoun, negative))
  return [...new Set([...shuffle(item.tempting), ...more])].filter((t) => !bad.has(t)).slice(0, 3)
}

export const fullSentence = (item: TagItem, tag: string) => `${item.text}, ${tag}?`

function toRound(item: TagItem, kind: 'fill' | 'judge', id: string): Round {
  const wrong = wrongTags(item)
  if (kind === 'fill') {
    const options = shuffle([item.tag, ...wrong])
    const answer = options.indexOf(item.tag)
    const q: ChooseQuestion = { id, kind: 'choose', rule: item.rule, stem: `${item.text}, ______?`, options, answer, why: item.why }
    return { kind: 'exam', id, topicId: TAG_TOPIC, ruleId: item.rule, generated: true, item: { q, topicId: TAG_TOPIC, options, answer } }
  }
  const isRight = coin()
  const right = fullSentence(item, item.tag)
  const bad = fullSentence(item, wrong[0])
  return { kind: 'judge', id, topicId: TAG_TOPIC, ruleId: item.rule, sentence: isRight ? right : bad, isRight, pair: [bad, right, item.why] }
}

/** A game of new sentences: the chosen rules take turns and no sentence comes twice. */
export function buildTagGame(rules: string[], mode: TagMode, count: number): Round[] {
  const known = rules.filter((r) => MAKERS[r])
  const out: Round[] = []
  const seen = new Set<string>()
  let turn: string[] = []
  for (let tries = 0; known.length && out.length < count && tries < count * 40; tries++) {
    if (!turn.length) turn = shuffle(known)
    const item = makeTagItem(turn.pop()!)
    if (seen.has(item.text)) continue
    seen.add(item.text)
    out.push(toRound(item, mode === 'mixed' ? (out.length % 2 ? 'judge' : 'fill') : mode, `tag-${out.length}`))
  }
  return out
}
