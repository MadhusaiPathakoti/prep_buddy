import type { Item } from '../statementArguments'

/**
 * Hard Statement & Arguments: a short passage sets the context before the question, and the arguments are close calls — strong
 * ones that look weak (a practical difficulty, a side-effect) and weak ones that sound sensible (an over-claim, a false premise,
 * an employee's convenience against a public need).
 */
export const HARD: Item[] = [
  {
    statement:
      'Several states are considering a four-day working week for government offices, with longer hours on each working day. Supporters say it will cut commuting costs and energy use; critics worry about public services being unavailable on one more day every week. Should a four-day working week be introduced in government offices?',
    args: [
      ["Yes. Keeping offices closed one more day would reduce electricity use and employees' commuting costs.", true, 'gives a concrete, measurable benefit that is directly linked to the proposal, so it is strong.'],
      ['No. Citizens who depend on government offices for certificates and services would have one less day a week to get their work done.', true, 'points to a real cost borne by the public the offices exist to serve, so it is strong.'],
      ['Yes. Employees of many private companies already enjoy long weekends.', false, 'is only a comparison with private firms; what others enjoy is no reason for government offices to change, so it is weak.'],
    ],
  },
  {
    statement:
      'Parking shortage in the central market area of a city causes traffic jams every day. The city corporation has proposed converting the large public park in the area into a multi-level parking complex. Should the proposal be approved?',
    args: [
      ['Yes. Roadside parking in the area causes daily jams that waste the time and fuel of thousands of people.', true, 'is relevant and describes a serious, widespread problem the complex would ease, so it is strong.'],
      ['No. The park is the only large green space in the area; losing it would worsen air quality and leave residents with no open space.', true, 'points to a significant and lasting loss caused by the proposal, so it is strong.'],
      ['No. Extra parking space tends to draw more cars into the area, so the jams are likely to return.', true, 'raises a well-known consequence that defeats the aim of the proposal, so it is strong even though it sounds like a guess.'],
    ],
  },
  {
    statement:
      'Some educationists argue that board examination marks alone should not decide college admission, because state boards mark very differently. They propose that a common admission test be given equal weight. Should college admissions give equal weight to a common test and board marks?',
    args: [
      ['Yes. Since boards mark very differently, a common test would compare students from all boards on equal terms.', true, 'addresses exactly the unfairness described in the statement, so it is strong.'],
      ['No. Students would have to prepare for two major examinations, adding to pressure and to the need for costly coaching.', true, 'points to a real burden on students that follows from the proposal, so it is strong.'],
    ],
  },
  {
    statement:
      'A proposal suggests that all new government recruits should serve a compulsory two-year rural posting before being confirmed in service, to address the shortage of staff in villages. Should this be made compulsory?',
    args: [
      ['Yes. A rural posting will make every recruit honest and hard-working.', false, "makes a sweeping, unproven claim ('every recruit') and ignores the real aim of the proposal, so it is weak."],
      ['No. Recruits with young families may find living in villages inconvenient.', false, 'rests on the personal convenience of some employees, which does not outweigh a public need, so it is weak.'],
    ],
  },
  {
    statement:
      'With cases of online banking fraud rising, a suggestion has been made that banks should refund the full amount to customers in every case of online fraud, whoever was negligent. Should this be made a rule?',
    args: [
      ['Yes. Banks earn huge profits and can easily afford such refunds.', false, 'only shows that banks can pay, not that they should pay when the customer was at fault, so it is weak.'],
      ['No. Refunds regardless of negligence would encourage careless behaviour and could be misused through false claims.', true, 'points to a serious and likely consequence of the rule, so it is strong.'],
      ['Yes. Customers are never at fault in online fraud.', false, "is an absolute claim ('never') that is plainly false — customers sometimes share OTPs — so it is weak."],
    ],
  },
  {
    statement:
      'Government hospitals in many cities are overcrowded, and treatment at private hospitals is beyond the reach of poor families. The government is considering requiring all private hospitals to reserve 20% of their beds for poor patients at subsidised rates. Should this be done?',
    args: [
      ['Yes. It would give poor patients access to treatment without adding to the load on government hospitals.', true, 'addresses both problems described in the statement, so it is strong.'],
      ['No. Private hospitals may raise charges for other patients to make up for the loss.', true, 'points to a realistic side-effect that would hurt other patients, so it is strong.'],
      ['No. Private hospitals are businesses, and the government has no say in how businesses are run.', false, 'rests on a false premise — governments do regulate businesses, especially in health — so it is weak.'],
    ],
  },
  {
    statement:
      'A school has noticed that students spend breaks on their phones instead of playing, and there have been cases of cyberbullying. Should the use of mobile phones be completely banned within school premises, including during breaks?',
    args: [
      ['Yes. Phones distract students and have exposed them to cyberbullying on campus.', true, 'is directly backed by the problems the school has noticed, so it is strong.'],
      ['No. In an emergency, students may need to reach their parents quickly.', true, 'raises a genuine safety concern the ban must account for, so it is strong.'],
    ],
  },
  {
    statement:
      'Several countries have lowered the voting age to 16. Supporters in India say young people are directly affected by policies on education and jobs. Should India lower its voting age from 18 to 16?',
    args: [
      ['Yes. Since several countries have done it, India should do it too.', false, 'only imitates other countries without any reason of its own, so it is weak.'],
      ['No. At 16 most young people are still in school and may be easily influenced in their voting choices.', true, 'raises a relevant concern about the quality of the vote, so it is strong.'],
      ['Yes. Sixteen-year-olds are directly affected by policies on education and should have a say in them.', true, 'gives a relevant democratic reason drawn from the statement, so it is strong.'],
    ],
  },
  {
    statement:
      'A state gives free laptops to every student who passes Class 12. It has been suggested that the scheme be stopped and the money used instead to set up laboratories in government schools. Should this be done?',
    args: [
      ['Yes. Many students sell the free laptops or use them only for entertainment.', false, "is a generalisation with no evidence in the statement ('many students'), so it is weak."],
      ['No. For many poor students, the free laptop is their only access to online learning resources.', true, 'points to a real loss for students who depend on the scheme, so it is strong.'],
      ['Yes. A well-equipped laboratory serves every student of the school year after year, while a laptop serves one student.', true, 'is a sound comparison of how widely the money would benefit students, so it is strong.'],
    ],
  },
  {
    statement:
      'India has far fewer doctors per thousand people than recommended, and the shortage is worst in rural areas. Should the number of seats in medical colleges be doubled?',
    args: [
      ['Yes. More seats will produce more doctors over time and ease the shortage.', true, 'is directly linked to the problem in the statement, so it is strong.'],
      ['No. Without a matching increase in faculty and hospital facilities, doubling seats would lower the quality of medical training.', true, 'points to a serious practical drawback, so it is strong.'],
    ],
  },
  {
    statement:
      'Festival processions in a crowded old city often block roads for hours, including routes used by ambulances. Should festivals be celebrated only in designated public grounds instead of on the streets?',
    args: [
      ['Yes. Street celebrations block traffic, including ambulances, putting lives at risk.', true, 'is directly backed by the problem in the statement and concerns public safety, so it is strong.'],
      ['No. People have celebrated on the streets for generations.', false, 'rests only on tradition, which is no answer to the safety problem, so it is weak.'],
      ['No. There may not be enough open grounds in a crowded old city for every neighbourhood.', true, 'points to a practical problem that could make the rule unworkable, so it is strong.'],
    ],
  },
  {
    statement:
      'Domestic rice prices have risen sharply this year. The government is considering banning rice exports whenever domestic prices cross a set limit. Should such a ban be imposed?',
    args: [
      ['Yes. Keeping rice within the country would increase domestic supply and help bring prices down.', true, 'gives a direct, relevant benefit to consumers, so it is strong.'],
      ["No. Sudden export bans hurt farmers' earnings and India's reputation as a reliable supplier.", true, 'points to significant costs of the ban, so it is strong.'],
      ['Yes. Indians should eat Indian rice first.', false, 'is a slogan with no reasoning about prices or supply, so it is weak.'],
    ],
  },
  {
    statement:
      'Parents have complained that some government school teachers push students to join their private tuition classes. Should private tuition by government school teachers be banned?',
    args: [
      ['No. Government teachers are poorly paid and need the extra income.', false, 'is about the teachers’ income, which is a separate issue and does not answer the complaint, so it is weak.'],
      ['Yes. Teachers who run private tuition may neglect classroom teaching to push students towards their classes.', true, 'addresses the conflict of interest described in the statement, so it is strong.'],
    ],
  },
  {
    statement:
      'Voter turnout in big cities is often below 50%. It has been suggested that India allow citizens to vote in general elections through an app on their mobile phones. Should this be done?',
    args: [
      ['Yes. It is the modern way of doing things.', false, "calls the idea 'modern' without giving any benefit, so it is weak."],
      ['No. It is very difficult to ensure the secrecy of the vote and to prevent coercion when people vote on personal phones.', true, 'points to a serious threat to free and fair elections, so it is strong.'],
    ],
  },
  {
    statement:
      'Surveys show that many office employees answer work calls and emails late into the night, and report high stress. Should companies be required by law to let employees ignore work calls and emails after office hours?',
    args: [
      ['Yes. Constant availability after hours causes stress and burnout, which also lowers productivity.', true, 'is backed by the surveys and links the problem to the proposal, so it is strong.'],
      ['No. Truly dedicated employees will want to work after hours anyway.', false, 'is an unproven assumption about what dedication means and ignores the stress reported, so it is weak.'],
    ],
  },
  {
    statement:
      'A city is struggling to manage the growing amount of household waste. It has proposed a tax on households that generate more than a set quantity of waste each month. Should this be done?',
    args: [
      ['Yes. A tax would push households to reduce and segregate their waste.', true, 'gives a direct, relevant benefit, so it is strong.'],
      ["No. It would be very hard to measure each household's waste accurately.", true, 'points to a genuine practical difficulty that could make the tax unfair, so it is strong.'],
      ["No. Managing garbage is the municipality's job, not the households'.", false, 'ignores that households produce the waste and share responsibility for it, so it is weak.'],
    ],
  },
]
