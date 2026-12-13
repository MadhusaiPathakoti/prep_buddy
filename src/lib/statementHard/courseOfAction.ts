import type { Item } from '../courseOfAction'

/**
 * Hard Statement & Course of Action: passage statements with close calls — courses that sound responsible but are too vague or
 * aim at the wrong cause, courses that blame the wrong party, and partial fixes that still follow.
 */
export const HARD: Item[] = [
  {
    statement:
      'Rapid urban development and excessive construction activities are reducing the number of green spaces in cities. Trees and parks help improve air quality and maintain ecological balance, but because green areas are shrinking, these environmental benefits are decreasing and the available resources are not being used effectively.',
    courses: [
      ['The government must pay attention to the overall infrastructure of the city, as it needs upgradation.', false, 'sounds responsible but is vague and general; it does not address the specific problem of shrinking green spaces, so it does not follow.'],
      ['Local corporations must make proper plans for developing and preserving green spaces, as there is a lot of potential to improve the urban environment.', true, 'directly tackles the loss of green spaces and comes from the right authority, so it follows.'],
    ],
  },
  {
    statement:
      'According to a recent report, people now spend hours every day on social media and short videos instead of reading books, newspapers or informative articles. Experts believe this is reducing the habit of reading, so that people depend on others to tell them important information and their knowledge is not as deep as before.',
    courses: [
      ['Educational institutions should promote reading as a habit among students right from their early classes.', true, 'builds the reading habit at the age when habits form, so it follows.'],
      ['Parents must help their children come closer to reading by making books a part of their daily routine.', true, 'reinforces the habit at home, where much of the screen time happens, so it follows.'],
    ],
  },
  {
    statement:
      'A survey found that a large number of senior citizens in a city have lost money to online fraud, mainly because they are not familiar with safe digital banking practices.',
    courses: [
      ['Banks should hold digital-safety workshops for senior citizens.', true, 'tackles the cause identified by the survey — lack of familiarity — so it follows.'],
      ['Senior citizens should be barred from using online banking.', false, 'punishes the victims and takes away a useful service instead of making it safe, so it does not follow.'],
      ['The police should set up a dedicated helpline for senior citizens to report fraud quickly.', true, 'helps victims act fast, which improves the chance of recovering money, so it follows.'],
    ],
  },
  {
    statement:
      'Several small factories in an industrial area have been found running without fire-safety clearance. Last month, a fire in one of them injured many workers.',
    courses: [
      ['All factories in the state should be sealed immediately.', false, 'punishes factories across the state for a problem found in one area, so it does not follow.'],
      ['The fire department should inspect every factory in the area and give a short deadline to obtain clearance, sealing those that do not comply.', true, 'targets the factories at fault with a fair, enforceable step, so it follows.'],
      ['The government must strengthen the economy so that factories can afford safety equipment.', false, 'is vague and indirect; it does nothing about the immediate risk, so it does not follow.'],
    ],
  },
  {
    statement:
      'A lake that supplies drinking water to nearby villages has turned green because sewage from newly built housing colonies is being released into it.',
    courses: [
      ['The municipal body should stop the sewage flow and require the colonies to set up treatment plants.', true, 'stops the cause of the pollution, so it follows.'],
      ['Villagers should be supplied water by tankers until the lake water is safe again.', true, 'protects the villagers in the meantime, so it follows.'],
      ['The lake should be filled up to prevent further problems.', false, 'destroys the villages’ water source instead of cleaning it, so it does not follow.'],
    ],
  },
  {
    statement:
      'Students in the rural schools of a state score poorly in English, and an inquiry found that most of these schools have no trained English teacher.',
    courses: [
      ['The state should recruit and train English teachers for its rural schools.', true, 'fixes the cause found by the inquiry, so it follows.'],
      ['The education system of the country must be completely reformed.', false, 'is far too broad and vague for a specific shortage of English teachers, so it does not follow.'],
    ],
  },
  {
    statement:
      'Drowning incidents at a popular beach have risen this year. Most of them occurred along one stretch where strong currents are common.',
    courses: [
      ['Lifeguards should be posted and warning signs put up along the dangerous stretch.', true, 'targets the exact place where the drownings happen, so it follows.'],
      ['The state tourism department must promote other destinations in the state.', false, 'does nothing to make the beach safer, so it does not follow.'],
      ['Swimming along the dangerous stretch should be prohibited and the area marked off.', true, 'removes the risk at its source while keeping the rest of the beach open, so it follows.'],
    ],
  },
  {
    statement:
      'Because funds were released late, the construction of a flyover has been delayed by two years, causing daily traffic jams on the road below.',
    courses: [
      ['The authorities should ensure timely release of the remaining funds and fix a firm completion date.', true, 'removes the cause of the delay, so it follows.'],
      ['Traffic police should manage diversions on the road below until the flyover is ready.', true, 'eases the jams in the meantime, so it follows.'],
      ['The contractor should be blacklisted.', false, 'blames the contractor when the statement says the delay was caused by late funds, so it does not follow.'],
    ],
  },
  {
    statement:
      'The number of students choosing science in Class 11 in a district has fallen sharply. Most government schools in the district have no science laboratories.',
    courses: [
      ['Science laboratories should be set up in the government schools of the district.', true, 'removes the likely reason students avoid science, so it follows.'],
      ['Students should be persuaded through career counselling to choose science.', false, 'ignores the real obstacle — the missing laboratories — so persuasion alone will not help, and it does not follow.'],
    ],
  },
  {
    statement: 'Most complaints received by a bank are about long waiting times at branches for simple tasks such as updating passbooks.',
    courses: [
      ['The bank should install self-service passbook-printing kiosks at its branches.', true, 'lets customers finish the task without waiting in queues, so it follows.'],
      ['The bank should close the branches that receive the most complaints.', false, 'makes service worse instead of better, so it does not follow.'],
      ['The bank should show customers how to do such tasks on its mobile app.', true, 'takes simple tasks out of the branch queue, so it follows.'],
    ],
  },
  {
    statement: 'In a farming district, many children miss school during the harvest season because they help their families in the fields.',
    courses: [
      ['The school calendar in the district could be adjusted so that the long vacation falls in the harvest season.', true, 'is a practical way to stop children missing classes, so it follows.'],
      ['Parents who keep their children away from school should be jailed.', false, 'is far too harsh for families who depend on the harvest, so it does not follow.'],
    ],
  },
  {
    statement: 'Doctors report a rise in antibiotic resistance, which they link to people buying antibiotics from chemists without a prescription.',
    courses: [
      ['Chemists should be strictly required to sell antibiotics only on prescription, with penalties for violation.', true, 'blocks the practice that is causing the problem, so it follows.'],
      ['People should be made aware of the dangers of self-medication through campaigns.', true, 'reduces the demand for antibiotics without a prescription, so it follows.'],
      ['All chemist shops should be shut down.', false, 'is extreme and cuts off access to all medicines, so it does not follow.'],
    ],
  },
  {
    statement:
      "Because of a shortage of staff, a government hospital's diagnostic lab stays closed on weekends, and patients have to go to costly private labs.",
    courses: [
      ['The hospital should hire more technicians or arrange shifts so the lab can open on weekends.', true, 'removes the staff shortage that keeps the lab closed, so it follows.'],
      ['The government must increase the overall health budget of the country.', false, 'is too broad and indirect for one hospital’s weekend staffing, so it does not follow.'],
      ['Private labs should be ordered to test patients free of charge on weekends.', false, 'is impractical and unfair to the private labs, so it does not follow.'],
    ],
  },
  {
    statement:
      "Several cases of food poisoning have been reported from a popular street-food lane after the city's water supply there was found to be contaminated.",
    courses: [
      ['The municipality should fix the contaminated water supply in the lane at once.', true, 'removes the source of the problem, so it follows.'],
      ['Food stalls in the lane should be told to use only safe water for now and be checked by food inspectors.', true, 'protects customers while the supply is being fixed, so it follows.'],
      ['Street food should be banned in the whole city.', false, 'punishes vendors across the city for a problem in one lane, so it does not follow.'],
    ],
  },
  {
    statement: 'A day-night cricket match had to be stopped for an hour because of a floodlight failure at the stadium.',
    courses: [
      ['The cricket board must improve the overall standard of cricket in the country.', false, 'has nothing to do with a floodlight failure, so it does not follow.'],
      ['Day-night matches should be banned.', false, 'is an extreme reaction to one technical failure, so it does not follow.'],
    ],
  },
  {
    statement: "A state's electricity demand peaks on summer evenings, when the existing power plants cannot meet it, leading to frequent power cuts.",
    courses: [
      ['Industries should be encouraged, through lower tariffs, to shift some work away from the evening peak.', true, 'reduces demand exactly when supply falls short, so it follows.'],
      ['The state should arrange to buy additional power from other states for summer evenings.', true, 'adds supply exactly when it is needed, so it follows.'],
      ['The state should promote rooftop solar panels on homes.', false, 'adds power mainly in the daytime, not on evenings when the shortage occurs, so it does not follow.'],
    ],
  },
  {
    statement:
      'Many first-time borrowers in a district have defaulted on small loans because they took several loans from different lenders without realising the total burden.',
    courses: [
      ["Lenders should check a borrower's existing loans with credit bureaus before lending.", true, 'stops borrowers from piling up loans unnoticed, so it follows.'],
      ['Borrowers should be taught how to manage debt.', true, 'helps them understand the total burden before borrowing, so it follows.'],
      ['All lenders should be required to report their loans to credit bureaus.', true, 'makes the checks in course I possible, so it follows.'],
    ],
  },
  {
    statement: 'A government office has digitised all its records, but many of its older employees cannot use the new system, and work has slowed down.',
    courses: [
      ['The office should train its older employees to use the new system.', true, 'fixes the skill gap that is slowing the work, so it follows.'],
      ['The office should go back to paper records.', false, 'throws away the benefits of digitisation instead of solving the problem, so it does not follow.'],
    ],
  },
]
