import type { MCQQuestion } from './generators'

/**
 * Statement & Inference (a Mains-level Reasoning topic): a statement is followed by two or three inferences, and the player decides
 * which can be deduced from the given facts alone. Hand-written bank; each inference carries its verdict and the reason, written
 * to complete "Inference I …" so the review reads like an exam solution.
 */

export type InferenceDifficulty = 'easy' | 'medium' | 'hard' | 'mixed'
type Level = Exclude<InferenceDifficulty, 'mixed'>

/** [inference, does it follow, why — completes "Inference I …"] */
type Inf = [string, boolean, string]
interface Item {
  statement: string
  inferences: Inf[]
}

const ROMAN = ['I', 'II', 'III']

export const INFERENCE_TWO_OPTIONS = [
  'If only inference I follows',
  'If only inference II follows',
  'If either inference I or II follows',
  'If neither inference I nor II follows',
  'If both inferences I and II follow',
] as const

/** Easy: one-line facts; the wrong inference over-generalises, predicts the future or adds a reason. */
const EASY: Item[] = [
  {
    statement: 'The school will remain closed on Monday on account of the local festival.',
    inferences: [
      ['The school is normally open on Mondays.', true, 'follows — there would be no need to announce the closure otherwise.'],
      ['The local festival falls on Monday.', true, "follows, since the school is closed on Monday 'on account of' the festival."],
    ],
  },
  {
    statement: 'All the members of the chess club are students of Class 10.',
    inferences: [
      ['Some students of Class 10 are members of the chess club.', true, 'follows — the club’s members are Class 10 students, so at least some Class 10 students are members.'],
      ['All students of Class 10 are members of the chess club.', false, 'does not follow; the statement does not say every Class 10 student joined.'],
    ],
  },
  {
    statement: 'Ravi scored the highest marks in his class in mathematics this year.',
    inferences: [
      ['Ravi is the best student in his class in every subject.', false, 'does not follow; the statement is only about mathematics.'],
      ['No one in Ravi’s class scored more than Ravi in mathematics this year.', true, "follows directly from 'the highest marks'."],
    ],
  },
  {
    statement: 'The train was late by two hours because of fog.',
    inferences: [
      ["There was fog on the train's route.", true, 'follows — the fog caused the delay, so it must have been on the route.'],
      ['The train is always late.', false, 'does not follow; the statement is about one journey.'],
    ],
  },
  {
    statement: 'Tickets for the concert were sold out within ten minutes of going on sale.',
    inferences: [
      ['The concert will be held again next week.', false, 'does not follow; nothing is said about another show.'],
      ['There was great demand for the concert tickets.', true, 'follows — tickets selling out in ten minutes shows high demand.'],
    ],
  },
  {
    statement: 'The shop gives a 20% discount on all items bought before noon.',
    inferences: [
      ['Items bought after noon do not get the 20% discount.', true, "follows — the discount is limited to purchases 'before noon'."],
      ['The shop is open before noon.', true, 'follows, as items can be bought there before noon.'],
    ],
  },
  {
    statement: 'Most of the passengers on the flight were tourists.',
    inferences: [
      ['The flight was going to a tourist destination.', false, 'does not follow; the destination is not mentioned.'],
      ['There were tourists on the flight.', true, 'follows directly from the statement.'],
    ],
  },
  {
    statement: 'The library has extended its closing time to 10 p.m. during the examination season.',
    inferences: [
      ['Earlier, the library closed before 10 p.m.', true, "follows — the closing time has been 'extended' to 10 p.m."],
      ['All students study only in the library.', false, 'is an over-generalisation the statement does not support.'],
    ],
  },
  {
    statement: 'Neither of the two candidates got a majority of the votes in the election.',
    inferences: [
      ['One candidate got more votes than the other.', false, 'does not follow; the two may have got equal votes, or there may have been other candidates.'],
      ['No candidate got more than half the votes.', true, "follows — that is what 'neither got a majority' means for the two candidates."],
    ],
  },
  {
    statement: "This year, the company's profit was double its profit of last year.",
    inferences: [
      ['The company will make a profit next year as well.', false, 'does not follow; the statement says nothing about the future.'],
      ['The company made a profit last year.', true, "follows — this year's profit is double last year's, so there was a profit last year."],
    ],
  },
  {
    statement: 'Rina is taller than Sonu, and Sonu is taller than Amit.',
    inferences: [
      ['Rina is taller than Amit.', true, 'follows, as Rina > Sonu > Amit.'],
      ['Amit is the shortest of the three.', true, 'follows from the same order.'],
    ],
  },
  {
    statement: 'The museum is closed to visitors for renovation until further notice.',
    inferences: [
      ['The museum will reopen after one month.', false, "does not follow; 'until further notice' gives no date."],
      ['The museum is being renovated.', true, 'follows directly from the statement.'],
    ],
  },
  {
    statement: "Only members can use the club's swimming pool.",
    inferences: [
      ['All members use the swimming pool.', false, 'does not follow — being allowed to use it does not mean every member does.'],
      ["Non-members cannot use the club's swimming pool.", true, "follows from 'only members'."],
    ],
  },
  {
    statement: 'The price of the phone was cut by ₹2,000 after its newer model was launched.',
    inferences: [
      ['The phone cost more before the newer model was launched.', true, 'follows — its price was cut after the launch.'],
      ['The newer model costs more than the old one.', false, "does not follow; the newer model's price is not given."],
    ],
  },
  {
    statement: 'Some of the guests at the wedding came from abroad.',
    inferences: [
      ['All the guests came from abroad.', false, "does not follow; 'some' does not mean all."],
      ['The wedding was held abroad.', false, 'does not follow; the place of the wedding is not mentioned.'],
    ],
  },
]

/** Medium: the trap is a reason the statement does not give, "eligible" read as "will get", or a scope word read too widely. */
const MEDIUM: Item[] = [
  {
    statement: 'The government has made it compulsory for all two-wheeler riders, including pillion riders, to wear helmets.',
    inferences: [
      ['Earlier, pillion riders did not have to wear helmets.', false, "does not follow — 'including pillion riders' makes the rule clear; it does not tell us what the earlier rule was."],
      ['Pillion riders also face the risk of head injury in accidents.', true, 'follows as the implied reason for extending the rule to them.'],
    ],
  },
  {
    statement: 'This year, for the first time, more girls than boys passed the state board examination.',
    inferences: [
      ['In no earlier year had more girls than boys passed the examination.', true, "follows from 'for the first time' — in no earlier year did girls outnumber boys."],
      ['Girls study harder than boys.', false, 'does not follow; the statement gives no reason for the result.'],
    ],
  },
  {
    statement: 'The bank has asked customers to update their KYC details before 31 March to avoid suspension of their accounts.',
    inferences: [
      ['Accounts of customers who do not update their KYC by 31 March may be suspended.', true, 'follows directly from the warning.'],
      ['Most customers have not yet updated their KYC details.', false, 'does not follow; the statement does not say how many customers are pending.'],
    ],
  },
  {
    statement: 'Despite heavy rainfall, the match started on time.',
    inferences: [
      ['The rain was not expected to affect the match.', false, 'does not follow; we do not know what was expected.'],
      ['The match was not cancelled because of the rain.', true, 'follows — the match started on time.'],
    ],
  },
  {
    statement: 'The new metro line has cut travel time between the two ends of the city from 90 minutes to 35 minutes.',
    inferences: [
      ['Before the metro line, travel between the two ends took about 90 minutes.', true, 'follows directly from the statement.'],
      ['Road traffic between the two ends has fallen by half.', false, 'does not follow; nothing is said about road traffic.'],
    ],
  },
  {
    statement: 'Only employees who have completed five years of service are eligible for the housing loan scheme.',
    inferences: [
      ['Every employee with five years of service will get a housing loan.', false, "does not follow — being 'eligible' does not mean every such employee will get a loan."],
      ['An employee with three years of service cannot get a loan under the scheme.', true, "follows from 'only' those with five years being eligible."],
    ],
  },
  {
    statement: 'The city recorded its lowest temperature in 50 years last night.',
    inferences: [
      ['No night in the past 50 years was colder in the city than last night.', true, 'follows directly from the statement.'],
      ["The city's winters are getting colder every year.", false, 'does not follow; one record night says nothing about a yearly trend.'],
    ],
  },
  {
    statement: 'Unlike last year, the company did not pay bonuses to its employees this year.',
    inferences: [
      ['The company paid bonuses to its employees last year.', true, "follows from 'unlike last year'."],
      ['The company made a loss this year.', false, 'does not follow; no reason is given for skipping the bonus.'],
    ],
  },
  {
    statement: 'The doctor advised the patient to cut down on salt because of high blood pressure.',
    inferences: [
      ['The patient has high blood pressure.', true, 'follows directly from the statement.'],
      ['Reducing salt can help control blood pressure.', true, 'follows as the reasoning behind the advice.'],
    ],
  },
  {
    statement: 'Applications received after 5 p.m. on Friday will not be considered.',
    inferences: [
      ['An application must be received by 5 p.m. on Friday to be considered.', true, 'follows directly from the statement.'],
      ['The last date for applications has been extended.', false, 'does not follow; there is no mention of any extension.'],
    ],
  },
  {
    statement: 'Ever since the new principal joined, the school’s results have improved every year.',
    inferences: [
      ['The new principal is the reason for the better results.', false, "does not follow — results improved 'since' the principal joined, but the statement does not say the principal caused it."],
      ['The school’s results were weaker before the new principal joined.', true, 'follows, since results have improved every year since then.'],
    ],
  },
  {
    statement: 'The factory will now run three shifts instead of two to meet the rising demand for its products.',
    inferences: [
      ['The factory will hire more workers.', false, 'does not follow for certain — the extra shift could be run with overtime or existing staff.'],
      ["Demand for the factory's products has risen.", true, 'follows directly from the statement.'],
    ],
  },
  {
    statement: 'None of the students who attended every practice session failed the test.',
    inferences: [
      ['Some students who failed had missed at least one practice session.', false, 'does not follow — we do not know that anyone failed at all.'],
      ['Every student who attended every practice session passed.', true, 'follows; it restates the statement.'],
    ],
  },
  {
    statement: 'The new law applies only to companies with more than 100 employees.',
    inferences: [
      ['A company with 50 employees is not covered by the law.', true, "follows from 'only' those with more than 100."],
      ['Most companies have more than 100 employees.', false, 'does not follow; the statement gives no numbers.'],
    ],
  },
  {
    statement: 'Some fruits sold in the market were found to contain harmful chemicals.',
    inferences: [
      ['All the fruits sold in the market are unsafe.', false, "does not follow; 'some' does not mean all."],
      ['The fruit sellers added the chemicals.', false, 'does not follow; the statement does not say who added them.'],
    ],
  },
]

/** Hard: passage statements; inferences that mix stated facts with a number, a cause or a group the passage never mentions. */
const HARD: Item[] = [
  {
    statement:
      'Online learning platforms are attracting a large number of students because of their flexibility and convenience. However, traditional classrooms still hold importance, highlighting the benefits of face-to-face interaction and direct communication with teachers.',
    inferences: [
      ['Students have started using online learning platforms because they are convenient and flexible.', true, 'follows — the statement says the platforms attract students because of their flexibility and convenience.'],
      ['Students value direct interaction with teachers and classmates during the learning process.', false, 'does not follow — the statement says classrooms offer face-to-face benefits, not that students value them, and it never mentions classmates.'],
    ],
  },
  {
    statement:
      "In many parts of the world, most people regularly use digital payment apps for their daily transactions, and today's younger generation has hardly known a world without them. For them, mobile payment apps are convenient tools for making payments, transferring money and checking transaction details instantly.",
    inferences: [
      ['Many young people are used to making payments through mobile apps.', true, 'follows — the younger generation has hardly known a world without these apps and sees them as convenient tools.'],
      ['It took about 20 years for digital payment apps to become common.', false, 'does not follow; the statement gives no time period.'],
      ['Cash has gone completely out of use around the world.', false, "does not follow — 'in many parts of the world' and 'most people' do not mean cash has disappeared everywhere."],
    ],
  },
  {
    statement:
      "The city's new bicycle-sharing scheme recorded over two lakh rides in its first month, far more than officials had expected. Most of the rides were short trips between metro stations and office areas.",
    inferences: [
      ['The scheme was used more than officials expected.', true, 'follows directly from the statement.'],
      ['Many users combine the shared bicycles with the metro for their daily trips.', true, 'follows — most rides ran between metro stations and offices.'],
      ['The scheme has reduced car traffic in the city.', false, 'does not follow; nothing is said about cars or traffic.'],
    ],
  },
  {
    statement: "Although the company's revenue grew by 15% last year, its profit fell, mainly because of a sharp rise in raw-material costs.",
    inferences: [
      ["The company's raw-material costs rose last year.", true, 'follows directly from the statement.'],
      ['The company sold fewer products last year.', false, 'does not follow — revenue grew, and the statement says nothing about the number of products sold.'],
      ['If raw-material costs had not risen, the profit would certainly have grown.', false, "does not follow — the rise was the 'main' reason, so other factors may also have reduced profit."],
    ],
  },
  {
    statement: 'Contrary to popular belief, a survey found that people aged 60 to 70 spend more time reading news online than people aged 20 to 30.',
    inferences: [
      ['Many people believe that younger people read more news online than older people.', true, "follows from 'contrary to popular belief'."],
      ['People aged 20 to 30 do not read news online at all.', false, 'does not follow — they spend less time, not no time.'],
    ],
  },
  {
    statement:
      'The committee recommended that the old bridge be closed to heavy vehicles immediately, but allowed light vehicles and pedestrians to keep using it until a new bridge is built.',
    inferences: [
      ['The committee considered the bridge unsafe for heavy vehicles.', true, 'follows as the reason for closing it to them immediately.'],
      ['A new bridge is expected to be built.', true, "follows from 'until a new bridge is built'."],
      ['The bridge will collapse if a heavy vehicle crosses it.', false, 'does not follow — it overstates the risk; the statement only says heavy vehicles should not use it.'],
    ],
  },
  {
    statement:
      'Applications for the scholarship rose by 40% this year after the family-income limit for eligibility was raised from ₹2 lakh to ₹4 lakh a year.',
    inferences: [
      ['Students from families earning ₹3 lakh a year were not eligible last year.', true, 'follows — last year the limit was ₹2 lakh.'],
      ['Students from families earning ₹3 lakh a year can apply this year.', true, 'follows — this year the limit is ₹4 lakh.'],
    ],
  },
  {
    statement:
      'Though the hospital has modern equipment, patients often wait for weeks for tests, because only two trained technicians are available to run the machines.',
    inferences: [
      ['The hospital does not have enough trained technicians.', true, 'follows — the statement blames the long waits on there being only two.'],
      ['The equipment in the hospital is outdated.', false, "does not follow — it contradicts 'modern equipment'."],
      ['More trained technicians could shorten the waiting time for tests.', true, 'follows, since the shortage of technicians is given as the reason for the waits.'],
    ],
  },
  {
    statement: 'The company announced that its new phone would be sold only online for the first three months, after which it would also be available in stores.',
    inferences: [
      ['The phone cannot be bought in stores during its first three months.', true, "follows from 'only online for the first three months'."],
      ['The company expects online sales to be higher than store sales.', false, 'does not follow; no reason for the plan is given.'],
    ],
  },
  {
    statement: 'Of the 120 employees who attended the training, 90 passed the final assessment.',
    inferences: [
      ['Exactly 30 employees failed the final assessment.', false, 'does not follow — some of the other 30 may not have taken the assessment at all.'],
      ['At least 90 employees attended the training.', true, 'follows — 120 attended.'],
    ],
  },
  {
    statement:
      'Since the toll plaza introduced electronic toll collection, the average waiting time has fallen from eight minutes to under one minute, although vehicles without the electronic tag still pay double the toll in cash.',
    inferences: [
      ['A vehicle without the electronic tag pays more toll than one with it.', true, 'follows — such vehicles pay double.'],
      ['Every vehicle using the toll plaza now has an electronic tag.', false, "does not follow; the word 'still' shows untagged vehicles can still use the plaza."],
      ['Electronic toll collection has reduced waiting time at the plaza.', true, 'follows directly from the statement.'],
    ],
  },
  {
    statement: 'The tiger population in the reserve has doubled over the last decade, but cases of tigers straying into nearby villages have also risen.',
    inferences: [
      ['There are more tigers in the reserve now than ten years ago.', true, 'follows directly from the statement.'],
      ['Tigers stray into villages because the reserve has become too small for them.', false, 'does not follow — the statement gives no reason for the straying.'],
    ],
  },
  {
    statement: 'The minister said the new policy would be implemented in all states except those that already have a similar scheme in place.',
    inferences: [
      ['Some states may already have a scheme similar to the new policy.', true, "follows — the exception is made for such states, and 'may' keeps it within what is stated."],
      ['States without a similar scheme will be covered by the new policy.', true, 'follows directly from the statement.'],
    ],
  },
  {
    statement: "The newspaper's print circulation has fallen every year for five years, while visits to its website have tripled over the same period.",
    inferences: [
      ['More people now read the newspaper online than in print.', false, 'does not follow — we are given the change in each, not the actual numbers.'],
      ["The newspaper's total readership has fallen.", false, 'does not follow — online growth may have made up for the fall in print.'],
    ],
  },
  {
    statement: 'Doctors at a clinic have observed that patients who walk for 30 minutes a day recover faster after surgery than those who do not.',
    inferences: [
      ['Daily walking may help patients recover faster after surgery.', true, "follows — it is what the doctors observed, and 'may' keeps it cautious."],
      ['All patients who walk daily recover within a week.', false, 'does not follow; no recovery time is given.'],
    ],
  },
  {
    statement: 'The state has banned single-use plastic bags, but shopkeepers say customers still ask for them because cloth bags cost more.',
    inferences: [
      ['Some customers still prefer plastic bags.', true, 'follows — shopkeepers say customers still ask for them.'],
      ['Cloth bags cost more than plastic bags.', true, 'follows as the reason the shopkeepers give.'],
      ['The ban has completely failed.', false, 'does not follow; some customers asking for plastic bags does not mean the ban has failed entirely.'],
    ],
  },
]

const BANK: Record<Level, Item[]> = { easy: EASY, medium: MEDIUM, hard: HARD }

export const INFERENCE_BANK_SIZE: Record<InferenceDifficulty, number> = { easy: EASY.length, medium: MEDIUM.length, hard: HARD.length, mixed: EASY.length + MEDIUM.length + HARD.length }

const HINTS = [
  'An inference follows only if the statement alone proves it — no outside knowledge.',
  'Numbers, time periods and reasons that the statement never gives make an inference fail.',
  "Watch scope words: 'some' is not 'all', 'eligible' is not 'will get', 'since' is not 'because'.",
  "Soft words like 'may' or 'some' make an inference easier to follow; 'all', 'always', 'certainly' make it harder.",
]

function shuffle<T>(a: T[]): T[] {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}

function threeAnswer(mask: number): string {
  const names = [0, 1, 2].filter((i) => mask & (1 << i)).map((i) => ROMAN[i])
  if (names.length === 0) return 'If none of the inferences follows'
  if (names.length === 3) return 'If all the inferences follow'
  if (names.length === 1) return `If only inference ${names[0]} follows`
  return `If only inferences ${names[0]} and ${names[1]} follow`
}

const THREE_ORDER = [1, 2, 4, 3, 5, 6, 7, 0]

function conclusion(follows: number[], n: number): string {
  const names = follows.map((i) => `Inference ${ROMAN[i]}`)
  if (follows.length === 0) return n === 2 ? 'Hence, neither inference follows.' : 'Hence, none of the inferences follows.'
  if (follows.length === n) return n === 2 ? 'Hence, both inferences follow.' : 'Hence, all three inferences follow.'
  if (follows.length === 1) return `Hence, only ${names[0]} follows.`
  return `Hence, only ${names[0]} and ${names[1]} follow.`
}

function toQuestion(item: Item, level: Level, n: number): MCQQuestion {
  const follows = item.inferences.map((c, i) => (c[1] ? i : -1)).filter((i) => i >= 0)
  let options: string[]
  let answer: string
  if (item.inferences.length === 2) {
    answer = follows.length === 2 ? INFERENCE_TWO_OPTIONS[4] : follows.length === 0 ? INFERENCE_TWO_OPTIONS[3] : INFERENCE_TWO_OPTIONS[follows[0]]
    options = [...INFERENCE_TWO_OPTIONS]
  } else {
    const mask = follows.reduce((m, i) => m | (1 << i), 0)
    const picked = new Set([mask, ...shuffle(THREE_ORDER.filter((m) => m !== mask)).slice(0, 4)])
    answer = threeAnswer(mask)
    options = THREE_ORDER.filter((m) => picked.has(m)).map(threeAnswer)
  }
  const labelled = options.map((o, i) => `(${'abcde'[i]}) ${o}`)
  const correct = labelled[options.indexOf(answer)]
  const lines = item.inferences.map((c, i) => `${ROMAN[i]}). ${c[0]}`).join('\n')
  const whys = item.inferences.map((c, i) => `Inference ${ROMAN[i]} ${c[2]}`).join('\n\n')

  return {
    id: `inf-${level}-${n}-${Math.random().toString(36).slice(2, 8)}`,
    instruction: 'Which inference(s) follow?',
    term: `Statement: ${item.statement}\n\nInferences:\n${lines}`,
    termSmall: true,
    termLeft: true,
    noPronounce: true,
    correctMeaning: correct,
    options: labelled,
    hint: HINTS[Math.floor(Math.random() * HINTS.length)],
    explanation: `Answer: ${correct}\n\n${whys}\n\n${conclusion(follows, item.inferences.length)}`,
  }
}

export function generateInferenceQuestions(difficulty: InferenceDifficulty, count: number): MCQQuestion[] {
  const pool: { item: Item; level: Level }[] =
    difficulty === 'mixed'
      ? (['easy', 'medium', 'hard'] as Level[]).flatMap((level) => BANK[level].map((item) => ({ item, level })))
      : BANK[difficulty].map((item) => ({ item, level: difficulty }))
  return shuffle(pool)
    .slice(0, count)
    .map(({ item, level }, i) => toQuestion(item, level, i))
}
