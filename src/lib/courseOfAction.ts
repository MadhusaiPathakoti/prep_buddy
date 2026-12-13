import type { MCQQuestion } from './generators'
import { HARD } from './statementHard/courseOfAction'

/**
 * Statement & Course of Action (a Mains-level Reasoning topic): a problem is described, followed by two or three suggested
 * courses of action, and the player decides which of them follow. Hand-written bank: each course carries its verdict and the
 * reason, written to complete "Course of action I …" so the review reads like an exam solution.
 */

export type CoaDifficulty = 'easy' | 'medium' | 'hard' | 'mixed'
type Level = Exclude<CoaDifficulty, 'mixed'>

/** [course of action, does it follow, why — completes "Course of action I …"] */
export type Coa = [string, boolean, string]
export interface Item {
  statement: string
  courses: Coa[]
}

const ROMAN = ['I', 'II', 'III']

export const COA_TWO_OPTIONS = [
  'If only I follows',
  'If only II follows',
  'If either I or II follows',
  'If neither I nor II follows',
  'If both I and II follow',
] as const

/** Easy: one course is plainly practical, the other plainly extreme, absurd or punishing the wrong people. */
const EASY: Item[] = [
  {
    statement: 'A large number of students of a school failed in the mathematics board examination this year.',
    courses: [
      ['Extra classes in mathematics should be arranged for the weak students.', true, 'directly helps the students who are struggling and is easy to put in place, so it follows.'],
      ['The mathematics teacher should be dismissed immediately.', false, 'is a harsh step taken without any inquiry into the reasons for the failures, so it does not follow.'],
    ],
  },
  {
    statement: 'Several cases of dengue have been reported in a residential locality over the past week.',
    courses: [
      ['The municipal authorities should carry out fogging and remove stagnant water in the locality.', true, 'attacks the breeding of mosquitoes that spread dengue, so it follows.'],
      ['All residents should be asked to leave the locality.', false, 'is impractical and far out of proportion to the problem, so it does not follow.'],
    ],
  },
  {
    statement: 'Road accidents on a national highway have increased sharply, mostly because of over-speeding.',
    courses: [
      ['The highway should be closed permanently.', false, 'is impractical — a highway is essential for transport — so it does not follow.'],
      ['Speed cameras should be installed and patrolling increased to fine over-speeding vehicles.', true, 'targets the cause of the accidents, over-speeding, so it follows.'],
    ],
  },
  {
    statement: 'Cracks have appeared on a busy bridge over a river.',
    courses: [
      ['Traffic on the bridge should be stopped and the bridge inspected by engineers.', true, 'protects lives and finds out how serious the damage is, so it follows.'],
      ['People should be told to cross the river by boat from now on.', false, 'gives up on the bridge instead of fixing it, so it does not follow.'],
    ],
  },
  {
    statement: 'Passengers have been complaining that most trains on a route run late.',
    courses: [
      ['The railways should stop running trains on the route.', false, 'removes the service instead of improving it, so it does not follow.'],
      ['The railways should study the causes of delay and improve scheduling and track maintenance.', true, 'addresses the reasons behind the delays, so it follows.'],
    ],
  },
  {
    statement: "Sales of a company's main product have fallen sharply this quarter.",
    courses: [
      ['The company should shut down.', false, 'is an extreme reaction to one bad quarter, so it does not follow.'],
      ['The company should find the reasons for the fall, such as price or quality, and take corrective steps.', true, 'is a practical step aimed at the problem, so it follows.'],
    ],
  },
  {
    statement: 'A large number of fake currency notes have been found in circulation in a district.',
    courses: [
      ['The police should investigate and trace the source of the fake notes.', true, 'goes after the people producing the notes, so it follows.'],
      ['Banks should educate the public on how to identify fake notes.', true, 'helps people protect themselves and stops the notes from spreading, so it follows.'],
    ],
  },
  {
    statement: "Water supply to half the city has stopped after the main pipeline burst.",
    courses: [
      ['The pipeline should be repaired urgently.', true, 'solves the problem at its source, so it follows.'],
      ['Water tankers should be sent to the affected areas until the repair is complete.', true, 'reduces the hardship in the meantime, so it follows.'],
    ],
  },
  {
    statement: 'A student was caught copying in a school examination.',
    courses: [
      ['All the students of the class should be expelled.', false, 'punishes innocent students for one student’s act, so it does not follow.'],
      ['The examination should be cancelled across the whole state.', false, 'is out of all proportion to one case of copying, so it does not follow.'],
    ],
  },
  {
    statement: 'Tomato prices have risen sharply because heavy rains damaged the crop.',
    courses: [
      ['The government should ban the use of tomatoes.', false, 'is absurd and does nothing about supply, so it does not follow.'],
      ['Tomato farmers should be punished for the price rise.', false, 'blames farmers for damage caused by rain, so it does not follow.'],
    ],
  },
  {
    statement: 'Many employees of a government office regularly come to work late.',
    courses: [
      ['Attendance should be monitored strictly, for example with biometric machines.', true, 'is a practical way to enforce punctuality, so it follows.'],
      ['All the employees of the office should be dismissed.', false, 'is far too harsh and punishes punctual employees too, so it does not follow.'],
    ],
  },
  {
    statement: 'Garbage has been piling up on the streets for a week because sanitation workers are on strike.',
    courses: [
      ['The municipality should hold talks with the workers to end the strike.', true, 'aims at the root of the problem, so it follows.'],
      ['The municipality should make temporary arrangements to clear the garbage and prevent disease.', true, 'reduces the immediate health risk, so it follows.'],
    ],
  },
  {
    statement: 'Several children fell ill after eating the midday meal at a school.',
    courses: [
      ['The midday meal scheme should be scrapped across the country.', false, 'punishes millions of children for one incident, so it does not follow.'],
      ['The food samples should be tested and those responsible identified.', true, 'finds the cause and fixes responsibility, so it follows.'],
    ],
  },
  {
    statement: 'Floods in a district have left thousands of people homeless.',
    courses: [
      ['Relief camps with food, drinking water and medical aid should be set up immediately.', true, 'meets the urgent needs of the affected people, so it follows.'],
      ['The district collector should be suspended.', false, 'blames an officer for a natural disaster without any inquiry, so it does not follow.'],
    ],
  },
  {
    statement: 'The number of tourists visiting a historic monument has fallen over the last few years.',
    courses: [
      ['The monument should be closed to the public.', false, 'makes the problem worse, so it does not follow.'],
      ['The tourism department should improve facilities and promote the monument.', true, 'tries to bring tourists back, so it follows.'],
    ],
  },
  {
    statement: "The only ATM in a village frequently runs out of cash.",
    courses: [
      ['Villagers should be told to stop using the ATM.', false, 'gives up on the service, so it does not follow.'],
      ['The bank should refill the ATM more often.', true, 'directly solves the problem, so it follows.'],
    ],
  },
  {
    statement: 'A factory is releasing untreated waste into a river.',
    courses: [
      ['All the factories in the state should be closed.', false, 'punishes every factory for the fault of one, so it does not follow.'],
      ['The pollution control board should inspect the factory and order it to treat its waste, with penalties if it does not.', true, 'targets the polluter within the law, so it follows.'],
    ],
  },
  {
    statement: 'A child has gone missing in a crowded fair.',
    courses: [
      ['The police should alert all exits and make announcements on the public address system.', true, 'is the quickest way to find the child, so it follows.'],
      ['Fairs should be banned in the town.', false, 'is an overreaction that does not help find the child, so it does not follow.'],
    ],
  },
]

/** Medium: both courses sound reasonable; the wrong one is impractical, too harsh, or ignores the real problem. */
const MEDIUM: Item[] = [
  {
    statement: 'Many farmers in a district are in distress because of repeated crop failure and mounting debt.',
    courses: [
      ['The government should provide immediate financial relief and restructure their loans.', true, 'eases the immediate distress, so it follows.'],
      ['Farmers should be helped to adopt crop insurance and better irrigation to reduce future risk.', true, 'reduces the chance of the problem recurring, so it follows.'],
    ],
  },
  {
    statement: 'Air pollution in a city has reached hazardous levels.',
    courses: [
      ['All vehicles should be banned in the city permanently.', false, 'is impractical — the city cannot function without transport — so it does not follow.'],
      ['Construction and open burning should be restricted for now, and public transport encouraged.', true, 'cuts major sources of pollution in a practical way, so it follows.'],
    ],
  },
  {
    statement: 'Teachers in many government schools of a district are frequently absent.',
    courses: [
      ['Attendance should be monitored and action taken against habitual absentees.', true, 'targets the teachers at fault, so it follows.'],
      ['The salaries of all teachers in the district should be cut.', false, 'punishes regular teachers along with absentees, so it does not follow.'],
    ],
  },
  {
    statement: 'A large number of engineering graduates are unable to find jobs.',
    courses: [
      ['All engineering colleges should be closed.', false, 'is extreme and would also cut the supply of needed engineers, so it does not follow.'],
      ['Courses should be updated to match industry needs, with compulsory internships.', true, 'makes graduates more employable, so it follows.'],
    ],
  },
  {
    statement: 'A bank has found that many of its loans to small businesses have turned bad.',
    courses: [
      ['The bank should stop lending to small businesses altogether.', false, 'is an overreaction that shuts out good borrowers too, so it does not follow.'],
      ['The bank should tighten its checks before lending and monitor loans more closely.', true, 'tackles the reason loans are going bad, so it follows.'],
    ],
  },
  {
    statement: 'Reports say that a popular brand of cough syrup may contain harmful substances.',
    courses: [
      ['Sale of the syrup should be suspended until samples are tested.', true, 'protects the public while the facts are checked, so it follows.'],
      ["The manufacturer's licence should be cancelled immediately, without any testing.", false, 'acts on reports alone, without inquiry, so it does not follow.'],
    ],
  },
  {
    statement: 'Cases of fraud through fake phone calls claiming to be from banks are rising.',
    courses: [
      ['Banks and the police should run awareness campaigns about such calls.', true, 'helps people avoid being cheated, so it follows.'],
      ['Cyber crime cells should be strengthened to trace and act against fraudsters quickly.', true, 'goes after the people committing the fraud, so it follows.'],
    ],
  },
  {
    statement: 'A lake in a city is shrinking because of illegal encroachments along its banks.',
    courses: [
      ['The encroachments should be identified and removed as per law.', true, 'stops the cause of the shrinking within the law, so it follows.'],
      ['The lake should be filled up and the land used for housing.', false, 'destroys the lake instead of saving it, so it does not follow.'],
    ],
  },
  {
    statement: 'A district hospital has too few doctors, and patients wait for hours.',
    courses: [
      ['The hospital should be shut down.', false, 'leaves patients with no care at all, so it does not follow.'],
      ['Doctors should be posted temporarily from nearby hospitals while the vacancies are filled.', true, 'eases the shortage now and fixes it later, so it follows.'],
    ],
  },
  {
    statement: 'Most shops in a crowded market have no fire-safety equipment; a fire broke out there last week.',
    courses: [
      ['The fire department should inspect the shops and make safety equipment compulsory within a deadline.', true, 'reduces the fire risk in a fair, practical way, so it follows.'],
      ['All the shops in the market should be demolished.', false, 'is far too harsh and destroys livelihoods, so it does not follow.'],
    ],
  },
  {
    statement: 'Last year a huge crowd at a temple festival nearly caused a stampede.',
    courses: [
      ['Entry this year should be regulated with queues, barricades and time slots.', true, 'manages the crowd safely, so it follows.'],
      ['The festival should be banned forever.', false, 'is an extreme reaction when the crowd can be managed, so it does not follow.'],
    ],
  },
  {
    statement: 'Many students drop out of college in the first year because of financial problems.',
    courses: [
      ['Scholarships and education-loan schemes should be expanded.', true, 'removes the financial barrier, so it follows.'],
      ['Fees should be doubled so that only serious students join.', false, 'makes the financial problem worse, so it does not follow.'],
    ],
  },
  {
    statement: "Exports of a state's handicrafts have fallen because of poor marketing.",
    courses: [
      ['Artisans should be encouraged to give up their craft and take up other jobs.', false, 'abandons the craft instead of fixing the marketing problem, so it does not follow.'],
      ['The government should help artisans sell online and take part in trade fairs.', true, 'tackles the marketing problem directly, so it follows.'],
    ],
  },
  {
    statement: 'Touts are buying up train tickets and selling them at inflated prices.',
    courses: [
      ['Identity checks should be made compulsory, and action taken against touts.', true, 'targets the touts and makes their trade harder, so it follows.'],
      ['The railways should stop selling tickets online.', false, 'inconveniences genuine passengers and does not stop touts, so it does not follow.'],
    ],
  },
  {
    statement: 'Accidents involving two-wheelers on wet roads rise sharply every monsoon.',
    courses: [
      ['Campaigns on safe riding in the rain should be run before the monsoon.', true, 'makes riders more careful, so it follows.'],
      ['Two-wheelers should be banned during the monsoon.', false, 'is impractical for millions who depend on them, so it does not follow.'],
    ],
  },
  {
    statement: 'The prices of pulses have risen suddenly.',
    courses: [
      ['The government should release stocks from its buffer and allow more imports.', true, 'increases supply, which brings prices down, so it follows.'],
      ['The government should act against traders hoarding pulses.', true, 'releases hoarded stock into the market, so it follows.'],
    ],
  },
  {
    statement: 'Employees of a company complain of stress because of very long working hours.',
    courses: [
      ['The company should review workloads and set reasonable working hours.', true, 'deals with the cause of the stress, so it follows.'],
      ['The company should dismiss the employees who complain.', false, 'punishes people for raising a genuine problem, so it does not follow.'],
    ],
  },
  {
    statement: "The national cricket team has lost a home series.",
    courses: [
      ['All the players should be banned for life.', false, 'is an absurd punishment for losing a series, so it does not follow.'],
      ['The cricket board should be dissolved.', false, 'is extreme and does not improve performance, so it does not follow.'],
    ],
  },
  {
    statement: 'A few employees have complained about the taste of food in the office canteen.',
    courses: [
      ['The canteen should be closed permanently.', false, 'is out of proportion to a few complaints about taste, so it does not follow.'],
      ['The canteen contractor should be arrested.', false, 'treats a matter of taste as a crime, so it does not follow.'],
    ],
  },
]

/** Medium also includes these three-course questions (the earlier Hard set). */
const SHORT_HARD: Item[] = [
  {
    statement: 'Cases of a contagious viral fever are rising rapidly in a city.',
    courses: [
      ['Hospitals should set up isolation wards and stock up on medicines.', true, 'prepares the health system and limits spread, so it follows.'],
      ['People should be advised to avoid crowds and maintain hygiene.', true, 'slows the spread of infection, so it follows.'],
      ['The city should be sealed and nobody allowed to leave for a year.', false, 'is extreme and impractical, so it does not follow.'],
    ],
  },
  {
    statement: 'Many customers of a bank have lost money after clicking on phishing links.',
    courses: [
      ['The bank should send regular alerts warning customers about phishing.', true, 'prevents more customers from being cheated, so it follows.'],
      ['The bank should stop all online banking.', false, 'punishes all customers and is impractical, so it does not follow.'],
      ["Customers should be compensated after inquiry if the bank's systems were at fault.", true, 'is fair and based on inquiry, so it follows.'],
    ],
  },
  {
    statement: 'The groundwater level in a district is falling sharply.',
    courses: [
      ['Rainwater harvesting should be made compulsory for new buildings.', true, 'helps recharge groundwater, so it follows.'],
      ['Farmers should be encouraged to use drip irrigation and less water-intensive crops.', true, 'cuts the largest use of groundwater, so it follows.'],
      ['Drilling of new borewells should be regulated.', true, 'controls over-extraction, so it follows.'],
    ],
  },
  {
    statement: 'The building of a municipal school is in a dangerous, dilapidated condition.',
    courses: [
      ['Students should be shifted to a safe building for the time being.', true, 'protects the children immediately, so it follows.'],
      ['The school should be closed and students told to stay at home permanently.', false, 'ends their education instead of solving the problem, so it does not follow.'],
      ['The building should be repaired or rebuilt.', true, 'solves the problem for good, so it follows.'],
    ],
  },
  {
    statement: "Complaints say that the benefits of a government welfare scheme are not reaching the people they are meant for.",
    courses: [
      ['The scheme should be scrapped.', false, 'punishes the genuine beneficiaries, so it does not follow.'],
      ["Benefits should be transferred directly to beneficiaries' bank accounts.", true, 'cuts out middlemen where leakage happens, so it follows.'],
      ['An audit should be conducted to find where the leakage is happening.', true, 'identifies the cause so it can be fixed, so it follows.'],
    ],
  },
  {
    statement: 'There has been a sudden rise in thefts in a residential colony.',
    courses: [
      ['All residents should move out of the colony.', false, 'is impractical and absurd, so it does not follow.'],
      ['The police should increase night patrolling in the area.', true, 'deters thieves directly, so it follows.'],
      ['Residents should stop going out after dark.', false, 'restricts residents instead of tackling the thieves, so it does not follow.'],
    ],
  },
  {
    statement: 'The online platform for a national recruitment exam crashed midway, affecting thousands of candidates.',
    courses: [
      ['Online exams should be banned forever.', false, 'is an overreaction to one failure, so it does not follow.'],
      ['All the affected candidates should be declared passed.', false, 'is unfair and defeats the purpose of the exam, so it does not follow.'],
      ['The exam should be rescheduled for the affected candidates and the failure investigated.', true, 'is fair to candidates and prevents a repeat, so it follows.'],
    ],
  },
  {
    statement: 'The weather department has forecast a severe heat wave for the coming week.',
    courses: [
      ['Authorities should issue advisories and keep hospitals ready for heatstroke cases.', true, 'prepares people and hospitals for the heat wave, so it follows.'],
      ['All offices and factories should be shut for the entire summer.', false, 'is far out of proportion to a one-week heat wave, so it does not follow.'],
      ['People should be advised to stay indoors for the whole month.', false, 'is impractical and goes beyond the forecast week, so it does not follow.'],
    ],
  },
  {
    statement: "A famous singer's open-air concert was cancelled because of heavy rain.",
    courses: [
      ['The organisers should be arrested.', false, 'treats a weather cancellation as a crime, so it does not follow.'],
      ['Concerts should be banned in the city.', false, 'is an absurd overreaction, so it does not follow.'],
      ['The weather department should be penalised.', false, 'blames the department for the rain, so it does not follow.'],
    ],
  },
  {
    statement: 'City roads are full of potholes after the monsoon.',
    courses: [
      ['All vehicles should be kept off the roads until repairs are complete.', false, 'is impractical, so it does not follow.'],
      ['The municipality should repair the potholes on priority.', true, 'directly solves the problem, so it follows.'],
      ['Contractors whose roads failed within the warranty period should repair them at their own cost.', true, 'fixes responsibility and saves public money, so it follows.'],
    ],
  },
  {
    statement: 'A large advertisement hoarding collapsed during a storm, injuring several people.',
    courses: [
      ['All hoardings in the city should be inspected for structural safety.', true, 'prevents a repeat elsewhere, so it follows.'],
      ['The agency responsible for the hoarding should be identified and action taken.', true, 'fixes responsibility, so it follows.'],
      ['All advertising in the city should be banned.', false, 'is an overreaction — the problem is safety, not advertising — so it does not follow.'],
    ],
  },
  {
    statement: 'Drug addiction among young people in a state is rising alarmingly.',
    courses: [
      ['The police should crack down on drug-supply networks.', true, 'cuts the supply of drugs, so it follows.'],
      ['Rehabilitation centres should be set up for addicts.', true, 'helps those already addicted, so it follows.'],
      ['Awareness programmes should be run in schools and colleges.', true, 'prevents new addiction, so it follows.'],
    ],
  },
  {
    statement: "Many buyers of a company's new smartphone model have complained that its battery overheats.",
    courses: [
      ['The company should stop making smartphones.', false, 'is extreme — the problem is one model — so it does not follow.'],
      ['The company should recall the affected units and investigate the defect.', true, 'protects customers and finds the cause, so it follows.'],
      ['The company should blame customers for misusing the phone.', false, 'ignores a genuine safety problem, so it does not follow.'],
    ],
  },
  {
    statement: 'Unemployment among young people in rural areas is rising.',
    courses: [
      ['Skill-training centres should be set up in rural areas.', true, 'makes young people employable, so it follows.'],
      ['All rural youth should be given government jobs.', false, 'is impractical, so it does not follow.'],
      ['Small industries and food-processing units in rural areas should be given incentives.', true, 'creates jobs where the youth live, so it follows.'],
    ],
  },
  {
    statement: 'A student scored low marks in one unit test.',
    courses: [
      ['The student should be expelled from school.', false, 'is a harsh punishment for one test, so it does not follow.'],
      ["The student's parents should be fined.", false, 'punishes the parents for no reason, so it does not follow.'],
      ['The class teacher should be transferred.', false, 'blames the teacher for one student’s single result, so it does not follow.'],
    ],
  },
  {
    statement: 'A passenger train derailed, injuring many passengers.',
    courses: [
      ['All trains in the country should be stopped for a month.', false, 'is impractical and out of proportion, so it does not follow.'],
      ['The driver should be jailed immediately, without any inquiry.', false, 'fixes blame before any inquiry, so it does not follow.'],
      ['An inquiry should be ordered, and medical help and relief given to the injured.', true, 'helps the victims and finds the cause, so it follows.'],
    ],
  },
  {
    statement: 'Illegal sand mining is damaging a river bed in a district.',
    courses: [
      ['Authorities should seize the equipment and take legal action against the illegal miners.', true, 'stops the illegal activity at its source, so it follows.'],
      ['All construction work in the state should be stopped.', false, 'punishes the whole state for illegal mining in one district, so it does not follow.'],
      ['The river should be fenced off completely along its length.', false, 'is impractical, so it does not follow.'],
    ],
  },
  {
    statement: 'The prices of edible oils have been rising sharply.',
    courses: [
      ['People should be told to stop cooking with oil.', false, 'is impractical advice, so it does not follow.'],
      ['The government should reduce the import duty on edible oils.', true, 'makes imported oil cheaper and increases supply, so it follows.'],
      ['Farmers should be encouraged to grow more oilseeds.', true, 'raises domestic supply over time, so it follows.'],
    ],
  },
]

const BANK: Record<Level, Item[]> = { easy: EASY, medium: [...MEDIUM, ...SHORT_HARD], hard: HARD }

export const COA_BANK_SIZE: Record<CoaDifficulty, number> = { easy: EASY.length, medium: MEDIUM.length + SHORT_HARD.length, hard: HARD.length, mixed: EASY.length + MEDIUM.length + SHORT_HARD.length + HARD.length }

const HINTS = [
  'A course of action follows if it is practical and solves or reduces the problem.',
  'Extreme steps — ban, shut down, dismiss everyone, forever — usually do not follow.',
  'Punishing people without an inquiry, or punishing the innocent with the guilty, does not follow.',
  'Judge each course on its own; both a short-term relief and a long-term fix can follow.',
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
  if (names.length === 0) return 'If none follows'
  if (names.length === 3) return 'If all follow'
  if (names.length === 1) return `If only ${names[0]} follows`
  return `If only ${names[0]} and ${names[1]} follow`
}

const THREE_ORDER = [1, 2, 4, 3, 5, 6, 7, 0]

function conclusion(follows: number[], n: number): string {
  const names = follows.map((i) => `course of action ${ROMAN[i]}`)
  if (follows.length === 0) return n === 2 ? 'Hence, neither course of action follows.' : 'Hence, none of the courses of action follows.'
  if (follows.length === n) return n === 2 ? 'Hence, both courses of action follow.' : 'Hence, all three courses of action follow.'
  if (follows.length === 1) return `Hence, only ${names[0]} follows.`
  return `Hence, only ${names[0]} and ${names[1]} follow.`
}

function toQuestion(item: Item, level: Level, n: number): MCQQuestion {
  const follows = item.courses.map((c, i) => (c[1] ? i : -1)).filter((i) => i >= 0)
  let options: string[]
  let answer: string
  if (item.courses.length === 2) {
    answer = follows.length === 2 ? COA_TWO_OPTIONS[4] : follows.length === 0 ? COA_TWO_OPTIONS[3] : COA_TWO_OPTIONS[follows[0]]
    options = [...COA_TWO_OPTIONS]
  } else {
    const mask = follows.reduce((m, i) => m | (1 << i), 0)
    const picked = new Set([mask, ...shuffle(THREE_ORDER.filter((m) => m !== mask)).slice(0, 4)])
    answer = threeAnswer(mask)
    options = THREE_ORDER.filter((m) => picked.has(m)).map(threeAnswer)
  }
  const labelled = options.map((o, i) => `(${'abcde'[i]}) ${o}`)
  const correct = labelled[options.indexOf(answer)]
  const lines = item.courses.map((c, i) => `${ROMAN[i]}. ${c[0]}`).join('\n')
  const whys = item.courses.map((c, i) => `Course of action ${ROMAN[i]} ${c[2]}`).join('\n\n')

  return {
    id: `coa-${level}-${n}-${Math.random().toString(36).slice(2, 8)}`,
    instruction: 'Which course(s) of action follow?',
    term: `Statement: ${item.statement}\n\nCourses of action:\n${lines}`,
    termSmall: true,
    termLeft: true,
    noPronounce: true,
    correctMeaning: correct,
    options: labelled,
    hint: HINTS[Math.floor(Math.random() * HINTS.length)],
    explanation: `Answer: ${correct}\n\n${whys}\n\n${conclusion(follows, item.courses.length)}`,
  }
}

export function generateCourseOfActionQuestions(difficulty: CoaDifficulty, count: number): MCQQuestion[] {
  const pool: { item: Item; level: Level }[] =
    difficulty === 'mixed'
      ? (['easy', 'medium', 'hard'] as Level[]).flatMap((level) => BANK[level].map((item) => ({ item, level })))
      : BANK[difficulty].map((item) => ({ item, level: difficulty }))
  return shuffle(pool)
    .slice(0, count)
    .map(({ item, level }, i) => toQuestion(item, level, i))
}
