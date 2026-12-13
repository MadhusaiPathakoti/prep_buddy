import type { DwType, DwTypeInfo, PyqEntry } from './types'

export const DW_TYPES: DwTypeInfo[] = [
  {
    type: 'email',
    label: 'Email Writing',
    icon: '📧',
    pattern: 'new',
    words: [110, 150],
    minutes: 7,
    marks: 10,
    blurb: 'Formal emails to a branch manager, a customer, a team or a community head: subject line, clear purpose, polite close.',
  },
  {
    type: 'situation',
    label: 'Situation Analysis',
    icon: '🧭',
    pattern: 'new',
    words: [110, 130],
    minutes: 10,
    marks: 10,
    blurb: 'A workplace or personal dilemma: identify the issue and stakeholders, weigh options, then commit to a course of action.',
  },
  {
    type: 'report',
    label: 'Report Writing',
    icon: '📰',
    pattern: 'new',
    words: [150, 200],
    minutes: 10,
    marks: 10,
    blurb: 'Newspaper or official reports on an event: headline, byline, dateline, then the 5 Ws and 1 H in the past tense.',
  },
  {
    type: 'precis',
    label: 'Précis Writing',
    icon: '✂️',
    pattern: 'new',
    words: [75, 110],
    minutes: 10,
    marks: 10,
    blurb: 'Condense a passage to about one-third of its length in your own words, with a title, keeping every key idea.',
  },
  {
    type: 'essay',
    label: 'Essay Writing',
    icon: '📝',
    pattern: 'old',
    words: [250, 300],
    minutes: 17,
    marks: 25,
    blurb: 'Banking, economy, technology and social-issue essays: introduction, 3 to 4 body arguments, balanced conclusion.',
  },
  {
    type: 'letter',
    label: 'Letter Writing',
    icon: '✉️',
    pattern: 'old',
    words: [130, 170],
    minutes: 13,
    marks: 25,
    blurb: 'Formal letters to a bank manager, an editor or HR: sender and receiver blocks, subject, body, formal sign-off.',
  },
]

export const typeInfo = (t: DwType): DwTypeInfo => DW_TYPES.find((d) => d.type === t)!

/**
 * Reported previous-year topics, as compiled by coaching sites from candidates' memory. SBI does not publish its descriptive
 * papers, so wording is approximate. 2024 is the first year reported with the email / report / précis / situation format.
 */
export const PYQS: PyqEntry[] = [
  { year: 2024, type: 'email', topic: 'Email to the city community head about volunteers from an NGO' },
  { year: 2024, type: 'email', topic: 'Email to the bank branch manager requesting an address update' },
  { year: 2024, type: 'report', topic: 'Newspaper correspondent’s report on a fire during a film shoot' },
  { year: 2024, type: 'situation', topic: 'Team leader facing a supervisor who shows bias (130 words)' },
  { year: 2024, type: 'situation', topic: 'Three close friends drifting apart: what would you do? (130 words)' },
  { year: 2024, type: 'precis', topic: 'Précis of a passage on the development of Artificial Intelligence' },

  { year: 2023, type: 'essay', topic: 'Education in rural areas: problems and solutions' },
  { year: 2023, type: 'letter', topic: 'Letter to the editor about non-functional street lights' },
  { year: 2023, type: 'letter', topic: 'Letter to the editor about problems in rural hospitals' },
  { year: 2023, type: 'letter', topic: 'Letter to the branch manager: ATM debited money but no cash was dispensed' },

  { year: 2022, type: 'essay', topic: 'Equal opportunities for all: steps taken' },
  { year: 2022, type: 'letter', topic: 'Letter to the branch manager to convert a minor account to a major account' },

  { year: 2021, type: 'essay', topic: 'Advantages of bank privatisation' },
  { year: 2021, type: 'essay', topic: 'Gender stereotyping' },
  { year: 2021, type: 'essay', topic: 'Importance of education for the economy' },
  { year: 2021, type: 'letter', topic: 'Letter to the HR manager applying for an HR Executive post' },
  { year: 2021, type: 'letter', topic: 'Letter to the editor on the death of a well-known actor' },
  { year: 2021, type: 'letter', topic: 'Letter to the manager about training for employees' },

  { year: 2020, type: 'essay', topic: 'Efficient use of natural resources' },
  { year: 2020, type: 'essay', topic: 'Pros and cons of online education' },
  { year: 2020, type: 'letter', topic: 'Letter to the editor urging youth to join the armed forces' },
  { year: 2020, type: 'letter', topic: 'Letter to the branch manager to close a bank account' },

  { year: 2019, type: 'essay', topic: 'Digital literacy' },
  { year: 2019, type: 'essay', topic: 'Impact of e-commerce on traditional business' },
  { year: 2019, type: 'essay', topic: 'Precautions to take while using online banking' },

  { year: 2018, type: 'essay', topic: 'Bitcoin' },
  { year: 2018, type: 'essay', topic: 'Monsoon' },

  { year: 2017, type: 'essay', topic: 'Positive and negative impacts of technology' },
  { year: 2017, type: 'essay', topic: 'Effect of social media' },

  { year: 2016, type: 'essay', topic: 'Pokémon Go' },
  { year: 2016, type: 'essay', topic: 'Positive effects of a hike in salary' },
  { year: 2016, type: 'essay', topic: 'Importance of the history of a nation' },

  { year: 2015, type: 'essay', topic: 'Pros and cons of One Rank One Pension' },
  { year: 2015, type: 'essay', topic: 'E-commerce: an ethical problem' },
  { year: 2015, type: 'essay', topic: 'India’s dependence on the monsoon' },
]

/** Themes the topics above fall into, with how often each has come up (all 35 reported topics, 2015-2024). */
export const PYQ_THEMES: { theme: string; count: number; examples: string; takeaway: string }[] = [
  {
    theme: 'Banking operations & customer service',
    count: 6,
    examples: 'ATM failed withdrawal, minor-to-major account, address update, closing an account, online banking safety, privatisation',
    takeaway: 'The single most reliable theme. Know the vocabulary of KYC, account types, grievance redressal and digital banking cold.',
  },
  {
    theme: 'Technology & digital economy',
    count: 8,
    examples: 'AI précis, digital literacy, e-commerce (twice), Bitcoin, social media, impact of technology, Pokémon Go',
    takeaway: 'Expect AI, UPI, cyber fraud and fintech. Prepare a balanced "benefits, risks, way forward" frame you can reuse.',
  },
  {
    theme: 'Social issues & education',
    count: 6,
    examples: 'Rural education, equal opportunities, gender stereotyping, education and the economy, online education, history',
    takeaway: 'Back each claim with one scheme or statistic you are sure of. Never invent numbers.',
  },
  {
    theme: 'Civic issues & public events',
    count: 6,
    examples: 'Street lights, rural hospitals, youth in armed forces, death of an actor, NGO volunteers email, film-shoot fire report',
    takeaway: 'Letters to the editor and news reports share one shape: what happened, its effect on people, what authorities should do.',
  },
  {
    theme: 'Workplace & interpersonal judgement',
    count: 4,
    examples: 'Biased supervisor, friends drifting apart, HR application, employee training',
    takeaway: 'Situation analysis rewards a calm, ethical, step-by-step response. Show empathy, then act; never escalate first.',
  },
  {
    theme: 'Economy, resources & environment',
    count: 5,
    examples: 'Natural resources, monsoon (twice), One Rank One Pension, salary hike',
    takeaway: 'Link every environment topic back to the economy, farmers and banks (credit, insurance, NPAs).',
  },
]
