import type { DwTask } from './types'

/**
 * SBI PO Mains-level descriptive practice. Names, numbers and addresses are placeholders. Model answers are checked to sit
 * inside their word range by scripts/verify-descriptive.ts.
 */
export const DW_TASKS: DwTask[] = [
  // ───────────────────────────── EMAIL ─────────────────────────────
  {
    id: 'email-address-update',
    type: 'email',
    title: 'Address update in a savings account',
    basedOn: 'Based on SBI PO 2024',
    level: 'moderate',
    theme: 'banking',
    prompt:
      'You have recently moved to a new city for work. Write an email to the Branch Manager of your home branch requesting that the residential address in your savings account be updated. Mention the documents you are attaching and ask how the change will be confirmed. (about 150 words)',
    points: [
      'Specific subject line with a masked account number',
      'Who you are and the account in question',
      'Reason for the change and the new address (placeholder)',
      'Documents attached as proof (Aadhaar / rent agreement / utility bill)',
      'Ask for confirmation by SMS/email and the time it will take',
      'Polite close with name and contact',
    ],
    model: `To: manager.xyzbranch@bank.in
Subject: Request to update residential address in savings account XXXX4821

Dear Sir/Madam,

I hold a savings account (no. XXXX4821) at your branch. I have recently been transferred to Pune by my employer and have moved there permanently, so I request you to update the residential address linked to my account.

My new address is Flat No. XX, ABC Residency, Baner, Pune – 411045. As proof, I have attached a self-attested copy of my Aadhaar card showing the new address and a copy of my registered rental agreement.

I would be grateful if you could confirm once the change has been made and let me know whether I need to complete any further KYC formality in person. I would also like to know the usual time taken to process such requests.

Thank you for your assistance.

Regards,
Ravi Kumar
Mobile: XXXXXX7890`,
    tip: 'Never type a real account number. Mask it (XXXX4821) — examiners expect it.',
  },
  {
    id: 'email-ngo-volunteers',
    type: 'email',
    title: 'NGO volunteers for a cleanliness drive',
    basedOn: 'Based on SBI PO 2024',
    level: 'moderate',
    theme: 'social',
    prompt:
      'You are the coordinator of an NGO that has organised 40 volunteers for a weekend cleanliness drive in your city. Write an email to the head of the city community welfare association seeking permission and support (space, waste-collection vans, publicity). (about 150 words)',
    points: [
      'Subject naming the drive and the date',
      'Introduce yourself and the NGO',
      'Details: date, time, area, number of volunteers',
      'Specific support required from the association',
      'Benefit to residents',
      'Request a reply / meeting; courteous close',
    ],
    model: `To: head.welfare@citycommunity.org
Subject: Permission and support for cleanliness drive on 21 December

Dear Mr Sharma,

I am writing on behalf of Green Steps Foundation, a non-profit working on urban sanitation. We have organised 40 trained volunteers to conduct a cleanliness drive in the Lake View and Market Road areas on Saturday, 21 December, from 7 am to 11 am.

To make the drive effective, we request the association's permission and support in three areas: a common space near the community hall to assemble and store equipment, two waste-collection vans from the municipal ward office, and announcements through the residents' group to encourage participation.

The drive will clear the drains before the winter and raise awareness about segregating household waste.

I would be glad to meet you this week to discuss the plan. Thank you for your consideration.

Regards,
Ananya Rao
Coordinator, Green Steps Foundation`,
  },
  {
    id: 'email-cyber-fraud-alert',
    type: 'email',
    title: 'Alert customers about a KYC-update scam',
    level: 'hard',
    theme: 'banking',
    prompt:
      'As the Branch Manager, you have learnt that several customers received fake SMS messages asking them to "update KYC" through a link. Write an email to all customers of your branch warning them about the scam and telling them what to do. (about 150 words)',
    points: [
      'Clear, urgent subject line',
      'What the scam looks like',
      'Bank never asks for OTP / PIN / link-based KYC',
      'What to do if they clicked or shared details (helpline, block card, cybercrime 1930)',
      'Legitimate way to update KYC',
      'Reassuring close',
    ],
    model: `To: Customers of XYZ Branch
Subject: Beware of fake "KYC update" messages – do not click links

Dear Customer,

Several customers of our branch have recently received SMS messages claiming that their account will be blocked unless they "update KYC" through a link. These messages are fraudulent and have not been sent by the bank.

Please note that the bank never asks for your OTP, PIN, password or card details, and never sends links for KYC updates. Do not click such links or call the numbers mentioned in them.

If you have already shared any details, immediately block your card through our official app or the toll-free number printed on your card, and report the incident on the national cybercrime helpline 1930.

KYC can be updated only at the branch or through the bank's official app and website.

Thank you for staying alert.

Regards,
Branch Manager, XYZ Branch`,
    tip: 'Warning emails should put the action in short, separate sentences so a customer can act on them quickly.',
  },
  {
    id: 'email-team-target',
    type: 'email',
    title: 'Motivate a team that missed its target',
    level: 'moderate',
    theme: 'workplace',
    prompt:
      'Your branch missed its quarterly target for opening new savings accounts by 20%. As Branch Manager, write an email to your team acknowledging their effort, explaining the shortfall and setting out a plan for the next quarter. (about 150 words)',
    points: [
      'Positive, professional subject',
      'Acknowledge effort first',
      'State the shortfall honestly, with reasons',
      'Two or three concrete actions for next quarter',
      'Invite ideas; motivating close',
    ],
    model: `To: Team, XYZ Branch
Subject: Q3 savings account target – review and plan for Q4

Dear Team,

Thank you for your hard work this quarter. Despite staff shortages during the festival season, you handled record footfall at the counters with patience.

However, we fell 20% short of our target for new savings accounts. The main reasons were fewer outreach camps and delays in completing KYC for walk-in customers.

For the next quarter, I propose three steps. First, we will hold two outreach camps a month in nearby colleges and housing societies. Second, one officer will handle account opening exclusively on weekday mornings. Third, we will follow up every incomplete application within 48 hours.

I welcome your suggestions in Friday's meeting. I am confident that, together, we will exceed our target next quarter.

Regards,
Meera Iyer
Branch Manager`,
  },
  {
    id: 'email-loan-delay',
    type: 'email',
    title: 'Complaint about a delayed education loan',
    level: 'moderate',
    theme: 'banking',
    prompt:
      'Your education loan was sanctioned six weeks ago, but the first instalment has not been released to your university, which has now sent you a late-fee notice. Write an email to the bank\'s Grievance Redressal Officer. (about 150 words)',
    points: [
      'Subject with loan reference',
      'Sanction date and amount; what was promised',
      'Consequence of the delay (late fee, risk to admission)',
      'Previous follow-ups made',
      'Clear request with a deadline',
      'Close; attachments mentioned',
    ],
    model: `To: grievance.officer@bank.in
Subject: Delay in disbursal of sanctioned education loan, ref. EDU/XXXX/2026

Dear Sir/Madam,

My education loan of ₹6,00,000 was sanctioned by your Kothrud branch on 28 October. I was told that the first instalment of ₹1,50,000 would be paid directly to my university within ten working days.

Six weeks later, the amount has still not been released. My university has now issued a notice levying a late fee of ₹5,000 and has warned that my registration for the next semester may be withheld.

I visited the branch twice and was told that the file was "under process", but no reason for the delay was given.

I request you to look into the matter and ensure the payment reaches the university by 20 December. Copies of the sanction letter and the university's notice are attached.

Yours sincerely,
Priya Nair
Mobile: XXXXXX3456`,
  },

  // ─────────────────────────── SITUATION ───────────────────────────
  {
    id: 'sit-biased-supervisor',
    type: 'situation',
    title: 'A supervisor who plays favourites',
    basedOn: 'Based on SBI PO 2024',
    level: 'hard',
    theme: 'workplace',
    prompt:
      'You are a team leader. Your supervisor consistently gives the best assignments and praise to one member of your team, while others who perform equally well are overlooked. Morale is falling. What would you do? (about 130 words)',
    points: [
      'Name the problem and its effect on the team',
      'Check facts: gather examples, avoid assumptions',
      'Speak privately and respectfully with the supervisor',
      'Propose a fair system (rotation, shared criteria)',
      'Support the team meanwhile; escalate to HR only if nothing changes',
      'Outcome: fairness and morale restored',
    ],
    model: `The real problem here is not one favoured colleague but the sense of unfairness that is lowering the whole team's morale and, in time, its performance.

First, I would gather facts: the assignments given over the last two months and the results each member achieved, so that I speak from evidence rather than feelings.

Next, I would meet my supervisor privately and present the data respectfully, focusing on the team's motivation, not on accusing anyone. I would suggest a transparent system, such as rotating key assignments and recognising work on clear, shared criteria.

Meanwhile, I would make sure my own team members are credited for their work in reviews and meetings.

If nothing changes, I would approach HR formally. This approach protects fairness while preserving working relationships.`,
    tip: 'Start with facts and a private conversation. Escalation is the last step, never the first.',
  },
  {
    id: 'sit-friends-drifting',
    type: 'situation',
    title: 'Three friends drifting apart',
    basedOn: 'Based on SBI PO 2024',
    level: 'moderate',
    theme: 'social',
    prompt:
      'You and two school friends were inseparable, but since you all started working in different cities, you rarely talk, and a recent misunderstanding has made things awkward. What would you do to save the friendship? (about 130 words)',
    points: [
      'Recognise the cause: distance, busy jobs, unresolved misunderstanding',
      'Take the first step instead of waiting',
      'Clear the misunderstanding honestly, apologise for your part',
      'Create a regular routine to stay in touch',
      'Plan a meeting in person',
      'Reflection on what friendship needs',
    ],
    model: `Friendships rarely end with a quarrel; they fade through silence. Here, distance and busy jobs have reduced contact, and an unresolved misunderstanding has made each of us wait for the other to call.

I would take the first step. I would call both friends individually, without assigning blame, and ask openly what had hurt them. Where I was at fault, I would apologise sincerely and explain my side calmly.

Once the air was clear, I would suggest a simple routine: a fifteen-minute video call every Sunday and a shared group for everyday updates.

Finally, I would plan a weekend trip back to our hometown during the next long holiday.

Good friendships need effort, not just shared memories, and someone has to make the first move.`,
  },
  {
    id: 'sit-angry-customer',
    type: 'situation',
    title: 'An angry senior citizen at the counter',
    level: 'moderate',
    theme: 'banking',
    prompt:
      'You are a Probationary Officer. An elderly customer is shouting at the counter because his pension has not been credited for two months and he has been sent from one desk to another. Other customers are watching. How would you handle the situation? (about 130 words)',
    points: [
      'Stay calm; move him to a quiet seat; show respect',
      'Listen fully, apologise for the inconvenience',
      'Check the account and pension status yourself',
      'Fix it or escalate with a clear timeline; give a reference number',
      'Follow up personally',
      'Systemic fix so others do not face the same',
    ],
    model: `An upset senior citizen needs reassurance first and a solution second.

I would walk up to him, greet him politely and offer him a seat and water in my cabin, away from the crowd. I would listen to his entire complaint without interrupting and apologise for the trouble he has faced.

Next, I would check his account and the pension credit status myself, rather than sending him to another desk. If the problem lies with a missing life certificate or a mismatch in records, I would complete the formality on the spot. If it requires the pension processing centre, I would raise a complaint, give him the reference number and a clear timeline, and take his phone number.

I would call him personally once the amount is credited, and suggest a single help desk for senior citizens.`,
  },
  {
    id: 'sit-colleague-error',
    type: 'situation',
    title: 'You notice a colleague’s cash error',
    level: 'hard',
    theme: 'workplace',
    prompt:
      'At the end of the day you notice that a close colleague has made an error in a cash transaction that led to a shortfall of ₹15,000. Your colleague asks you not to report it and promises to "adjust it quietly" next week. What would you do? (about 130 words)',
    points: [
      'Recognise the ethical issue: integrity of bank records',
      'Refuse to hide it, but be supportive',
      'Encourage the colleague to report it themselves, immediately',
      'Report through the proper channel if they refuse',
      'Help trace the transaction / customer',
      'Integrity over personal loyalty',
    ],
    model: `This is a test of integrity. Hiding a cash shortfall, even for a friend, would mean falsifying the bank's records, and an "adjustment" next week could create a bigger problem.

I would speak to my colleague calmly and explain that honest mistakes are treated far more leniently than concealed ones. I would encourage him to report the error to the Branch Manager the same evening, and offer to go with him.

Together, we would review the day's vouchers and CCTV records to trace the customer who received the excess amount, so the money could be recovered.

If he still refused, I would inform the manager myself, because protecting the bank and its customers comes before personal loyalty.

A true friend helps a colleague correct a mistake, not hide it.`,
    tip: 'Ethics questions have one right direction: transparency. Show empathy, but do not compromise.',
  },
  {
    id: 'sit-deadline-clash',
    type: 'situation',
    title: 'Two urgent tasks, one evening',
    level: 'moderate',
    theme: 'workplace',
    prompt:
      'At 4 pm your manager asks you to prepare a loan-recovery report due the same evening, but you have already promised a customer that you would complete her home-loan disbursal paperwork today so she can pay the builder tomorrow. What would you do? (about 130 words)',
    points: [
      'Assess both: deadlines and consequences of missing each',
      'Inform the manager honestly about the commitment',
      'Ask for help / delegation, or negotiate a deadline',
      'Prioritise the time-bound customer commitment',
      'Complete both if possible; communicate clearly',
      'Lesson in planning',
    ],
    model: `Both tasks matter, so the first step is to judge which delay would cause more harm.

The customer's disbursal is time-bound: if it is not completed today, she may miss her payment to the builder and suffer a penalty. The report is internal, and its deadline might be adjusted by a few hours.

I would immediately inform my manager of my commitment to the customer, without making excuses, and ask whether the report could be submitted by 10 am tomorrow, or whether a colleague could compile the data while I complete the paperwork.

I would finish the disbursal first, then work on the report and send it as soon as possible.

Communicating early, instead of silently missing a deadline, keeps both the customer's and the manager's trust.`,
  },

  // ───────────────────────────── REPORT ─────────────────────────────
  {
    id: 'report-film-fire',
    type: 'report',
    title: 'Fire during a film shoot',
    basedOn: 'Based on SBI PO 2024',
    level: 'moderate',
    theme: 'governance',
    prompt:
      'As a correspondent for a city newspaper, write a report on a fire that broke out on the set of a film being shot at a studio in your city. Two crew members were injured. (150–200 words)',
    points: [
      'Headline, byline, dateline',
      'Lead: what, where, when, casualties',
      'Cause (suspected) and how it spread',
      'Rescue / fire brigade response; time to control',
      'Eyewitness / official statement',
      'Investigation, safety advisory, current status',
    ],
    model: `Fire Breaks Out on Film Set at City Studio; Two Crew Members Injured

By Staff Reporter

Mumbai, 12 December: A fire broke out on the set of an under-production Hindi film at Film City, Goregaon, on Thursday afternoon, injuring two crew members.

The fire started at around 2.30 pm on a large wooden set built for a market sequence. According to fire officials, a short circuit in the lighting equipment is suspected to have caused it. The flames spread quickly because of the plywood and cloth used in the set.

Four fire tenders reached the spot within fifteen minutes, and the fire was brought under control by 4 pm. About 150 people present on the set, including the lead actors, were evacuated safely. Two light technicians suffered minor burns and were taken to a nearby hospital, where their condition is reported to be stable.

"We heard a loud spark from the lights and within minutes the set was on fire," said an assistant director.

The police have registered a case, and the fire department has begun an inquiry into whether safety norms were followed. Shooting at the studio has been suspended for two days.`,
    tip: 'Report the facts; keep your opinion out. A short quote makes the report feel real.',
  },
  {
    id: 'report-financial-literacy-camp',
    type: 'report',
    title: 'Financial literacy camp in a village',
    level: 'moderate',
    theme: 'banking',
    prompt:
      'Your bank branch organised a financial literacy camp in a nearby village. As the officer in charge, write a report for the bank\'s internal newsletter. (150–200 words)',
    points: [
      'Title, name/designation, date and place',
      'Purpose of the camp',
      'Topics covered (saving, digital payments, fraud, insurance, loans)',
      'Participation and activities',
      'Outcomes: accounts opened, enrolments',
      'Feedback and next steps',
    ],
    model: `Financial Literacy Camp Reaches 300 Villagers in Rampur

Report by: Amit Verma, Assistant Manager, XYZ Branch
Date: 10 December 2026

Our branch organised a day-long financial literacy camp at the Gram Panchayat Hall, Rampur, on 8 December. The aim was to help villagers use formal banking services safely and confidently.

About 300 residents, including 120 women from local self-help groups, attended. Officers explained the benefits of regular saving, how to use UPI for small payments, and the government's insurance and pension schemes for low-income families. A special session on fraud showed participants how to recognise fake calls asking for OTPs.

Interactive stalls helped villagers open accounts, link Aadhaar and download the bank's mobile app with the help of our staff.

By the end of the day, 64 new savings accounts were opened and 110 enrolments were made under the insurance schemes. Participants requested a follow-up session on loans for small businesses and dairy farming.

The branch plans to hold similar camps every quarter in neighbouring villages and to train two local business correspondents to continue the effort.`,
  },
  {
    id: 'report-flood-relief',
    type: 'report',
    title: 'Floods disrupt banking services',
    level: 'hard',
    theme: 'environment',
    prompt:
      'Heavy rain has flooded several districts of your state, and many bank branches and ATMs are shut. As a newspaper reporter, write a report on the situation and the steps banks are taking. (150–200 words)',
    points: [
      'Headline, byline, dateline',
      'Extent of flooding and disruption to banking',
      'Effect on people: cash shortage, wages, pensions',
      'Relief steps: mobile vans, business correspondents, moratorium',
      'Statement from an official',
      'What happens next',
    ],
    model: `Floods Shut 140 Bank Branches in Coastal Districts; Mobile Vans Deployed

By Our Correspondent

Bhubaneswar, 5 September: Torrential rain over the past four days has flooded large parts of five coastal districts, forcing 140 bank branches and nearly 400 ATMs to shut.

With roads cut off and electricity supply disrupted, thousands of residents have been left without access to cash. Daily-wage workers and pensioners have been the worst affected, as many depend on branch counters for withdrawals.

To ease the situation, banks have deployed mobile ATM vans in relief camps and asked business correspondents to provide doorstep cash services in villages. The State Level Bankers' Committee has also announced that borrowers in the affected areas may seek a three-month moratorium on loan instalments.

"Our priority is to ensure that no family is left without money for food and medicine," a senior official of the committee said.

Branches will reopen as water recedes, and banks have been asked to assess damage to records and equipment within a week.`,
  },
  {
    id: 'report-cyber-awareness-week',
    type: 'report',
    title: 'Cyber-security awareness week at college',
    level: 'moderate',
    theme: 'technology',
    prompt:
      'Your college held a week-long cyber-security awareness programme in collaboration with a public sector bank. Write a report for the college magazine. (150–200 words)',
    points: [
      'Title, reporter, date',
      'Who organised it and why',
      'Key sessions and speakers (generic)',
      'Activities: quiz, mock phishing test, poster contest',
      'Participation and student response',
      'Takeaways and future plans',
    ],
    model: `Cyber Safety Week Teaches Students to Outsmart Online Fraud

By Kavya Menon, Student Editor
15 November 2026

The Commerce Department, in collaboration with a public sector bank, held a Cyber Safety Week on campus from 4 to 9 November. The programme aimed to make students aware of online fraud, which increasingly targets young people using digital payments.

The week opened with a talk by the bank's regional IT security officer on common scams such as phishing links, fake job offers and UPI "collect request" fraud. A cybercrime police officer later explained how victims can report fraud on the national helpline 1930 and the official cybercrime portal.

Students also took part in a quiz, a poster competition and a "spot the fake message" challenge, in which many were surprised by how genuine the fraudulent messages looked.

More than 600 students attended across the six days. The principal announced that a short module on digital safety will be added to the first-year orientation programme from next year.`,
  },
  {
    id: 'report-branch-audit',
    type: 'report',
    title: 'Customer-service audit of your branch',
    level: 'hard',
    theme: 'workplace',
    prompt:
      'Your Regional Office has asked you to report on why customer complaints at your branch rose by 30% in the last quarter. Write a formal report with findings and recommendations. (150–200 words)',
    points: [
      'To/From/Date/Subject block',
      'Introduction: purpose and method',
      'Findings with figures',
      'Causes',
      'Recommendations, numbered',
      'Conclusion',
    ],
    model: `To: The Regional Manager, Regional Office
From: Branch Manager, XYZ Branch
Date: 12 December 2026
Subject: Rise in customer complaints, July–September 2026

Introduction
As directed, I reviewed the 186 complaints received last quarter, a 30% rise over the previous quarter, and spoke to staff and customers.

Findings
1. Nearly half the complaints concerned long waiting times at the cash and passbook counters.
2. About a quarter related to failed UPI and ATM transactions that were not resolved within the prescribed time.
3. Several customers complained that they did not receive updates after lodging a complaint.

Causes
Two officers were on long leave, the passbook printer was out of order for three weeks, and complaints were tracked in a register rather than the online system.

Recommendations
1. Post one temporary officer until staff strength is restored.
2. Install a second passbook kiosk.
3. Log every complaint online and send SMS updates.
4. Review pending complaints at a ten-minute meeting every morning.

Conclusion
With these steps, I expect complaints to fall to earlier levels within two months.`,
  },

  // ───────────────────────────── PRÉCIS ─────────────────────────────
  {
    id: 'precis-ai',
    type: 'precis',
    title: 'The development of Artificial Intelligence',
    basedOn: 'Based on SBI PO 2024',
    level: 'hard',
    theme: 'technology',
    prompt: 'Write a précis of the following passage in about one-third of its length, and give it a suitable title.',
    passage: `Artificial Intelligence, once a subject confined to science fiction and university laboratories, has moved rapidly into everyday life. Early AI systems in the 1950s and 1960s followed rigid rules written by programmers and could solve only narrow problems such as playing chess or proving simple theorems. Progress was slow, and periods of high expectation were often followed by disappointment and reduced funding, phases researchers came to call "AI winters".

The turning point came in the last two decades with three developments: the availability of enormous amounts of digital data, far more powerful computer chips, and new learning methods that allow machines to find patterns on their own instead of following fixed instructions. As a result, AI can now recognise speech, translate languages, detect diseases in medical scans and write text that reads as though a human produced it.

For banks and businesses, the benefits are considerable. AI helps detect fraudulent transactions within seconds, answers routine customer queries at any hour and assesses credit risk using a wider range of information. Governments use it to deliver services more efficiently, and farmers receive advice on crops and weather on their phones.

Yet the technology raises serious concerns. AI systems can repeat the biases present in the data they learn from, leading to unfair decisions in hiring or lending. Many routine jobs may disappear faster than new ones are created, and the misuse of AI to create fake videos and spread false information threatens public trust. The challenge, therefore, is not to slow innovation but to guide it, through clear regulation, investment in reskilling workers and a commitment to transparency, so that AI serves society as a whole.`,
    words: [80, 100],
    points: [
      'Title capturing the central idea',
      'Early AI: rule-based, narrow, slow, "AI winters"',
      'Breakthrough: data, computing power, self-learning methods',
      'Present uses across fields',
      'Benefits for banks, governments, farmers',
      'Risks: bias, job loss, misinformation',
      'Conclusion: guide AI through regulation, reskilling, transparency',
    ],
    model: `Title: AI – Great Promise, Greater Responsibility

Early Artificial Intelligence followed fixed rules, handled only narrow tasks and advanced unevenly. Recently, vast data, powerful chips and self-learning methods have transformed it, enabling machines to understand speech, translate, diagnose illness and write human-like text. It now helps banks detect fraud and assess credit, improves government services and advises farmers. However, AI can reproduce bias, may eliminate jobs faster than it creates them and can spread falsehoods. Society must therefore guide rather than stop its growth, through regulation, reskilling and transparency, so that everyone benefits.`,
    tip: 'The passage is about 275 words, so aim for about 90. Your title should state the passage’s conclusion, not just its subject.',
  },
  {
    id: 'precis-financial-inclusion',
    type: 'precis',
    title: 'Financial inclusion',
    level: 'moderate',
    theme: 'banking',
    prompt: 'Write a précis of the following passage in about one-third of its length, and give it a suitable title.',
    passage: `For a long time, a large section of India's population remained outside the formal banking system. Small farmers, daily-wage workers and women in rural areas depended on moneylenders who charged very high rates of interest, and they kept their savings in cash at home, where it earned nothing and was easily lost or stolen. Without a bank account, they could not receive government benefits directly, build a credit history or obtain insurance.

Financial inclusion aims to change this by providing affordable banking, credit, insurance and pension services to everyone, especially the poor. Over the past decade, India has made remarkable progress. Hundreds of millions of zero-balance accounts have been opened, and government subsidies and wages are now transferred directly into them, reducing leakages and corruption. The spread of mobile phones, biometric identity and low-cost digital payments has allowed even a roadside vendor to receive money instantly.

However, opening an account is only the first step. Many accounts remain dormant because their holders do not see a reason to use them or do not trust the system. Low financial literacy makes people vulnerable to fraud, and small borrowers still find it difficult to get loans without collateral. In remote areas, the nearest branch or ATM may be many kilometres away.

True inclusion, therefore, requires more than numbers. Banks must design simple products suited to irregular incomes, business correspondents must reach villages regularly, and sustained awareness programmes must teach people how to save, borrow and transact safely. Only when the poor actively use financial services to improve their lives can inclusion be called a success.`,
    words: [75, 95],
    points: [
      'Title',
      'Earlier exclusion and its costs (moneylenders, unsafe cash, no benefits/credit)',
      'Meaning of financial inclusion',
      'Progress: accounts, direct transfers, digital payments',
      'Gaps: dormant accounts, low literacy, credit access, distance',
      'Conclusion: usage, suitable products, outreach and literacy',
    ],
    model: `Title: From Bank Accounts to Real Inclusion

Many poor Indians long depended on costly moneylenders, kept idle, unsafe cash and missed direct benefits, credit and insurance. Financial inclusion aims to give everyone affordable financial services, and India has progressed rapidly: crores of basic accounts now receive subsidies directly, and phones, biometric identity and cheap digital payments let even small vendors transact instantly. Yet many accounts lie unused, low awareness invites fraud, collateral-free credit is scarce and remote areas lack banking points. Real inclusion needs simple products, regular outreach and financial education, so that the poor actively use these services.`,
  },
  {
    id: 'precis-climate-agriculture',
    type: 'precis',
    title: 'Climate change and Indian farming',
    level: 'hard',
    theme: 'environment',
    prompt: 'Write a précis of the following passage in about one-third of its length, and give it a suitable title.',
    passage: `Agriculture supports nearly half of India's workforce, and yet it remains highly exposed to the weather. More than half of the country's cultivated land depends on rainfall rather than irrigation, which means that the timing and quantity of the monsoon can decide whether millions of families prosper or fall into debt. Climate change is making this dependence far more dangerous.

Scientists have observed that rainfall is becoming more erratic: long dry spells are now frequently interrupted by short bursts of extremely heavy rain, which cause floods rather than replenishing the soil. Rising temperatures, especially during the wheat-growing season, reduce yields, while heatwaves damage crops and livestock alike. Coastal farmers face another threat in the form of rising sea levels, which push salt water into their fields.

The consequences extend well beyond the farm. When harvests fail, food prices rise for everyone, rural incomes fall and demand for industrial goods slows. Banks face a growing number of farm loans that cannot be repaid, and governments must spend heavily on relief and loan waivers, leaving less money for long-term investment.

Adaptation is possible, but it requires a coordinated effort. Farmers need seeds that can withstand heat and drought, better weather forecasts delivered to their phones, and efficient irrigation methods such as drip systems that save water. Crop insurance must pay claims quickly and fairly. Banks can support the transition by offering credit for climate-friendly practices, and research institutions must work closely with farmers in the field. With such measures, Indian agriculture can become resilient rather than vulnerable.`,
    words: [75, 95],
    points: [
      'Title',
      'Agriculture employs many but depends on rain',
      'Climate effects: erratic rain, heat, salinity',
      'Wider effects: prices, incomes, banks\' bad loans, fiscal burden',
      'Solutions: resilient seeds, forecasts, efficient irrigation, insurance, credit, research',
      'Conclusion: resilience is achievable',
    ],
    model: `Title: Making Indian Farming Climate-Resilient

Indian agriculture employs almost half the workforce but depends largely on the monsoon, a risk that climate change is deepening. Rainfall now swings between dry spells and floods, heat cuts yields and rising seas salt coastal fields. Crop failure raises food prices, lowers rural incomes, increases unpaid farm loans and diverts government money to relief. Farming can adapt through hardy seeds, mobile weather alerts, water-saving irrigation, prompt insurance, bank credit for climate-friendly practices and close research support. Together, these can make the sector resilient.`,
  },
  {
    id: 'precis-work-from-home',
    type: 'precis',
    title: 'The changing workplace',
    level: 'moderate',
    theme: 'workplace',
    prompt: 'Write a précis of the following passage in about one-third of its length, and give it a suitable title.',
    passage: `The pandemic forced millions of office workers to work from home almost overnight, and what began as an emergency arrangement has permanently changed how many organisations think about work. Companies discovered that a large share of tasks, from accounting to customer support, could be performed remotely without any loss of productivity, and in some cases with better results.

Employees, too, found clear advantages. Freed from long daily commutes, they saved time and money and could spend more hours with their families. Many reported less stress and greater control over their schedules. For employers, remote work reduced the cost of office space and made it possible to hire talented people from small towns who were unwilling or unable to move to large cities.

The arrangement is not without drawbacks, however. Without the natural interactions of an office, younger employees often miss the informal guidance they would receive from experienced colleagues, and teamwork and creativity can suffer. The boundary between work and home tends to blur, so that many people end up working longer hours and feeling constantly available. Security is another concern, because sensitive data accessed over home networks is more vulnerable to cyber attacks.

As a result, most organisations are now adopting a hybrid model, in which employees spend some days in the office for collaboration and training, and work from home on others. The success of this model depends on clear policies, trust between managers and staff, and investment in secure technology.`,
    words: [70, 90],
    points: [
      'Title',
      'Pandemic shift; productivity maintained',
      'Benefits for employees and employers',
      'Drawbacks: mentoring, teamwork, burnout, data security',
      'Hybrid model and what it needs',
    ],
    model: `Title: The Rise of Hybrid Work

The pandemic moved office work home, showing that many jobs can be done remotely without losing productivity. Employees saved time and money and gained flexibility, while employers cut office costs and could hire talent from small towns. However, remote work deprives young staff of mentoring, weakens teamwork, blurs work-home boundaries and exposes data to cyber attacks. Most organisations are therefore adopting a hybrid model, whose success depends on clear policies, mutual trust and secure technology.`,
  },

  // ───────────────────────────── ESSAY ─────────────────────────────
  {
    id: 'essay-rural-education',
    type: 'essay',
    title: 'Education in rural areas: problems and solutions',
    basedOn: 'SBI PO 2023',
    level: 'moderate',
    theme: 'social',
    prompt: 'Write an essay on "Education in Rural Areas: Problems and Solutions". (250–300 words)',
    points: [
      'Introduction: why rural education matters for the economy',
      'Problems: infrastructure, teacher shortage/absenteeism, poverty and dropouts, learning gaps',
      'Problems: digital divide, girls\' education',
      'Solutions: teachers and training, mid-day meals/scholarships, digital classrooms',
      'Role of community and private sector/CSR',
      'Balanced, forward-looking conclusion',
    ],
    model: `Nearly two-thirds of India's population lives in villages, so the country's future depends heavily on how well rural children are educated. Although enrolment has risen sharply in recent decades, the quality of rural education still lags far behind that of cities.

The first problem is infrastructure. Many village schools lack enough classrooms, clean toilets, libraries and laboratories. The second is the shortage of qualified teachers; a single teacher often handles several classes, and absenteeism is common. Poverty adds to the difficulty, as children are frequently withdrawn from school to work in fields or care for siblings, and girls drop out early because of safety concerns and household duties. As a result, surveys repeatedly find that many children in higher classes struggle to read simple texts or solve basic arithmetic.

The pandemic exposed another gap: the digital divide. While urban students moved to online classes, many rural students had no smartphone or reliable internet connection.

These problems can be solved. Recruiting and training local teachers, with incentives for working in remote areas, would improve both attendance and teaching quality. Schemes such as mid-day meals and scholarships for girls keep children in school and should be strengthened. Smart classrooms, solar-powered digital content and community learning centres can narrow the digital gap. Village panchayats and parents must be involved in monitoring schools, and companies can contribute through their CSR funds.

In conclusion, rural education is not a charity but an investment in the nation's productivity. With committed teachers, better facilities and active community participation, India can ensure that a child's village no longer decides the limits of his or her future.`,
    tip: 'For "problems and solutions" essays, match each solution to a problem you named. It shows structure.',
  },
  {
    id: 'essay-digital-payments',
    type: 'essay',
    title: 'Digital payments: opportunities and risks',
    level: 'moderate',
    theme: 'technology',
    prompt: 'Write an essay on "Digital Payments in India: Opportunities and Risks". (250–300 words)',
    points: [
      'Introduction: UPI and the scale of the shift',
      'Opportunities: convenience, inclusion, transparency, small businesses',
      'Opportunities: data for credit, formal economy',
      'Risks: fraud, data privacy, digital divide, outages',
      'Way forward: literacy, security, grievance redressal',
      'Conclusion',
    ],
    model: `In less than a decade, India has become one of the world's leaders in digital payments. A vegetable seller with a printed QR code and a customer with a basic smartphone can now complete a transaction in seconds, a change made possible largely by the Unified Payments Interface (UPI).

The opportunities are significant. Digital payments are fast, available round the clock and cheap, saving people the time and cost of handling cash. They have brought millions of first-time users into the formal financial system and allowed small traders to accept payments from anyone. Because every transaction leaves a record, the economy becomes more transparent, tax evasion becomes harder and government benefits reach the right people. Over time, a merchant's digital transaction history can also help banks offer him credit without collateral.

However, the growth has brought risks. Online frauds, such as fake payment requests, phishing links and calls seeking OTPs, target especially new and elderly users. Large amounts of personal financial data raise concerns about privacy and misuse. People without smartphones, internet access or digital skills risk being left behind, and technical outages can halt payments across the country.

The way forward lies in balancing growth with safety. Banks and payment companies must strengthen fraud detection and make complaint resolution quick and simple. Sustained digital-literacy campaigns, in local languages, should teach users never to share OTPs or approve unknown requests. A strong data-protection framework and reliable backup systems are equally essential.

In conclusion, digital payments have the power to make India's economy more efficient and inclusive. Their full promise will be realised only when every user can transact not just easily, but safely.`,
  },
  {
    id: 'essay-ai-jobs',
    type: 'essay',
    title: 'Artificial Intelligence and the future of jobs',
    level: 'hard',
    theme: 'technology',
    prompt: 'Write an essay on "Will Artificial Intelligence Create or Destroy Jobs?". (250–300 words)',
    points: [
      'Introduction: the debate',
      'Jobs at risk: routine, repetitive work, including in banking',
      'Jobs created: new roles, productivity, new industries',
      'India-specific angle: young workforce, IT services',
      'What must be done: reskilling, education, safety nets',
      'Conclusion: outcome depends on preparation',
    ],
    model: `Every major technology, from the steam engine to the computer, has raised fears of mass unemployment. Artificial Intelligence revives that debate with new urgency, because it can perform not only physical tasks but also mental ones that were once considered uniquely human.

There is no doubt that some jobs are at risk. Work that is routine and repetitive, such as data entry, basic customer support, simple accounting and document verification, can increasingly be automated. Even in banks, chatbots now answer common queries and software checks loan applications in minutes.

Yet history suggests that technology changes jobs more than it eliminates them. AI is creating demand for data analysts, AI trainers, cyber-security experts and professionals who can combine domain knowledge with technical skills. By making workers more productive, it lowers costs and allows businesses to grow, which in turn creates new employment. Entire industries, from AI-based healthcare to smart agriculture, are only beginning to emerge.

For India, with one of the youngest workforces in the world and a strong IT services sector, the stakes are particularly high. If its young people acquire the right skills, the country can become a global hub for AI services; if not, many could find their jobs disappearing.

The outcome therefore depends on preparation. Schools and colleges must teach digital and analytical skills, companies must invest in reskilling their employees, and governments must provide social security for workers during the transition.

In conclusion, AI will neither simply create nor simply destroy jobs; it will transform them. Nations and individuals who adapt quickly will gain, while those who resist change will be left behind.`,
  },
  {
    id: 'essay-npa-banking',
    type: 'essay',
    title: 'Strengthening India’s banking sector',
    level: 'hard',
    theme: 'economy',
    prompt: 'Write an essay on "A Strong Banking System for a Five-Trillion-Dollar Economy". (250–300 words)',
    points: [
      'Introduction: banks as the backbone of growth',
      'Role: credit to MSMEs, infrastructure, agriculture; financial inclusion',
      'Challenges: bad loans (NPAs), governance, cyber risk, competition from fintech',
      'Reforms: recognition and resolution of bad loans, recapitalisation, mergers, digital push',
      'What remains: credit discipline, skills, customer trust',
      'Conclusion',
    ],
    model: `No economy can grow faster than the credit that fuels it. As India aims to become a five-trillion-dollar economy, its banks must channel savings efficiently into businesses, farms and infrastructure. A strong banking system is therefore not just desirable but essential.

Banks play several roles in this journey. They finance micro, small and medium enterprises, which generate a large share of employment. They fund roads, ports and power plants, support farmers with crop loans, and bring the unbanked into the formal economy through basic accounts and digital services.

However, the sector has faced serious challenges. In the last decade, a sharp rise in non-performing assets weakened the balance sheets of many public sector banks and limited their ability to lend. Weak appraisal and governance lapses contributed to these losses. Today, rising cyber threats and competition from fintech companies add new pressure.

Significant reforms have improved the picture. Bad loans were recognised transparently, and the Insolvency and Bankruptcy Code created a time-bound process for resolution. The government infused capital into public sector banks and merged several of them into larger, stronger institutions. Banks have also invested heavily in digital platforms.

Much still remains to be done. Banks must maintain credit discipline, use data and technology to assess risk better, and train employees in new skills. Above all, they must protect customer trust through quick grievance redressal and strong cyber security.

In conclusion, a healthy, well-governed and technologically capable banking system will be the engine of India's growth. Its strength will determine how quickly the country's economic ambitions become reality.`,
  },

  // ───────────────────────────── LETTER ─────────────────────────────
  {
    id: 'letter-atm-failed',
    type: 'letter',
    title: 'ATM debited money but dispensed no cash',
    basedOn: 'SBI PO 2023',
    level: 'moderate',
    theme: 'banking',
    prompt:
      'Write a letter to the Branch Manager of your bank complaining that ₹10,000 was debited from your account during an ATM withdrawal, but no cash was dispensed, and the amount has not been reversed after a week. (about 150 words)',
    points: [
      'Sender address & date, receiver block',
      'Subject with amount',
      'Transaction details: date, time, ATM location, masked account',
      'What happened and follow-up already done',
      'Request for reversal and compensation as per rules',
      'Formal close; enclosures',
    ],
    model: `House No. XX, Shanti Nagar
Nagpur – 440010
13 December 2026

The Branch Manager
State Bank of India
Dharampeth Branch, Nagpur

Subject: Amount of ₹10,000 debited without cash being dispensed at ATM

Sir/Madam,

I hold a savings account (no. XXXX5612) at your branch. On 5 December, at about 6.40 pm, I tried to withdraw ₹10,000 from the ATM near Shanti Nagar market. The machine processed the transaction and printed a receipt, but no cash was dispensed. A few minutes later, I received an SMS stating that ₹10,000 had been debited from my account.

I reported the matter the same evening on the bank's customer care number and received complaint reference no. XXXXXX. However, even after eight days, the amount has not been credited back to my account.

I request you to look into the matter and ensure that the amount is reversed at the earliest, along with the compensation due for the delay under the RBI's rules on failed transactions. A copy of the ATM receipt and my account statement are enclosed.

Yours faithfully,
Suresh Patil
Mobile: XXXXXX2211

Enclosures: ATM receipt, account statement`,
    tip: 'Mentioning the complaint number and the RBI compensation rule shows banking awareness — free marks.',
  },
  {
    id: 'letter-minor-to-major',
    type: 'letter',
    title: 'Convert a minor account to a major account',
    basedOn: 'SBI PO 2022',
    level: 'moderate',
    theme: 'banking',
    prompt:
      'You have just turned 18. Write a letter to the Branch Manager requesting that your minor savings account, operated so far by your father as guardian, be converted into a regular account in your own name. (about 150 words)',
    points: [
      'Addresses, date, subject',
      'Account details; guardian so far',
      'Turned 18; request for conversion',
      'Documents enclosed (fresh KYC, photo, signature)',
      'Request for new debit card / net banking / cheque book',
      'Close',
    ],
    model: `Flat No. XX, Green Park Society
Lucknow – 226010
13 December 2026

The Branch Manager
State Bank of India
Gomti Nagar Branch, Lucknow

Subject: Request to convert minor savings account no. XXXX7734 into a major account

Sir/Madam,

I have held a minor savings account (no. XXXX7734) at your branch since 2014, operated by my father, Mr Rajesh Gupta, as my natural guardian. I attained the age of eighteen on 2 December 2026, and I request you to convert the account into a regular savings account in my own name.

As required, I enclose fresh KYC documents (self-attested copies of my Aadhaar card and PAN card), two recent passport-size photographs and my specimen signature, duly verified. My father has also signed a letter confirming that he no longer wishes to operate the account.

I would also request you to issue a debit card and a cheque book in my name and to activate internet and mobile banking.

Kindly let me know if I need to visit the branch in person to complete any formality.

Thank you.

Yours faithfully,
Aditi Gupta
Mobile: XXXXXX9087

Enclosures: KYC documents, photographs, specimen signature, guardian's letter`,
  },
  {
    id: 'letter-editor-street-lights',
    type: 'letter',
    title: 'Letter to the editor: broken street lights',
    basedOn: 'SBI PO 2023',
    level: 'moderate',
    theme: 'governance',
    prompt:
      'Write a letter to the editor of a newspaper highlighting the problem of non-functional street lights in your locality and the dangers this causes to residents. (about 150 words)',
    points: [
      'Sender address & date; "The Editor" block',
      'Subject',
      '"Through the columns of your esteemed newspaper…"',
      'Problem: how long, where',
      'Effects: accidents, crime, women and elderly unsafe',
      'Complaints ignored; suggestions to authorities',
      'Close',
    ],
    model: `House No. XX, Sector 12
Rohini, New Delhi – 110085
13 December 2026

The Editor
The Daily Times
New Delhi

Subject: Non-functional street lights endangering residents of Sector 12, Rohini

Sir,

Through the columns of your esteemed newspaper, I wish to draw the attention of the municipal authorities to the street lights in Sector 12, Rohini, most of which have not worked for over a month.

After sunset, the main road and inner lanes are plunged into darkness. Two-wheeler riders have suffered accidents because they could not see potholes, and residents report a rise in chain-snatching and mobile phone theft. Women, children returning from tuition classes and elderly people now avoid going out after dark.

The Residents' Welfare Association has lodged several complaints with the municipal office, but no action has been taken so far.

I urge the authorities to repair the lights immediately, replace old lamps with energy-efficient LED lights and set up a regular maintenance schedule. Increased police patrolling until then would also reassure residents.

I hope this letter prompts quick action.

Yours truly,
Neha Arora`,
  },
  {
    id: 'letter-hr-training',
    type: 'letter',
    title: 'Request for staff training',
    basedOn: 'SBI PO 2021',
    level: 'hard',
    theme: 'workplace',
    prompt:
      'As a Branch Manager, write a letter to the Regional Manager requesting a training programme for your staff on new digital banking products and cyber-security, explaining why it is needed. (about 150 words)',
    points: [
      'Office address, date, receiver, subject',
      'Context: launch of new digital products',
      'Gaps observed: staff unsure, customer complaints, fraud risk',
      'Proposed training: topics, duration, number of staff',
      'Expected benefits',
      'Request for approval; formal close',
    ],
    model: `XYZ Bank, Civil Lines Branch
Jaipur – 302006
13 December 2026

The Regional Manager
XYZ Bank, Regional Office
Jaipur

Subject: Request for training on digital banking products and cyber-security

Sir/Madam,

Over the past six months, the bank has launched several digital products, including a new mobile banking app, instant online account opening and pre-approved digital loans. Customers are increasingly visiting the branch for help with these services.

However, many of our staff, particularly those who joined before these launches, are not fully familiar with the products. As a result, customers sometimes receive incomplete guidance, and we have received complaints about delays. We have also seen attempts at fraud through fake KYC calls, which staff must be trained to recognise and report.

I therefore request a two-day training programme for the branch's 18 employees, covering the features of the new products, handling of customer queries, and basic cyber-security practices.

Such training would improve service, reduce complaints and protect customers' money.

I request your approval at the earliest.

Yours faithfully,
Vikram Singh
Branch Manager`,
  },
]

export const taskById = (id: string): DwTask | undefined => DW_TASKS.find((t) => t.id === id)
