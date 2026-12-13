import type { MCQQuestion } from './generators'
import { HARD } from './statementHard/arguments'

/**
 * Statement & Arguments (a Mains-level Reasoning topic): a policy question followed by two or three arguments, and the player
 * decides which arguments are strong. Hand-written bank: each argument carries its verdict and the reason, written to complete
 * the sentence "Argument I …" so the review reads like an exam solution.
 */

export type ArgumentsDifficulty = 'easy' | 'medium' | 'hard' | 'mixed'
type Level = Exclude<ArgumentsDifficulty, 'mixed'>

/** [argument text, is it strong, why — completes "Argument I …"] */
export type Arg = [string, boolean, string]
export interface Item {
  statement: string
  args: Arg[]
}

const ROMAN = ['I', 'II', 'III']

/** The five answers used for every two-argument question, in exam order. */
export const TWO_ARG_OPTIONS = [
  'If only argument I is strong',
  'If only argument II is strong',
  'If either argument I or II is strong',
  'If neither argument I nor II is strong',
  'If both arguments I and II are strong',
] as const

/** Easy: two arguments, one of them plainly weak (habit, imitation, extreme, opinion) or plainly strong. */
const EASY: Item[] = [
  {
    statement: 'Should schools be allowed to enforce strict attendance requirements for students?',
    args: [
      ['Yes. Enforcing attendance requirements helps improve discipline, ensures regular participation in classroom activities and increases the chances of better academic performance.', true, 'supports strict attendance with practical benefits — discipline, regular engagement and better results. It is clear, relevant and tied to the objective of education, so it is strong.'],
      ["No. Attendance requirements restrict students' freedom to decide when they want to attend classes and may reduce their ability to manage their own schedules.", false, 'opposes attendance rules only on the basis of personal freedom. It ignores the purpose of the policy and offers no other way to ensure effective learning, so it is weak.'],
    ],
  },
  {
    statement: 'Should the use of plastic carry bags be banned completely in India?',
    args: [
      ['Yes. Plastic bags choke drains, harm animals that swallow them and stay in the soil for hundreds of years.', true, 'gives concrete, serious environmental harms that a ban directly addresses, so it is strong.'],
      ['No. People are used to carrying plastic bags and will find it difficult to change.', false, 'rests only on habit. Habits can change, and inconvenience is not a reason to keep something harmful, so it is weak.'],
    ],
  },
  {
    statement: 'Should the retirement age of government employees be raised to 65 years?',
    args: [
      ['Yes. Many other countries have already raised their retirement age.', false, 'only imitates other countries without showing why the change suits India, so it is weak.'],
      ['No. It will block promotions and reduce job openings for young people for several years.', true, 'points to a direct and significant consequence of the decision for employment and career growth, so it is strong.'],
    ],
  },
  {
    statement: 'Should mobile phones be banned inside examination halls?',
    args: [
      ['Yes. Mobile phones can easily be used to copy answers or share the question paper.', true, 'names a real threat to the fairness of the exam that the ban removes, so it is strong.'],
      ['No. Students need their phones to check the time during the exam.', false, 'gives a trivial reason — a clock or a watch serves the same purpose — so it is weak.'],
    ],
  },
  {
    statement: 'Should India stop importing crude oil altogether?',
    args: [
      ['Yes. All imported goods are bad for the economy.', false, "is a sweeping generalisation ('all imported goods') with no reasoning behind it, so it is weak."],
      ['No. Domestic production meets only a small part of demand; transport and industry would come to a halt without imports.', true, 'is backed by a practical fact and shows a serious consequence of the proposal, so it is strong.'],
    ],
  },
  {
    statement: 'Should grace marks be given to all students who fail by a small margin?',
    args: [
      ['Yes. Every student deserves to pass.', false, 'is an emotional opinion with no reason; passing must be earned against a standard, so it is weak.'],
      ['No. Grace marks lower academic standards and reward students who have not reached the required level.', true, 'shows a real harm to the purpose of examinations, so it is strong.'],
    ],
  },
  {
    statement: 'Should cricket be declared the national game of India?',
    args: [
      ['Yes. India has won the Cricket World Cup.', false, 'treats a sporting win as a reason for national status; winning a tournament does not make a game national, so it is weak.'],
      ['No. Cricket matches take too long to finish.', false, 'is a trivial point about match length that has nothing to do with a national game, so it is weak.'],
    ],
  },
  {
    statement: 'Should all shops in cities be allowed to remain open 24 hours a day?',
    args: [
      ['Yes. Shop owners in big cities like the idea.', false, 'reflects only the liking of one group, not a benefit or need, so it is weak.'],
      ['No. People will become lazy if shops are always open.', false, 'is an unfounded assumption; there is no link between shop timings and laziness, so it is weak.'],
    ],
  },
  {
    statement: 'Should wearing helmets be made compulsory for all two-wheeler riders?',
    args: [
      ['Yes. Helmets greatly reduce the risk of fatal head injuries in accidents.', true, 'is a well-established fact directly tied to saving lives, so it is strong.'],
      ["No. It is the rider's own life, so the choice should be left to the rider.", false, 'argues only on personal freedom and ignores that road deaths affect families and public resources, so it is weak.'],
    ],
  },
  {
    statement: 'Should the government provide free electricity to farmers?',
    args: [
      ['Yes. It lowers the cost of irrigation and supports the income of farmers.', true, 'shows a direct benefit to a large, economically important group, so it is strong.'],
      ['No. It strains state finances and encourages wasteful use of electricity and groundwater.', true, 'points to serious fiscal and environmental costs of the policy, so it is strong.'],
    ],
  },
  {
    statement: 'Should every village have a cinema hall?',
    args: [
      ['Yes. Villagers also love watching films.', false, 'is about liking, not need; it gives no reason for public priority, so it is weak.'],
      ['No. Villages first need schools, health centres and roads, which deserve the money more.', true, 'sets the right priority for limited resources, so it is strong.'],
    ],
  },
  {
    statement: 'Should online classes replace classroom teaching entirely?',
    args: [
      ['Yes. Online learning is modern.', false, "calls online learning 'modern' without saying why it is better, so it is weak."],
      ['No. Many students do not have devices or a reliable internet connection and would be shut out of education.', true, 'shows a large group would lose access to learning, a serious consequence, so it is strong.'],
    ],
  },
  {
    statement: 'Should higher education be made free for all students?',
    args: [
      ['Yes. It would allow poor but talented students to study further.', true, 'shows a clear social benefit — access to education for the deserving — so it is strong.'],
      ['No. It would place a huge burden on the exchequer and cut funds available for primary education.', true, 'points to a real cost and a trade-off with an even more basic need, so it is strong.'],
    ],
  },
  {
    statement: 'Should the number of public holidays be reduced?',
    args: [
      ['Yes. Too many holidays hamper productivity and delay public services.', true, 'gives a relevant, significant reason connected to work and services, so it is strong.'],
      ['No. Employees will be unhappy.', false, 'is about a feeling of one group; unhappiness alone is not a reason against a beneficial change, so it is weak.'],
    ],
  },
  {
    statement: 'Should all newspapers be published only in digital form?',
    args: [
      ['Yes. It will save huge amounts of paper and reduce the cutting of trees.', true, 'gives a real environmental benefit linked to the change, so it is strong.'],
      ['No. Many readers, especially the elderly and people in rural areas, do not have internet access.', true, 'shows a large section of readers would lose access to news, so it is strong.'],
    ],
  },
  {
    statement: 'Should school examinations be abolished?',
    args: [
      ['Yes. Students feel stressed during examinations.', false, 'names a problem that can be managed by reforming exams; abolishing them is far too drastic a remedy, so it is weak.'],
      ['No. There would then be no objective way to judge what students have learnt.', true, 'shows the loss of the very purpose examinations serve, so it is strong.'],
    ],
  },
  {
    statement: 'Should a third language be made compulsory in all schools?',
    args: [
      ["Yes. My neighbour's children have learnt three languages.", false, 'is a personal example, not a general reason, so it is weak.'],
      ['No. All children hate learning languages.', false, "is a sweeping generalisation ('all children hate'), so it is weak."],
    ],
  },
  {
    statement: 'Should smoking in public places be banned?',
    args: [
      ['Yes. Passive smoking seriously harms the health of non-smokers.', true, 'is a proven fact about harm to others, exactly what a public ban addresses, so it is strong.'],
      ['No. Cigarette companies will earn less.', false, 'puts the profit of a few companies above public health, so it is weak.'],
    ],
  },
]

/** Medium: two arguments that both sound reasonable — the weak one hides an assumption, an imitation or a slogan. */
const MEDIUM: Item[] = [
  {
    statement: 'Should the government ban the sale of firecrackers during festivals?',
    args: [
      ['Yes. Firecrackers sharply worsen air pollution at a time when air quality is already very poor.', true, 'gives a serious, well-documented health and environmental reason, so it is strong.'],
      ['No. Thousands of small manufacturers and workers depend on this seasonal trade for their livelihood.', true, 'shows a real economic consequence for a large group, so it is strong.'],
    ],
  },
  {
    statement: 'Should India adopt a two-party system of democracy?',
    args: [
      ['Yes. It works well in the USA.', false, 'imitates another country without showing that the conditions are the same in India, so it is weak.'],
      ['No. In a country as diverse as India it would leave regional and minority views unrepresented.', true, 'is directly relevant to how democracy works in India and points to a serious drawback, so it is strong.'],
    ],
  },
  {
    statement: 'Should private vehicles be banned from city centres on weekdays?',
    args: [
      ['Yes. It would reduce traffic congestion and pollution in the busiest parts of the city.', true, 'gives a direct, significant benefit of the proposal, so it is strong.'],
      ['No. Public transport in most cities cannot yet carry all the extra commuters.', true, 'points to a practical problem that would make the ban unworkable today, so it is strong.'],
    ],
  },
  {
    statement: 'Should all government jobs be filled only through interviews, without written tests?',
    args: [
      ['Yes. Interviews judge a candidate better than any written test.', false, "is an unproven claim ('better than any') and ignores what written tests measure, so it is weak."],
      ['No. Selection by interview alone greatly increases the scope for bias and favouritism.', true, 'points to a real risk to fair recruitment, so it is strong.'],
    ],
  },
  {
    statement: 'Should farm loans be waived by the government every year?',
    args: [
      ['Yes. Farmers are the backbone of the nation.', false, 'is a slogan; it does not explain why yearly waivers are the right help, so it is weak.'],
      ['No. Regular waivers destroy the habit of repaying loans and put a heavy strain on banks.', true, 'shows a serious long-term consequence for credit discipline and the banking system, so it is strong.'],
    ],
  },
  {
    statement: 'Should companies be forced by law to give half of their profits to charity?',
    args: [
      ['Yes. Rich companies should help society.', false, 'is a vague moral opinion; it does not justify forcing exactly half of all profits, so it is weak.'],
      ['No. The government already earns enough tax from companies.', false, "rests on an assumption ('enough tax') and does not address the proposal itself, so it is weak."],
    ],
  },
  {
    statement: 'Should the minimum age for a car driving licence be reduced to 16 years?',
    args: [
      ['Yes. Teenagers are mature enough nowadays.', false, 'is an unproven assumption about all teenagers, so it is weak.'],
      ['No. Younger drivers lack judgement and experience, which raises the risk of accidents.', true, 'points to road safety, a direct and serious consequence, so it is strong.'],
    ],
  },
  {
    statement: 'Should automation be encouraged in the banking sector?',
    args: [
      ['Yes. Automation speeds up services and reduces human errors.', true, 'gives clear, relevant benefits for customers and banks, so it is strong.'],
      ['No. Machines can never be trusted.', false, "is an extreme statement ('never') with no support, so it is weak."],
    ],
  },
  {
    statement: "Should the 'one nation, one election' system be adopted in India?",
    args: [
      ['Yes. It would cut the huge cost of frequent elections and the repeated pause in governance during election periods.', true, 'gives two concrete and significant benefits, so it is strong.'],
      ['No. The idea has been suggested by only a few politicians.', false, 'attacks the source of the idea, not its merits, so it is weak.'],
    ],
  },
  {
    statement: 'Should social media platforms be required to verify the identity of every user?',
    args: [
      ['Yes. It would reduce fake accounts, trolling and the spread of misinformation.', true, 'gives a relevant and significant benefit, so it is strong.'],
      ['No. It threatens the privacy of users and could discourage whistle-blowers from speaking out.', true, 'raises a serious, genuine risk of the policy, so it is strong.'],
    ],
  },
  {
    statement: 'Should tourism be banned in ecologically fragile hill regions?',
    args: [
      ['Yes. Tourists leave litter behind.', false, 'names a problem that calls for regulation, not a total ban; the remedy is too drastic, so it is weak.'],
      ['No. Tourism is the main source of livelihood for the local people there.', true, 'shows a serious consequence for those most affected, so it is strong.'],
    ],
  },
  {
    statement: "Should teachers' salaries be linked to their students' examination results?",
    args: [
      ['Yes. That is how it should be.', false, 'only repeats the statement without any reason, so it is weak.'],
      ['No. Teachers in poorer schools would be paid less for results shaped by factors beyond their control.', true, 'shows a real unfairness the policy would create, so it is strong.'],
    ],
  },
  {
    statement: 'Should the government stop the subsidy on cooking gas (LPG)?',
    args: [
      ['Yes. All subsidies are bad for the economy.', false, "is a sweeping generalisation ('all subsidies'), so it is weak."],
      ['No. LPG prices are already very high in Europe.', false, 'compares with Europe, which is irrelevant to Indian households, so it is weak.'],
    ],
  },
  {
    statement: 'Should coaching centres be regulated by the government?',
    args: [
      ['Yes. Many coaching centres charge exorbitant fees and run in unsafe, overcrowded buildings.', true, 'points to real harms to students that regulation can address, so it is strong.'],
      ['No. Regulation will only add more paperwork.', false, 'treats paperwork as a reason to leave student safety unaddressed, so it is weak.'],
    ],
  },
  {
    statement: 'Should India bid to host the Olympic Games?',
    args: [
      ['Yes. It would boost infrastructure, tourism and India’s global standing.', true, 'gives several significant benefits, so it is strong.'],
      ['No. The huge cost has left many past host cities with long-term debt.', true, 'is backed by past experience and warns of a serious risk, so it is strong.'],
    ],
  },
  {
    statement: 'Should foreign universities be allowed to open campuses in India?',
    args: [
      ['Yes. Indian students could get a global-quality education without the cost of going abroad.', true, 'shows a direct, significant benefit to students, so it is strong.'],
      ['No. Indian students will start disliking Indian universities.', false, 'is a baseless assumption about how students will feel, so it is weak.'],
    ],
  },
  {
    statement: 'Should work from home be made a legal right for all employees?',
    args: [
      ['Yes. Everyone prefers working from home.', false, "is an over-generalisation ('everyone prefers'), so it is weak."],
      ['No. Many jobs, such as those in hospitals, factories and bank branches, cannot be done remotely.', true, 'shows the proposal cannot apply to all employees, a practical flaw, so it is strong.'],
    ],
  },
  {
    statement: 'Should voting be made compulsory in India?',
    args: [
      ['Yes. Voting is compulsory in Australia.', false, 'imitates another country without any reasoning of its own, so it is weak.'],
      ['No. People will then boycott elections in protest.', false, 'is an unfounded prediction about how people will react, so it is weak.'],
    ],
  },
]

/** Medium also includes these three-argument questions (the earlier Hard set). */
const SHORT_HARD: Item[] = [
  {
    statement: 'Should the government privatise all public sector banks?',
    args: [
      ['Yes. Private banks are generally more efficient and customer-friendly.', true, 'gives a relevant, widely accepted benefit of privatisation, so it is strong.'],
      ['No. Privatised banks may neglect rural and priority-sector lending.', true, 'points to a serious risk to financial inclusion, so it is strong.'],
      ['No. Public sector banks have existed for decades.', false, 'relies only on tradition; age is no reason to keep a system unchanged, so it is weak.'],
    ],
  },
  {
    statement: 'Should all public libraries be shut down since information is now available online?',
    args: [
      ['No. Many people cannot afford internet or devices and depend on libraries for reading and study.', true, 'shows a large group would lose access to knowledge, so it is strong.'],
      ['Yes. Nobody reads books these days.', false, "is a sweeping and false generalisation ('nobody'), so it is weak."],
      ['Yes. Libraries are old-fashioned.', false, 'calls libraries old-fashioned without showing any harm in keeping them, so it is weak.'],
    ],
  },
  {
    statement: 'Should the school week be reduced to four days?',
    args: [
      ['Yes. Students would get one more day to play.', false, 'gives a minor benefit that does not outweigh the purpose of schooling, so it is weak.'],
      ['No. The syllabus cannot be completed in fewer days without overloading students.', true, 'points to a direct, practical problem with the proposal, so it is strong.'],
      ['Yes. Many offices already have a five-day week.', false, 'compares schools with offices, which is irrelevant, so it is weak.'],
    ],
  },
  {
    statement: 'Should yoga be made compulsory in all schools?',
    args: [
      ['Yes. Yoga is an ancient Indian tradition.', false, 'relies only on tradition, not on any benefit, so it is weak.'],
      ['No. Students will not like it.', false, 'assumes how students will feel without any basis, so it is weak.'],
      ['Yes. Regular yoga improves fitness and concentration and helps tackle rising lifestyle disorders among children.', true, 'gives clear, significant health and learning benefits, so it is strong.'],
    ],
  },
  {
    statement: 'Should GST on essential medicines be removed?',
    args: [
      ['Yes. It would make essential medicines more affordable for poor patients.', true, 'shows a direct benefit on a matter of public health, so it is strong.'],
      ['No. Pharmacy owners would earn less.', false, 'is factually unsound and puts the profit of a few above patients, so it is weak.'],
      ['No. The revenue loss would reduce the money available for public health programmes themselves.', true, 'points to a real trade-off within the same objective, so it is strong.'],
    ],
  },
  {
    statement: 'Should all recruitment examinations be conducted only online?',
    args: [
      ['Yes. Everything is going digital now.', false, 'follows a trend without giving a reason, so it is weak.'],
      ['Yes. Online exams save paper and give faster, error-free results.', true, 'gives concrete, relevant benefits, so it is strong.'],
      ['No. Candidates in remote areas lack stable internet and power, which would make the process unfair to them.', true, 'shows a serious fairness problem, so it is strong.'],
    ],
  },
  {
    statement: 'Should the government impose a heavy tax on sugary soft drinks?',
    args: [
      ['Yes. It would discourage consumption and help curb obesity and diabetes.', true, 'links the tax to a significant public-health goal, so it is strong.'],
      ['Yes. The revenue raised could fund public health programmes.', true, 'gives a further, relevant benefit, so it is strong.'],
      ['No. Such a tax hits low-income consumers the hardest.', true, 'points to a real burden on the poor, so it is strong.'],
    ],
  },
  {
    statement: 'Should all government buildings across the country be painted in a single colour?',
    args: [
      ['Yes. It would look uniform.', false, 'is about appearance only and gives no real benefit, so it is weak.'],
      ['No. People like variety.', false, 'is a matter of taste and gives no real harm, so it is weak.'],
      ['Yes. Some countries use a single colour for official buildings.', false, 'only imitates other countries, so it is weak.'],
    ],
  },
  {
    statement: 'Should India ban the export of food grains completely?',
    args: [
      ["No. A total ban would hurt farmers' incomes and India's reliability as a trade partner.", true, 'shows significant economic consequences of the ban, so it is strong.'],
      ['Yes. Indians should get to eat first.', false, 'is emotional; grains are exported from surplus, so it does not show any need for a ban, and it is weak.'],
      ['No. Foreign countries will get angry.', false, 'is a vague worry about feelings rather than a concrete consequence, so it is weak.'],
    ],
  },
  {
    statement: 'Should students be allowed to use AI tools for their homework?',
    args: [
      ['Yes. AI tools can explain concepts and give instant feedback.', true, 'gives a clear benefit to learning, so it is strong.'],
      ['No. Students may copy answers without learning, defeating the purpose of homework.', true, 'points to a real risk to the goal of homework, so it is strong.'],
      ['Yes. Everyone in the world uses AI now.', false, "is an over-generalisation that follows a trend ('everyone'), so it is weak."],
    ],
  },
  {
    statement: 'Should all small shops be replaced by large supermarkets?',
    args: [
      ['Yes. Supermarkets are air-conditioned.', false, 'is a trivial comfort, not a reason for such a big change, so it is weak.'],
      ['No. Millions of small shopkeepers would lose their livelihood.', true, 'shows a serious consequence for a very large group, so it is strong.'],
      ['Yes. It is the trend in western countries.', false, 'only imitates other countries, so it is weak.'],
    ],
  },
  {
    statement: 'Should the government fix a maximum price for life-saving drugs?',
    args: [
      ['Yes. It keeps essential treatment within reach of poor patients.', true, 'shows a direct benefit on a matter of life and health, so it is strong.'],
      ['No. Drug companies dislike price controls.', false, 'reflects only the preference of the companies, so it is weak.'],
      ['No. Too low a cap may make companies stop producing some drugs, causing shortages.', true, 'points to a genuine and serious risk, so it is strong.'],
    ],
  },
  {
    statement: 'Should India build more nuclear power plants?',
    args: [
      ['Yes. Nuclear power is a large, low-carbon source of electricity.', true, 'gives a significant benefit for energy needs and climate, so it is strong.'],
      ['No. Past accidents such as Fukushima show the risk of catastrophic damage.', true, 'is backed by real events and warns of a serious risk, so it is strong.'],
      ['No. Safe, long-term disposal of nuclear waste is still an unsolved problem.', true, 'points to a genuine, unresolved drawback, so it is strong.'],
    ],
  },
  {
    statement: 'Should students be allowed to choose their own teachers?',
    args: [
      ['Yes. Students know best.', false, "is an unsupported claim ('know best'), so it is weak."],
      ['No. Teachers will feel sad.', false, 'is about feelings, not about the quality of education, so it is weak.'],
      ['Yes. It is done in some colleges abroad.', false, 'only imitates others, so it is weak.'],
    ],
  },
  {
    statement: 'Should rural bank branches be closed and replaced with digital banking?',
    args: [
      ['Yes. Digital is the future.', false, 'is a slogan, not a reason, so it is weak.'],
      ['Yes. Branch employees prefer to work in cities.', false, "reflects the employees' preference, not the customers' need, so it is weak."],
      ['No. Many rural customers are not digitally literate and would be cut off from banking.', true, 'shows a large group would lose access to banking, so it is strong.'],
    ],
  },
  {
    statement: 'Should cash transactions above ₹50,000 be banned?',
    args: [
      ['Yes. Cash is old-fashioned.', false, 'calls cash old-fashioned without showing any harm, so it is weak.'],
      ['Yes. It would help curb tax evasion and black money.', true, 'gives a significant, relevant benefit, so it is strong.'],
      ['No. A large part of the rural and informal economy still runs on cash.', true, 'shows a serious practical problem for many people, so it is strong.'],
    ],
  },
  {
    statement: 'Should all medical graduates be required to serve two years in rural areas?',
    args: [
      ['Yes. Rural areas face an acute shortage of doctors.', true, 'gives a real and pressing need the rule addresses, so it is strong.'],
      ['No. Forcing service without proper facilities would give poor care and demotivate young doctors.', true, 'points to a genuine problem that could defeat the aim, so it is strong.'],
      ['Yes. Doctors earn a lot of money.', false, "is irrelevant — a doctor's income has nothing to do with rural service — so it is weak."],
    ],
  },
  {
    statement: 'Should India have only one official national language?',
    args: [
      ["No. India's linguistic diversity means imposing one language would alienate large sections of people.", true, 'shows a serious social consequence in the Indian context, so it is strong.'],
      ['Yes. One language sounds simpler.', false, 'is a vague opinion with no real reasoning, so it is weak.'],
      ['No. Learning languages is hard.', false, 'is a general complaint that does not address the proposal, so it is weak.'],
    ],
  },
]

const BANK: Record<Level, Item[]> = { easy: EASY, medium: [...MEDIUM, ...SHORT_HARD], hard: HARD }

/** how many questions each level offers (the most a session of that level can have without repeats) */
export const BANK_SIZE: Record<ArgumentsDifficulty, number> = { easy: EASY.length, medium: MEDIUM.length + SHORT_HARD.length, hard: HARD.length, mixed: EASY.length + MEDIUM.length + SHORT_HARD.length + HARD.length }

const HINTS = [
  'Ask of each argument: is it relevant, backed by a reason, and important? If not, it is weak.',
  "Watch for imitation ('other countries do it'), tradition, feelings and slogans — all weak.",
  "Extreme words like 'all', 'never', 'everyone' usually make an argument weak.",
  'A strong argument talks about a real consequence of the decision, not a personal liking.',
  'Judge each argument on its own — one strong argument does not make the other weak.',
]

function shuffle<T>(a: T[]): T[] {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}

const LETTERS = 'abcde'

/** Answer text for a set of strong arguments out of three, e.g. "Only I and III are strong". */
function threeArgAnswer(mask: number): string {
  const names = [0, 1, 2].filter((i) => mask & (1 << i)).map((i) => ROMAN[i])
  if (names.length === 0) return 'If none of the arguments is strong'
  if (names.length === 3) return 'If all the arguments are strong'
  if (names.length === 1) return `If only argument ${names[0]} is strong`
  return `If only arguments ${names[0]} and ${names[1]} are strong`
}

/** Canonical exam order for the three-argument answers. */
const THREE_ARG_ORDER = [1, 2, 4, 3, 5, 6, 7, 0]

function conclusion(strong: number[], n: number): string {
  const names = strong.map((i) => `Argument ${ROMAN[i]}`)
  if (strong.length === 0) return n === 2 ? 'Hence, neither argument is strong.' : 'Hence, none of the arguments is strong.'
  if (strong.length === n) return n === 2 ? 'Hence, both arguments are strong.' : 'Hence, all three arguments are strong.'
  if (strong.length === 1) return `Hence, only ${names[0]} is strong.`
  return `Hence, only ${names[0]} and ${names[1]} are strong.`
}

function toQuestion(item: Item, level: Level, n: number): MCQQuestion {
  const strong = item.args.map((a, i) => (a[1] ? i : -1)).filter((i) => i >= 0)
  let options: string[]
  let answer: string
  if (item.args.length === 2) {
    answer = strong.length === 2 ? TWO_ARG_OPTIONS[4] : strong.length === 0 ? TWO_ARG_OPTIONS[3] : TWO_ARG_OPTIONS[strong[0]]
    options = [...TWO_ARG_OPTIONS]
  } else {
    const mask = strong.reduce((m, i) => m | (1 << i), 0)
    const others = shuffle(THREE_ARG_ORDER.filter((m) => m !== mask)).slice(0, 4)
    const picked = new Set([mask, ...others])
    answer = threeArgAnswer(mask)
    options = THREE_ARG_ORDER.filter((m) => picked.has(m)).map(threeArgAnswer)
  }
  const labelled = options.map((o, i) => `(${LETTERS[i]}) ${o}`)
  const correct = labelled[options.indexOf(answer)]

  const argLines = item.args.map((a, i) => `${ROMAN[i]}). ${a[0]}`).join('\n')
  const whys = item.args.map((a, i) => `Argument ${ROMAN[i]} ${a[2]}`).join('\n\n')

  return {
    id: `sa-${level}-${n}-${Math.random().toString(36).slice(2, 8)}`,
    instruction: 'Which argument(s) are strong?',
    term: `Statement: ${item.statement}\n\nArguments:\n${argLines}`,
    termSmall: true,
    termLeft: true,
    noPronounce: true,
    correctMeaning: correct,
    options: labelled,
    hint: HINTS[Math.floor(Math.random() * HINTS.length)],
    explanation: `Answer: ${correct}\n\n${whys}\n\n${conclusion(strong, item.args.length)}`,
  }
}

export function generateStatementArgumentQuestions(difficulty: ArgumentsDifficulty, count: number): MCQQuestion[] {
  const pool: { item: Item; level: Level }[] =
    difficulty === 'mixed'
      ? (['easy', 'medium', 'hard'] as Level[]).flatMap((level) => BANK[level].map((item) => ({ item, level })))
      : BANK[difficulty].map((item) => ({ item, level: difficulty }))
  return shuffle(pool)
    .slice(0, count)
    .map(({ item, level }, i) => toQuestion(item, level, i))
}
