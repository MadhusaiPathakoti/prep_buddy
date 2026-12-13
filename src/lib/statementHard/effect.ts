import type { Item } from '../statementEffect'

/**
 * Hard Statement & Effect: every wrong option is close to the topic — an action on the wrong thing, a cause dressed up as an
 * effect, a guess that needs an extra assumption, an effect pointing the wrong way — so nothing can be ruled out on extreme
 * wording alone.
 */
export const HARD: Item[] = [
  {
    statement:
      'The school administration has just completed the installation of new floor tiles in the classrooms, but it has now been informed that the electrical wiring for the smart boards has not yet been installed.',
    correct: [
      'Some of the newly laid tiles may have to be removed to lay the wiring, delaying the work and adding to its cost.',
      'Wiring that was meant to go in before the flooring now has to be laid after it, so the new tiles may have to be disturbed — extra time and cost are the probable effect.',
    ],
    wrong: [
      ['The school administration will inspect the quality of the floor tiles.', 'is unrelated — the problem is the missing wiring, not the quality of the tiles.'],
      ['The materials used for flooring were of poor quality.', 'is not stated anywhere and is not a consequence of the missing wiring.'],
      ['The school administration will need to discuss the matter with the students.', 'is not a probable effect — students have no role in sorting out the wiring and flooring work.'],
    ],
  },
  {
    statement:
      'The central bank has kept its policy interest rate unchanged for the fifth meeting in a row, even though inflation has now come down within its target range.',
    correct: ['EMIs of existing floating-rate home loans are likely to stay at their present level for now.', 'With the policy rate unchanged, banks have no reason to change floating loan rates, so EMIs are likely to stay where they are.'],
    wrong: [
      ['Inflation had been rising sharply in the past year.', 'is background the statement does not give, and in any case a past event is not an effect.'],
      ['Banks will immediately reduce their lending rates.', 'runs against the statement — the rate that drives lending rates has not changed.'],
      ['The central bank should cut the rate at its next meeting.', "is an opinion ('should'), not an effect."],
    ],
  },
  {
    statement:
      'A popular hill station has decided to cap the number of tourist vehicles entering the town each day and has introduced an online permit system for them.',
    ask: 'not',
    correct: ['Tourism in the hill station will come to an end.', 'A cap limits the number of vehicles; it does not stop tourists from visiting. This is NOT an effect.'],
    wrong: [
      ['Traffic congestion in the town may ease.', 'is a likely effect of fewer vehicles entering each day.'],
      ['Tourists may need to plan and book their visits in advance.', 'is a likely effect of an online permit system.'],
      ['Demand for local taxis and shuttle services may rise.', 'is a likely effect — visitors without permits will need other transport.'],
    ],
  },
  {
    statement:
      "A government survey found that a large share of the country's young children are underweight. The government has decided to add eggs and milk to the meals served at anganwadi centres.",
    correct: ['The nutritional intake of children who eat at anganwadi centres may improve.', 'Eggs and milk add protein and other nutrients to the meals, so the children eating them may be better nourished.'],
    wrong: [
      ['Poverty is the main reason children are underweight.', 'is an assumed cause — the statement does not give the reason.'],
      ['Underweight cases in the country will fall to zero within a year.', 'over-reaches; better meals at anganwadis cannot end the problem everywhere in a year.'],
      ['The government should also provide free medicines to these children.', "is a suggestion ('should'), not an effect."],
    ],
  },
  {
    statement:
      'After repeated complaints about delayed refunds, an online retailer has announced that refunds for returned items will be credited within 24 hours of pickup instead of seven days.',
    correct: ["Customers' confidence in buying from the retailer may increase.", 'Quicker refunds remove the cause of the complaints, so customers are likely to trust the retailer more.'],
    wrong: [
      ['Customers had complained about delayed refunds.', 'is stated in the statement as the reason for the change — a cause, not an effect.'],
      ["The retailer's rivals will be forced to shut down.", 'over-reaches; faster refunds at one retailer do not close its rivals.'],
      ['Customers will start returning every product they buy.', 'is an unreasonable assumption about customers.'],
    ],
  },
  {
    statement:
      'A state government has made it compulsory for all new buildings with a built-up area above 500 square metres to install rooftop solar panels.',
    ask: 'not',
    correct: ['Electricity bills of all households in the state will fall.', 'The rule covers only new, large buildings; it says nothing about existing homes. This sweeping claim is NOT an effect.'],
    wrong: [
      ['Demand for solar panels and installers in the state may rise.', 'is a likely effect, since every qualifying new building must install panels.'],
      ['The cost of constructing such buildings may rise slightly.', 'is a likely effect of the added equipment.'],
      ["The state's solar power generation may increase over time.", 'is a likely effect as more buildings come up with panels.'],
    ],
  },
  {
    statement: 'A major car maker has recalled 50,000 cars of a popular model after finding a defect in the airbag sensors.',
    correct: ['Owners of the affected cars may have to visit service centres to get the sensors replaced.', 'A recall means the defective part is fixed at the company’s service network, so owners will need to bring their cars in.'],
    wrong: [
      ["The company's quality checks were weak.", 'is an assumed cause of the defect, not an effect of the recall.'],
      ['Other car makers will also recall their cars.', 'cannot be inferred; the defect is in one company’s model.'],
      ['Sales of all cars in the country will fall.', 'over-reaches; one model’s recall does not affect the whole market.'],
    ],
  },
  {
    statement: 'The weather department has forecast above-normal rainfall in the northern plains during the coming monsoon.',
    correct: null,
    wrong: [
      ['Farmers in the region will no longer need fertilisers.', 'is unrelated — rainfall does not replace fertilisers.'],
      ['The region received poor rainfall last year.', 'is unrelated background, not an effect of the forecast.'],
      ['The government should ban construction in the region during the monsoon.', "is a suggestion ('should'), not an effect."],
      ['The prices of all crops will fall to half.', 'is a huge exaggeration of what a good monsoon might do.'],
    ],
  },
  {
    statement: 'To reduce its backlog, the High Court has decided to hold special evening sittings twice a week only for cases that have been pending for more than ten years.',
    correct: ['Some of the oldest pending cases may be decided sooner.', 'The extra sittings are reserved for the oldest cases, so those are the ones likely to move faster.'],
    wrong: [
      ['Judges were not working hard enough.', 'is an assumed cause; the statement gives no reason for the backlog.'],
      ['All pending cases in the country will be cleared within a year.', 'over-reaches — one court, two evenings a week, old cases only.'],
      ['Recent cases in the High Court will be decided faster than before.', 'does not follow; the special sittings are only for cases older than ten years.'],
    ],
  },
  {
    statement: 'Because of a sharp rise in global crude oil prices, the government has raised the prices of petrol and diesel by ₹3 a litre.',
    ask: 'not',
    correct: ['Demand for electric vehicles may fall.', 'Costlier petrol and diesel make electric vehicles relatively MORE attractive, not less. This points the wrong way, so it is NOT an effect.'],
    wrong: [
      ['Fares for taxis and buses may rise.', 'is a likely effect of costlier fuel.'],
      ['Prices of goods carried by road may go up.', 'is a likely effect, as transport costs rise.'],
      ['Some commuters may shift from private vehicles to public transport.', 'is a likely effect of costlier fuel for private vehicles.'],
    ],
  },
  {
    statement:
      'A large IT company has announced that it will hire fresh graduates from smaller towns and train them in new centres in those towns, instead of moving them to metro cities.',
    correct: ['Young graduates in smaller towns may find jobs without having to move to big cities.', 'The company is creating jobs where these graduates already live, so they need not relocate.'],
    wrong: [
      ['Metro cities have become too expensive for freshers.', 'may be a reason behind the decision, but a cause is not an effect.'],
      ['Other IT companies should also open centres in smaller towns.', "is a suggestion ('should'), not an effect."],
      ["The company's offices in metro cities will close.", 'does not follow; new centres are being added, nothing is said about closing others.'],
    ],
  },
  {
    statement: 'A city has decided to replace all its diesel buses with electric buses in phases over the next five years.',
    correct: ["Emissions from the city's public buses may decline gradually.", 'As diesel buses are replaced in phases, exhaust from the bus fleet falls step by step.'],
    wrong: [
      ['Diesel was very expensive in the city.', 'is an assumed cause, not stated and not an effect.'],
      ['All diesel vehicles will disappear from the city within five years.', 'over-generalises — only the city’s buses are being replaced.'],
      ["The city's air pollution will be eliminated.", 'over-reaches; buses are only one source of pollution.'],
    ],
  },
  {
    statement: 'A university has made 75% attendance compulsory for students to be allowed to sit for the semester examinations.',
    ask: 'not',
    correct: ['Every student will score higher marks in the examinations.', 'Better attendance may help, but higher marks for every student cannot follow from an attendance rule. This is NOT an effect.'],
    wrong: [
      ['Attendance in classes may go up.', 'is a likely effect, since students need 75% to sit the exams.'],
      ['Some students with low attendance may be barred from the examinations.', 'is a likely effect of enforcing the rule.'],
      ['Students who work part-time may find it harder to meet the requirement.', 'is a likely effect for students with other commitments.'],
    ],
  },
  {
    statement: "A well-known author has announced that the author's next novel will be released only as an e-book.",
    correct: null,
    wrong: [
      ['Printing presses across the country will close down.', 'over-reaches — one novel going digital cannot close the printing industry.'],
      ["The author's earlier books were not selling well.", 'is an assumed cause, not stated and not an effect.'],
      ['All authors will stop publishing printed books.', 'over-generalises from one author.'],
      ['Readers should buy e-book readers immediately.', "is advice ('should'), not an effect."],
    ],
  },
  {
    statement: 'A bank has introduced a facility that lets customers open a savings account entirely through a video call, without visiting a branch.',
    correct: ['Customers in remote areas may find it easier to open an account.', 'Customers no longer need to travel to a branch, which helps most those who live far from one.'],
    wrong: [
      ['Bank branches were overcrowded.', 'is an assumed reason, not an effect.'],
      ['The bank will close all its branches.', 'does not follow; the facility is an extra option.'],
      ["Customers will stop visiting the bank's branches for any service.", 'over-reaches — the facility covers only opening an account.'],
    ],
  },
  {
    statement: 'Heavy snowfall has blocked the only highway connecting a mountain district to the rest of the state for the past four days.',
    ask: 'not',
    correct: ['Prices of essential goods in the district may fall.', 'With supplies cut off, essential goods become scarce and prices tend to RISE. This points the wrong way, so it is NOT an effect.'],
    wrong: [
      ['Stocks of essential goods in the district may run short.', 'is a likely effect of the only supply route being blocked.'],
      ['Tourists in the district may be stranded.', 'is a likely effect of the road closure.'],
      ['Authorities may arrange to airlift essential supplies.', 'is a likely response to a district cut off by road.'],
    ],
  },
]
