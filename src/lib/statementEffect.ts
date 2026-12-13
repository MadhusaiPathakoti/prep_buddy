import type { MCQQuestion } from './generators'
import { HARD } from './statementHard/effect'

/**
 * Statement & Effect (a Mains-level Reasoning topic): an event or decision is described, and the player picks the option that is
 * a likely effect of it (or, on some Hard questions, the one that is NOT an effect). Hand-written bank; every option carries the
 * reason it is right or wrong, written to complete "Option (a) …" so the review reads like an exam solution.
 */

export type EffectDifficulty = 'easy' | 'medium' | 'hard' | 'mixed'
type Level = Exclude<EffectDifficulty, 'mixed'>

/** [option text, why — completes "Option (x) …"] */
export type Opt = [string, string]
export interface Item {
  statement: string
  /** 'not' asks for the option that will NOT be an effect */
  ask?: 'not'
  /** the right option and the paragraph explaining it; null when "None of these" is the answer */
  correct: Opt | null
  /** three wrong options (four when the answer is "None of these") */
  wrong: Opt[]
}

const NONE = 'None of these'
const ASK_EFFECT = 'Which of the following will be an effect of the above statement?'
const ASK_NOT = 'Which of the following will NOT be an effect of the above statement?'

/** Easy: the wrong options are extreme, absurd or unrelated. */
const EASY: Item[] = [
  {
    statement:
      'A leading automobile manufacturer has announced the launch of its new electric scooter on August 1. The company claims that the scooter will provide a driving range of up to 250 kilometres on a single charge and will be available at affordable prices for customers across different segments.',
    correct: [
      'The electric vehicle revolution may move a step ahead and customers of the company might enjoy the upgraded technology and longer driving range.',
      "From the given statement, we can conclude that an electric scooter with a longer driving range and affordable pricing may encourage the growth of electric mobility, and the company's customers might enjoy the upgraded technology and improved convenience.",
    ],
    wrong: [
      ['All other automobile manufacturers will stop producing petrol vehicles from August 1.', 'cannot be concluded because the launch of one product does not imply that other manufacturers will stop producing petrol vehicles.'],
      ['Other automobile companies will immediately stop selling their existing electric vehicles.', 'is not supported, as the statement does not mention any impact on the sales decisions of competing companies.'],
      ['The entire automobile market of the country should be under this company for a better future.', 'is merely an opinion and cannot be inferred as an effect of the given statement.'],
    ],
  },
  {
    statement: 'The Reserve Bank of India has raised the repo rate by 0.5 percentage points with immediate effect.',
    correct: ['Banks may raise the interest rates on home, car and personal loans.', 'A higher repo rate makes borrowing costlier for banks, which usually pass the increase on to borrowers. So loan rates may rise.'],
    wrong: [
      ['All people will stop taking loans.', "is an extreme claim ('all people'); costlier loans may reduce borrowing, not end it."],
      ['The RBI will cut the repo rate again next week.', 'is pure speculation with no basis in the statement.'],
      ['Banks across the country will close down.', 'is absurd; a rate change does not threaten the existence of banks.'],
    ],
  },
  {
    statement: 'A city has received very heavy rainfall for three days, and the weather department has forecast more rain over the next 48 hours.',
    correct: ['Schools may be closed and low-lying areas of the city may face waterlogging.', 'Continued heavy rain commonly leads to waterlogging and precautionary closures, so this is a likely and direct effect.'],
    wrong: [
      ['The city will be permanently shifted to another place.', 'is absurd and out of proportion to a few days of rain.'],
      ['Rain will stop falling everywhere else in the country.', 'has no connection with rain in one city.'],
      ['The weather department should be shut down.', 'is an opinion, not an effect, and has no basis in the statement.'],
    ],
  },
  {
    statement: 'The government has reduced the GST on two-wheelers from 28% to 18%.',
    correct: ['Two-wheelers may become cheaper and their sales may rise.', 'Lower tax reduces the final price, and a lower price usually lifts demand, so this is a direct effect.'],
    wrong: [
      ['All car manufacturers will shut their factories.', 'is extreme; a tax cut on two-wheelers does not force car makers to close.'],
      ['The government will raise GST on all other goods.', 'is not supported by anything in the statement.'],
      ['Every family will buy two two-wheelers.', "is an absurd generalisation ('every family')."],
    ],
  },
  {
    statement: 'A popular food delivery app has increased its delivery charges by 30%.',
    correct: ['Some customers may order less often or switch to rival apps.', 'A higher charge makes the service costlier, so some price-sensitive customers may cut back or move to competitors.'],
    wrong: [
      ['All restaurants in the country will close.', 'is extreme; restaurants also serve dine-in customers and other apps exist.'],
      ['The government will ban food delivery.', 'has no basis in the statement.'],
      ['People will stop eating outside food forever.', "is an extreme, permanent claim ('forever')."],
    ],
  },
  {
    statement: 'The city metro is extending its line to the airport, and the new stretch will open next month.',
    correct: ['Travel to the airport may become quicker and cheaper for many passengers, and road traffic on that route may ease.', 'A metro link gives a fast, low-cost alternative to road travel, so both effects are likely.'],
    wrong: [
      ['Airport taxis will be banned.', 'is not suggested anywhere; the metro adds an option, it does not ban others.'],
      ['All flights from the airport will be cancelled.', 'is absurd; a metro line does not affect flights.'],
      ['Airlines will make their tickets free.', 'has no connection with the metro extension.'],
    ],
  },
  {
    statement: 'A state government has announced free travel for women in city buses.',
    correct: ['More women may use city buses.', 'Removing the fare lowers the cost of travel, so more women are likely to use buses.'],
    wrong: [
      ['Men will stop using city buses.', 'has no basis; the scheme does not change anything for men.'],
      ['All private cars in the state will be sold.', 'is extreme and unrelated.'],
      ['Bus fares for men will be doubled.', 'is not mentioned and cannot be inferred.'],
    ],
  },
  {
    statement: 'A large steel plant in a small town has shut down after heavy losses, laying off about 5,000 workers.',
    correct: ["Local shops and businesses that depend on the workers' spending may see lower sales.", "Thousands of workers losing their income means less spending in the town, so local businesses may suffer."],
    wrong: [
      ['Steel will no longer be available in India.', 'is extreme; one plant closing does not end the country’s steel supply.'],
      ['All the workers will immediately get government jobs.', 'is not supported by anything in the statement.'],
      ['The town will become the capital of the state.', 'is absurd and unrelated.'],
    ],
  },
  {
    statement: 'Onion prices have risen sharply after unseasonal rains damaged crops in the major producing states.',
    correct: ['Household kitchen budgets may rise, and the government may consider steps such as curbing onion exports.', 'Costlier onions raise household spending, and governments usually act to cool prices of essentials, so both are likely.'],
    wrong: [
      ['People will stop cooking at home.', 'is an absurd overreaction to the price of one vegetable.'],
      ['Onion farmers in every state will give up farming.', "is extreme ('every state') and not supported."],
      ['The price of gold will fall.', 'has no connection with onion prices.'],
    ],
  },
  {
    statement: 'A school has introduced a compulsory one-hour sports period every day for all students.',
    correct: ["Students' physical fitness may improve.", 'Regular daily exercise is directly linked to better fitness, so this is a likely effect.'],
    wrong: [
      ['All students will become national-level athletes.', 'is an extreme and unrealistic claim.'],
      ['The school will cancel its examinations.', 'has no basis in the statement.'],
      ['All the teachers will resign.', 'is not connected with the decision.'],
    ],
  },
  {
    statement: 'A company has announced 10,000 new jobs at the factory it is opening in a small town.',
    correct: ['Unemployment in and around the town may fall, and local businesses may grow.', 'New jobs give people income, which reduces unemployment and raises spending at local businesses.'],
    wrong: [
      ['All other companies in the country will close their factories.', 'is extreme and unrelated.'],
      ['Nobody in the town will ever be unemployed again.', "is an absolute claim ('nobody', 'ever')."],
      ['The company will become the only employer in India.', 'is absurd.'],
    ],
  },
  {
    statement: 'The government has made biometric attendance mandatory for all its employees.',
    correct: ['Late arrivals and proxy attendance in government offices may reduce.', 'Biometric marking makes attendance harder to fake, so punctuality may improve.'],
    wrong: [
      ['All government employees will resign.', 'is an extreme reaction with no basis.'],
      ['Private companies will be forced by law to do the same.', 'is not stated; the rule applies to government employees only.'],
      ['All government work will be done by machines.', 'is absurd and unrelated to attendance.'],
    ],
  },
  {
    statement: 'A severe cyclone is expected to hit the eastern coast within the next 48 hours.',
    correct: ['Authorities may evacuate people from coastal villages and ask fishermen not to go out to sea.', 'These are the standard safety steps before a cyclone, so they are likely effects.'],
    wrong: [
      ['The cyclone will hit the western coast instead.', 'contradicts the statement.'],
      ['All the coastal states will be merged into one.', 'is absurd.'],
      ['Fishing will be banned permanently.', "is extreme ('permanently'); any restriction would be temporary."],
    ],
  },
  {
    statement: 'The price of petrol has been raised by ₹5 a litre across the country.',
    correct: ['The cost of transport may rise, and the prices of some goods may go up.', 'Fuel is a major part of transport cost, and costlier transport raises the price of goods that are moved by road.'],
    wrong: [
      ['All vehicles will disappear from the roads.', 'is an extreme exaggeration.'],
      ['Electric vehicles will become free of cost.', 'has no connection with petrol prices.'],
      ['People will stop travelling altogether.', 'is an absurd overreaction.'],
    ],
  },
  {
    statement: 'A university has announced that examination results will be published only online from this year.',
    correct: ['Students may be able to check their results faster, from anywhere, without visiting the campus.', 'Online publication makes results available instantly and remotely, so this is a direct effect.'],
    wrong: [
      ['The university will stop conducting examinations.', 'is unrelated; only the way results are published changes.'],
      ['All students will pass.', 'has no connection with how results are published.'],
      ['Printed degree certificates will be abolished.', 'is not stated and cannot be inferred.'],
    ],
  },
  {
    statement: 'A popular cricketer has announced his retirement from international cricket.',
    correct: ['His fans may be disappointed, and the team may give chances to younger players.', 'A star leaving creates a vacancy in the team and saddens fans, so both are likely effects.'],
    wrong: [
      ['The team will lose every match from now on.', "is extreme ('every match')."],
      ['Cricket will be banned in the country.', 'is absurd.'],
      ['All the other players will retire too.', 'is not supported by anything in the statement.'],
    ],
  },
]

/** Medium: the wrong options look reasonable — a cause, a course of action, an opinion or an overstatement. */
const MEDIUM: Item[] = [
  {
    statement: 'The government has decided to increase the minimum support price (MSP) of wheat by 10% this season.',
    correct: ['Wheat farmers may earn more, and more farmers may choose to grow wheat.', 'A higher assured price raises farm income from wheat and makes the crop more attractive to grow.'],
    wrong: [
      ['The government should also raise the MSP of all other crops.', 'is a suggestion (a course of action), not an effect of the decision.'],
      ['Wheat production fell sharply last year.', 'at most describes a possible cause of the decision; a cause is not an effect.'],
      ['The price of wheat flour in the open market will definitely fall.', 'goes against the statement — a higher MSP tends to push prices up, not down.'],
    ],
  },
  {
    statement: 'Several large IT companies have announced that employees must work from office five days a week from next quarter.',
    correct: ['Demand for rental housing and daily commuting near IT hubs may increase.', 'Employees who must come in daily will need to live near or travel to the offices, raising demand for both.'],
    wrong: [
      ['Employees were not productive while working from home.', 'is an assumed reason behind the decision, not its effect.'],
      ['Companies should allow a hybrid model instead.', 'is an opinion or course of action, not an effect.'],
      ['All IT employees will resign.', "is an extreme reaction ('all') that cannot be inferred."],
    ],
  },
  {
    statement: 'The state government has declared a drought in 15 of its districts.',
    correct: ['Crop output in these districts may fall, and the state may seek relief funds from the Centre.', 'Drought damages crops, and states usually seek central help for relief, so both are likely effects.'],
    wrong: [
      ['Rainfall in these districts was far below normal this year.', 'is the cause of the drought, not its effect.'],
      ['The government should build more dams.', 'is a course of action, not an effect.'],
      ['Food prices across the world will double.', 'is a huge exaggeration of a drought in 15 districts.'],
    ],
  },
  {
    statement: 'The RBI has allowed banks to offer small pre-approved credit lines through UPI.',
    correct: ['Small borrowers may be able to access credit easily through their phones.', 'Linking credit to UPI puts small loans a few taps away, so easier access to credit is a direct effect.'],
    wrong: [
      ['Cash will no longer be used anywhere in the country.', 'is an extreme claim; credit on UPI does not end cash.'],
      ['Banks will stop issuing credit cards.', 'is not supported; the new facility adds to, not replaces, cards.'],
      ['The RBI should regulate UPI apps more strictly.', 'is a suggestion, not an effect.'],
    ],
  },
  {
    statement: 'A popular short-video app has been banned in the country, citing concerns over user data security.',
    correct: ['Users of the app may move to other platforms, and creators who earned from it may lose income.', 'When an app is banned, its users and creators must move elsewhere, so both are likely effects.'],
    wrong: [
      ['The app was collecting user data illegally.', 'is an assumed cause of the ban, not its effect.'],
      ['All social media apps will be banned.', 'is an overgeneralisation from one app.'],
      ['The government should launch its own video app.', 'is a course of action, not an effect.'],
    ],
  },
  {
    statement: 'Because of severe air pollution, the city administration has ordered all schools to hold classes online for a week.',
    correct: ["Students' exposure to polluted air while commuting may reduce.", 'Staying at home removes the daily trip to school, which cuts exposure to the polluted air outside.'],
    wrong: [
      ['Air pollution in the city will end within a week.', 'is unsupported; closing schools does not remove the sources of pollution.'],
      ['The city should ban all vehicles.', 'is a course of action, not an effect.'],
      ['Students will never return to physical classes.', "is extreme ('never'); the order is for a week."],
    ],
  },
  {
    statement: 'The government has announced a five-year tax holiday for startups set up in rural areas.',
    correct: ['More entrepreneurs may set up startups in rural areas.', 'A tax holiday makes rural startups more profitable, which is an incentive to set them up there.'],
    wrong: [
      ['Startups in cities will shut down.', 'is not supported; the scheme gives a benefit, it does not punish others.'],
      ['There were very few startups in rural areas so far.', 'is background (a possible cause), not an effect.'],
      ['The tax holiday should be given to all businesses.', 'is an opinion, not an effect.'],
    ],
  },
  {
    statement: 'A leading airline has announced that it will suspend all its flights due to severe financial losses.',
    correct: ['Passengers holding its tickets may face cancellations, and fares on its routes may rise because there are fewer flights.', 'Suspended flights mean cancelled bookings and less capacity, which tends to push fares up.'],
    wrong: [
      ['The airline was badly managed.', 'is an assumed cause, not an effect.'],
      ['All other airlines will also shut down.', 'is an overgeneralisation from one airline.'],
      ['The government should take over the airline.', 'is a course of action, not an effect.'],
    ],
  },
  {
    statement: 'The government has made it mandatory for all packaged food to show its sugar and salt content in bold on the front of the pack.',
    correct: ['Consumers may become more aware of what they eat, and some may choose healthier products.', 'Clearer labels give buyers information at a glance, which can change some buying choices.'],
    wrong: [
      ['Packaged food companies will stop production.', 'is extreme; a labelling rule does not stop production.'],
      ['People were eating too much sugar and salt.', 'is the likely reason for the rule, not its effect.'],
      ['Doctors should advise patients to read food labels.', 'is a suggestion, not an effect.'],
    ],
  },
  {
    statement: 'The country has recorded its highest-ever number of foreign tourist arrivals this year.',
    correct: ['Earnings from tourism, and jobs in hotels and transport, may rise.', 'More tourists spend more money, which raises income and employment in tourism-related businesses.'],
    wrong: [
      ['Visa rules for tourists were relaxed last year.', 'may be a cause of the rise, but it is not an effect.'],
      ['All citizens will start working in tourism.', "is an absurd generalisation ('all citizens')."],
      ['The government should build more airports.', 'is a course of action, not an effect.'],
    ],
  },
  {
    statement: 'A large bank has cut the interest rate on its fixed deposits by 0.75 percentage points.',
    correct: ["Some depositors may move their savings to other investments or to other banks' deposits.", 'Lower returns push some savers to look for better options elsewhere.'],
    wrong: [
      ['The bank has more money than it can lend.', 'is a possible reason for the cut, not its effect.'],
      ['Senior citizens should not keep their money in fixed deposits.', 'is advice, not an effect.'],
      ['Nobody will open a fixed deposit in any bank again.', "is extreme ('nobody', 'any bank')."],
    ],
  },
  {
    statement: 'A state government has banned the sale and consumption of liquor across the state.',
    correct: ["The state's excise revenue may fall sharply, and illegal liquor trade may rise.", 'Liquor taxes are a major revenue source, and prohibition often drives the trade underground — both are likely effects.'],
    wrong: [
      ['Liquor consumption was leading to domestic violence.', 'is a possible reason for the ban, not its effect.'],
      ['Every other state will also ban liquor.', 'is an overgeneralisation.'],
      ['The state should increase police patrols.', 'is a course of action, not an effect.'],
    ],
  },
  {
    statement: 'A large e-commerce company has announced same-day delivery in 50 more cities.',
    correct: ['Local stores in these cities may face stiffer competition.', 'Faster delivery makes online shopping a closer substitute for local stores, increasing competition.'],
    wrong: [
      ['The company has built warehouses in these cities.', 'is a precondition of the service, not an effect of the announcement.'],
      ['Customers will stop visiting shopping malls entirely.', "is extreme ('entirely')."],
      ['Other e-commerce companies should also offer same-day delivery.', 'is a suggestion, not an effect.'],
    ],
  },
  {
    statement: 'The government has decided to set up a medical college in every district of the country.',
    correct: ['The number of doctors may increase over the years, improving access to healthcare in smaller towns.', 'More colleges train more doctors, and colleges in every district spread healthcare beyond big cities.'],
    wrong: [
      ['The country faces a shortage of doctors.', 'is the reason for the decision, not its effect.'],
      ['All private medical colleges will shut down.', 'is not supported by the statement.'],
      ["The government should increase doctors' salaries.", 'is a course of action, not an effect.'],
    ],
  },
  {
    statement: 'A cyber attack disrupted the online services of several banks for an entire day.',
    correct: ['Banks may strengthen their cybersecurity systems.', 'An attack that stopped services exposes weaknesses, so banks are likely to invest in better protection.'],
    wrong: [
      ['The hackers were from another country.', 'is an assumption about the cause, not an effect.'],
      ['People will stop using digital banking forever.', "is extreme ('forever')."],
      ['The government should ban online banking.', 'is an extreme course of action, not an effect.'],
    ],
  },
  {
    statement: 'A city has introduced a congestion charge of ₹200 a day for private cars entering its central business district.',
    correct: ['Fewer private cars may enter the district, and more people may use public transport.', 'A daily charge makes driving in costlier, so some drivers will switch to buses or the metro.'],
    wrong: [
      ['Traffic jams were common in the district.', 'is the reason for the charge, not its effect.'],
      ['All car owners in the city will sell their cars.', "is extreme ('all')."],
      ['The charge should be raised to ₹500.', 'is a suggestion, not an effect.'],
    ],
  },
]

/** Medium also includes these questions, with "NOT an effect" and "None of these" (the earlier Hard set). */
const SHORT_HARD: Item[] = [
  {
    statement:
      "The central government has announced that from next year all new two-wheelers must be fitted with anti-lock braking systems (ABS). The requirement is expected to add about ₹6,000 to each vehicle's price.",
    ask: 'not',
    correct: ['Two-wheeler accidents will stop completely from next year.', 'ABS can reduce skidding and some accidents, but no single safety feature can stop accidents completely. This option is an exaggeration, so it is NOT an effect.'],
    wrong: [
      ['Prices of new two-wheelers may rise.', 'is a likely effect, as the statement itself says ABS adds to the cost.'],
      ['Some buyers may bring forward their purchase to before the rule applies.', 'is a likely effect — buyers try to avoid the coming price rise.'],
      ['Manufacturers may upgrade their production lines to fit ABS.', 'is a likely effect, since every new vehicle must now carry ABS.'],
    ],
  },
  {
    statement:
      'To reduce stubble burning, a state government will pay farmers ₹2,500 per acre if they do not burn crop residue, and will provide residue-management machines at subsidised rates.',
    correct: ['Incidents of stubble burning in the state may decline.', 'The scheme gives farmers both a reward for not burning and a cheap alternative, so fewer farmers are likely to burn stubble.'],
    wrong: [
      ['Air pollution in the region was very severe last winter.', 'is the reason behind the scheme, not its effect.'],
      ['Farmers will stop growing paddy altogether.', 'is extreme and not supported; the scheme is about residue, not the crop.'],
      ['The Centre should pay farmers in every state.', 'is a course of action, not an effect.'],
    ],
  },
  {
    statement:
      'A large multinational company has announced that it will shift its manufacturing unit from China to India, investing ₹20,000 crore and employing about 15,000 people.',
    ask: 'not',
    correct: ['India will stop importing goods from China.', 'One company moving its unit cannot end all imports from China. This sweeping claim is NOT an effect.'],
    wrong: [
      ['Thousands of jobs may be created in India.', 'is a likely effect — the statement says about 15,000 people will be employed.'],
      ['Suppliers of parts may set up units near the new plant.', 'is a likely effect, since a large plant needs a nearby supply chain.'],
      ['Other multinationals may consider moving their units to India.', 'is a likely effect, as one large move signals that India is a viable base.'],
    ],
  },
  {
    statement: 'The weather department has predicted a normal monsoon this year.',
    correct: null,
    wrong: [
      ['The prices of all food items will fall to half.', 'is a huge exaggeration; a normal monsoon may ease prices but not halve them.'],
      ['Farmers will not need irrigation at all.', 'is extreme; a normal monsoon does not remove the need for irrigation.'],
      ['There will be floods in every state.', 'contradicts a forecast of a normal monsoon.'],
      ['The government should cancel all its drought-relief plans.', 'is a course of action, not an effect.'],
    ],
  },
  {
    statement: "The country's largest stock exchange has extended its trading hours by two hours from next month.",
    correct: ['Investors may get more time to react to global events, and trading volumes may rise.', 'Longer hours overlap more with global markets and allow more trades, so both are likely effects.'],
    wrong: [
      ['Share prices will rise sharply.', 'is unsupported — longer hours do not decide the direction of prices.'],
      ['Brokers had been demanding longer trading hours.', 'is a possible cause, not an effect.'],
      ['Investors should trade only during the extra hours.', 'is advice, not an effect.'],
    ],
  },
  {
    statement: 'Following an outbreak of bird flu in a district, authorities have ordered the culling of all poultry within one kilometre of the affected farms.',
    ask: 'not',
    correct: ['Bird flu will spread to every district of the country.', 'The culling is meant to contain the outbreak; nothing in the statement suggests it will spread everywhere. This is NOT an effect.'],
    wrong: [
      ['Poultry farmers in the area may suffer losses and seek compensation.', 'is a likely effect, since their birds are being culled.'],
      ['Demand for chicken and eggs in the area may fall.', 'is a likely effect — buyers avoid poultry during an outbreak.'],
      ['Sale of poultry in nearby areas may be restricted.', 'is a likely effect, as authorities try to stop the spread.'],
    ],
  },
  {
    statement: 'The government has reduced the import duty on gold from 15% to 6%.',
    correct: ['Gold smuggling may decline, and legal imports of gold may rise.', 'A lower duty narrows the price gap that makes smuggling profitable, so more gold comes in legally.'],
    wrong: [
      ['Gold jewellery will become free of cost.', 'is absurd; only the duty is reduced.'],
      ['Gold mines in the country will shut down.', 'is extreme and not supported.'],
      ['The government should ban gold imports instead.', 'is an opinion, not an effect.'],
    ],
  },
  {
    statement: 'A state government has decided to make Class 10 board examinations optional, allowing schools to assess students internally.',
    correct: ['The pressure of a single high-stakes exam on Class 10 students may reduce.', 'If the board exam is optional, students are no longer judged on one exam, which eases that pressure.'],
    wrong: [
      ['Many students were failing the board exams.', 'is an assumed reason, not an effect.'],
      ['Class 12 board exams will also be scrapped.', 'is an overgeneralisation; the decision covers Class 10 only.'],
      ['Teachers should be trained in internal assessment.', 'is a course of action, not an effect.'],
    ],
  },
  {
    statement: "A major sea port has been shut for two weeks because of a workers' strike.",
    ask: 'not',
    correct: ["The country's exports will stop permanently.", 'A two-week closure of one port is temporary and other ports remain open. A permanent halt is NOT an effect.'],
    wrong: [
      ['Shipments may be diverted to other ports.', 'is a likely effect, as traders look for working ports.'],
      ['Exporters using the port may face delays and penalties.', 'is a likely effect of goods being stuck.'],
      ['Nearby ports may become congested.', 'is a likely effect of the diverted traffic.'],
    ],
  },
  {
    statement: 'Scientists have developed a new variety of rice that needs 30% less water and gives the same yield as existing varieties.',
    correct: ['Farmers in water-scarce regions may be able to grow rice with less water.', 'The variety keeps the yield while cutting water use, which especially helps farmers who are short of water.'],
    wrong: [
      ['Rainfall in the country has been falling for years.', 'is background or a cause, not an effect.'],
      ['Existing rice varieties will be banned.', 'is not supported; a new option does not ban old ones.'],
      ['The government should distribute the seeds for free.', 'is a course of action, not an effect.'],
    ],
  },
  {
    statement: 'A city has started charging households for garbage collection based on the weight of unsegregated waste they hand over.',
    correct: ['More households may begin segregating their waste at home.', 'Only unsegregated waste is charged, so segregating saves money — a direct incentive.'],
    wrong: [
      ["The city's landfills were overflowing.", 'is the reason behind the rule, not its effect.'],
      ['People will stop producing garbage.', 'is absurd; the rule changes how waste is handed over, not whether it is produced.'],
      ['Neighbouring cities should adopt the same rule.', 'is a suggestion, not an effect.'],
    ],
  },
  {
    statement: 'A famous film actor has started a fitness channel on a video-sharing platform.',
    correct: null,
    wrong: [
      ['All gyms in the country will close.', 'is extreme and unrelated.'],
      ['Everyone in the country will become fit within a year.', "is an absurd generalisation ('everyone')."],
      ['The government should make the channel compulsory viewing.', 'is an opinion, not an effect.'],
      ['The actor will quit acting.', 'has no basis in the statement.'],
    ],
  },
  {
    statement: 'Following a sharp fall in the value of the rupee against the US dollar, imported goods have become costlier.',
    ask: 'not',
    correct: ['Indian students studying abroad will pay less in rupee terms.', 'A weaker rupee means more rupees are needed for each dollar, so students abroad pay MORE, not less. This is NOT an effect.'],
    wrong: [
      ['Exporters may earn more in rupee terms.', 'is a likely effect — each dollar earned converts into more rupees.'],
      ['Prices of imported electronics may rise.', 'is a likely effect, as the statement says imports have become costlier.'],
      ['Foreign tourists may find the country cheaper to visit.', 'is a likely effect, since their currency buys more rupees.'],
    ],
  },
  {
    statement: 'The railway ministry has introduced dynamic pricing on all premium trains, under which fares rise as more seats are booked.',
    correct: ['Passengers who book late may pay much higher fares, and some may shift to buses or flights.', 'Under dynamic pricing late bookings cost more, and higher fares push some travellers to alternatives.'],
    wrong: [
      ['Premium trains were running at a loss.', 'is a possible reason, not an effect.'],
      ['Fares on ordinary trains will also rise.', 'is an overgeneralisation; the scheme covers premium trains only.'],
      ['The ministry should reduce fares instead.', 'is an opinion, not an effect.'],
    ],
  },
  {
    statement: 'A state government has announced that every girl student in Class 11 will get a free bicycle.',
    correct: ['School attendance among girls, especially from distant villages, may improve.', 'A bicycle makes the journey to school easier, so girls living far away are more likely to attend regularly.'],
    wrong: [
      ['Many girls were dropping out because schools were far away.', 'is the likely reason for the scheme — a cause, not an effect.'],
      ['Boys should also be given free bicycles.', 'is a suggestion, not an effect.'],
      ['Bicycle shops in the state will shut down.', 'is not supported; if anything, demand for repairs may rise.'],
    ],
  },
  {
    statement: 'A leading smartphone maker has cut the prices of its flagship phones by 20%.',
    ask: 'not',
    correct: ["Every person in the country will buy the company's phone.", "A price cut may raise sales, but 'every person' buying it is an absurd exaggeration. This is NOT an effect."],
    wrong: [
      ["Sales of the company's flagship phones may rise.", 'is a likely effect of a lower price.'],
      ['Rival brands may also cut their prices.', 'is a likely effect, as competitors respond.'],
      ['Customers who bought the phone recently at the old price may feel unhappy.', 'is a likely effect — they paid 20% more.'],
    ],
  },
]

const BANK: Record<Level, Item[]> = { easy: EASY, medium: [...MEDIUM, ...SHORT_HARD], hard: HARD }

export const EFFECT_BANK_SIZE: Record<EffectDifficulty, number> = { easy: EASY.length, medium: MEDIUM.length + SHORT_HARD.length, hard: HARD.length, mixed: EASY.length + MEDIUM.length + SHORT_HARD.length + HARD.length }

const HINTS = [
  'An effect happens AFTER the event and because of it. A reason for the event is a cause, not an effect.',
  "Words like 'should' or 'must' make an option a suggestion (a course of action), not an effect.",
  "Extreme words — all, every, never, completely, forever — usually rule an option out.",
  'Pick the most direct, realistic consequence; do not stretch the statement.',
]

function shuffle<T>(a: T[]): T[] {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}

function toQuestion(item: Item, level: Level, n: number): MCQQuestion {
  // four options in random order, then "None of these" always last as (e)
  const four = shuffle(item.correct ? [item.correct, ...item.wrong] : item.wrong)
  const options = [...four, [NONE, ''] as Opt]
  const correctIdx = item.correct ? four.indexOf(item.correct) : 4
  const letter = (i: number) => 'abcde'[i]
  const labelled = options.map((o, i) => `(${letter(i)}) ${o[0]}`)
  const ask = item.ask === 'not' ? ASK_NOT : ASK_EFFECT

  const lines: string[] = [`Answer: (${letter(correctIdx)})`]
  if (item.correct) lines.push(item.correct[1])
  else lines.push(item.ask === 'not' ? 'Every option is a likely effect.' : 'None of the four options is a realistic effect of the statement, so the answer is (e) None of these.')
  four.forEach((o, i) => {
    if (o !== item.correct) lines.push(`Option (${letter(i)}) ${o[1]}`)
  })

  return {
    id: `se-${level}-${n}-${Math.random().toString(36).slice(2, 8)}`,
    instruction: item.ask === 'not' ? 'Find the option that is NOT an effect' : 'Find the effect',
    term: `Statement: ${item.statement}\n\n${ask}`,
    termSmall: true,
    termLeft: true,
    noPronounce: true,
    correctMeaning: labelled[correctIdx],
    options: labelled,
    hint: HINTS[Math.floor(Math.random() * HINTS.length)],
    explanation: lines.join('\n\n'),
  }
}

export function generateStatementEffectQuestions(difficulty: EffectDifficulty, count: number): MCQQuestion[] {
  const pool: { item: Item; level: Level }[] =
    difficulty === 'mixed'
      ? (['easy', 'medium', 'hard'] as Level[]).flatMap((level) => BANK[level].map((item) => ({ item, level })))
      : BANK[difficulty].map((item) => ({ item, level: difficulty }))
  return shuffle(pool)
    .slice(0, count)
    .map(({ item, level }, i) => toQuestion(item, level, i))
}
