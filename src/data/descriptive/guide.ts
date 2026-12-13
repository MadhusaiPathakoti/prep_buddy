import type { Block } from '../../study/types'

/** The Descriptive Writing prep guide, rendered by StudyBlocks. Strings may use **bold**. */
export const DW_GUIDE: Block[] = [
  { t: 'heading', text: 'The paper at a glance' },
  {
    t: 'text',
    text: 'The descriptive test is taken **right after the objective Mains paper**, on the same computer, and you **type** your answers. It is in English only, there is **no spell-check**, and it is checked only for candidates who clear the objective cut-off. Marks count towards the final merit list, so a weak descriptive score can cost you a selection.',
  },
  {
    t: 'table',
    title: 'Two patterns you may meet',
    head: ['', 'Older pattern (to 2023)', 'Newer pattern (reported from 2024)'],
    rows: [
      ['Tasks', 'Letter + Essay', 'Email, Situation Analysis, Report or Précis'],
      ['Questions', '2 (a choice of topics in each)', '3 sections, 2 options each: answer 1 per section'],
      ['Marks', '50 (25 + 25)', 'Reported as 30 (10 each); some sources still say 50'],
      ['Time', '30 minutes', '30 minutes'],
      ['Words', 'Letter ~150, essay ~250', 'Email ~150, situation ~130, report ~150–200, précis ~⅓ of passage'],
    ],
    note: 'Coaching sources disagree on the marks for the newer pattern. **Always check the official notification** for your exam year. This section lets you practise both.',
  },
  {
    t: 'callout',
    kind: 'note',
    title: 'Qualifying, but it decides ranks',
    text: 'There is a sectional qualifying mark for the descriptive test (about 40% in recent notices, lower for reserved categories), and its score is added to your Mains total. Treat it as a scoring paper, not a formality.',
  },

  { t: 'heading', text: 'What 10 years of questions tell us' },
  {
    t: 'bullets',
    items: [
      '**Banking always shows up.** ATM failed debit, address update, closing an account, minor-to-major conversion: write at least one banking email or letter every week.',
      '**Technology is the favourite essay and précis theme**: AI, digital literacy, e-commerce, Bitcoin, social media, online banking safety.',
      '**Social issues are framed as "problems and solutions" or "steps taken"**: rural education, gender stereotyping, equal opportunity.',
      '**2024 moved to shorter, practical tasks.** Emails and situation analysis test whether you can communicate like a bank officer, not whether you can write literature.',
      '**Topics are simple; the scoring is in the structure.** Nobody gets an obscure topic. Marks are lost on missing formats, going off-topic, overrunning the word limit and grammar slips.',
    ],
  },

  { t: 'heading', text: 'How you are scored' },
  {
    t: 'table',
    head: ['Criterion', 'What examiners look for', 'Rough weight'],
    rows: [
      ['Relevance & content', 'Answers exactly what was asked; every point in the prompt is addressed', '30%'],
      ['Format & structure', 'Correct format for the task; logical paragraphs; intro and close', '25%'],
      ['Language & grammar', 'Correct tenses, articles, prepositions and agreement; no spelling errors', '25%'],
      ['Vocabulary & tone', 'Formal, precise words; no slang or SMS language', '10%'],
      ['Word limit', 'Within ±10% of the stated limit', '10%'],
    ],
    note: 'Weights are an estimate drawn from how coaching evaluators mark mock tests; SBI does not publish its rubric.',
  },

  { t: 'heading', text: 'Time plan for 30 minutes' },
  {
    t: 'table',
    title: 'Newer pattern (3 answers)',
    head: ['Step', 'Minutes'],
    rows: [
      ['Read all 6 options and pick 1 per section', '1'],
      ['Email', '7'],
      ['Situation analysis', '9'],
      ['Report or précis (précis: read the passage twice first)', '10'],
      ['Proofread all three', '3'],
    ],
  },
  {
    t: 'table',
    title: 'Older pattern (letter + essay)',
    head: ['Step', 'Minutes'],
    rows: [
      ['Choose topics, jot 4–5 points for each', '3'],
      ['Letter', '10'],
      ['Essay', '14'],
      ['Proofread', '3'],
    ],
  },
  {
    t: 'callout',
    kind: 'tip',
    title: 'Typing speed is part of the test',
    text: 'You need about **25 words a minute** of clean typing to finish 450 words with time to check. Use the timed practice here daily; the word counter shows your pace at the end.',
  },

  { t: 'heading', text: 'Email writing' },
  {
    t: 'table',
    title: 'Format',
    head: ['Part', 'Example'],
    rows: [
      ['To', 'manager.sbi1234@xyzbank.in'],
      ['Subject', 'Request to update residential address in savings account no. XXXX1234'],
      ['Salutation', 'Dear Sir/Madam, (or Dear Mr Rao, when you know the name)'],
      ['Opening (1–2 lines)', 'State who you are and why you are writing.'],
      ['Body (1–2 paragraphs)', 'Facts, dates, reference numbers, what has happened.'],
      ['Request / action', 'Exactly what you want done and by when.'],
      ['Closing', 'Thank you for your prompt assistance. / Regards, Name, contact'],
    ],
  },
  {
    t: 'bullets',
    title: 'Rules',
    items: [
      'The **subject line carries marks**: specific, 6–12 words, no full stop.',
      'One idea per paragraph; keep paragraphs to 3–4 lines.',
      'Never write a real account number, phone number or address; use placeholders like XXXX1234.',
      'Do not use "Respected Sir", "Kindly do the needful" or "Thanking you" as a stand-alone line: they read as dated.',
      'Close with "Regards" or "Yours sincerely" followed by your name and designation (if writing as an officer).',
    ],
  },

  { t: 'heading', text: 'Situation analysis' },
  {
    t: 'text',
    text: 'You get a short scenario, often at work (a biased supervisor, an angry customer, a colleague’s error) or in personal life (friends drifting apart), and are asked what you would do. Examiners are judging **judgement, ethics and maturity**, the same qualities a bank looks for in an officer.',
  },
  {
    t: 'bullets',
    title: 'The 4-step frame (fits 130 words)',
    items: [
      '**Identify** the core problem in one sentence, and who is affected.',
      '**Understand** the other side: why might the person be acting this way?',
      '**Act**: two or three concrete steps, in order, starting with the least confrontational (a private conversation) before escalating (HR, a superior).',
      '**Outcome**: what this achieves and what you would learn or prevent next time.',
    ],
  },
  {
    t: 'callout',
    kind: 'trap',
    text: 'Do not resign, threaten, go to social media, or blame the other person in your first step. Do not sit on the fence either: examiners want a clear decision.',
  },

  { t: 'heading', text: 'Report writing' },
  {
    t: 'bullets',
    title: 'Newspaper report format',
    items: [
      '**Headline**: short, present tense, no articles. e.g. "Fire Breaks Out on Film Set; Two Injured".',
      '**Byline**: By Staff Reporter / By [Your name], Correspondent.',
      '**Dateline**: City, Date — the first words of the first paragraph.',
      '**Lead paragraph**: what, where, when, who in two sentences.',
      '**Body**: how and why, sequence of events, response of authorities, eyewitness quote (invented but neutral).',
      '**Close**: current status, investigation, advisory or next step.',
    ],
  },
  {
    t: 'callout',
    kind: 'tip',
    text: 'Write the body in the **past tense** and the **passive** where natural ("The fire was brought under control by 4 pm"). Keep opinions out of a newspaper report; an official report may end with recommendations.',
  },

  { t: 'heading', text: 'Précis writing' },
  {
    t: 'bullets',
    title: 'Method',
    items: [
      '**Read twice**: first for the gist, then underline (mentally) the central idea and supporting points.',
      '**Count** the passage words and target one-third. A 300-word passage → about 100 words.',
      '**Give a title** that captures the central idea in 3–6 words.',
      'Write in **your own words**, in **third person**, in **reported speech**. Keep the author’s tense.',
      '**Drop** examples, repetitions, figures of speech, rhetorical questions and quotations.',
      '**One paragraph**, no new opinion, no "the author says". End on the passage’s conclusion.',
    ],
  },
  {
    t: 'callout',
    kind: 'trap',
    text: 'The commonest précis mistakes are lifting whole sentences from the passage, adding your own view, and going far under or over one-third.',
  },

  { t: 'heading', text: 'Letter writing (formal)' },
  {
    t: 'table',
    title: 'Block format',
    head: ['Part', 'Example'],
    rows: [
      ['Sender’s address & date', 'House No. XX, ABC Colony, City – 000000 · 13 December 2026'],
      ['Receiver', 'The Branch Manager, State Bank of India, XYZ Branch, City'],
      ['Subject', 'Subject: Amount debited but cash not dispensed at ATM'],
      ['Salutation', 'Sir/Madam, or Dear Sir/Madam,'],
      ['Body', 'Introduction (who/why) → details → request'],
      ['Complimentary close', 'Yours faithfully, (when you used Sir/Madam) · Yours sincerely, (when you used the name)'],
      ['Signature block', 'Name, account no. XXXX1234, phone (placeholder)'],
    ],
  },
  {
    t: 'bullets',
    title: 'Letter to the editor',
    items: [
      'Address: The Editor, [Newspaper], City.',
      'Opening line: "Through the columns of your esteemed newspaper, I wish to draw the attention of the authorities to…"',
      'Body: the problem, its impact (with one example), suggestions.',
      'Close: hope for prompt action, "Yours truly," or "Yours faithfully,".',
    ],
  },

  { t: 'heading', text: 'Essay writing' },
  {
    t: 'bullets',
    title: 'The 5-paragraph frame for 250 words',
    items: [
      '**Introduction (40–50 words)**: define the topic, one fact or context line, your stance.',
      '**Body 1 (50 words)**: benefits / causes.',
      '**Body 2 (50 words)**: challenges / effects.',
      '**Body 3 (50 words)**: government steps or way forward (name real schemes only if sure).',
      '**Conclusion (40 words)**: balanced, forward-looking; restate your stance in fresh words.',
    ],
  },
  {
    t: 'callout',
    kind: 'tip',
    text: 'Keep a stock of **5 reusable openers**: a definition, a fact, a question, a quotation you are certain of, a contrast ("While X has…, it has also…").',
  },

  { t: 'heading', text: 'Language that scores' },
  {
    t: 'table',
    head: ['Instead of', 'Write'],
    rows: [
      ['I am writing this mail to tell you that', 'I am writing to inform you that'],
      ['Kindly do the needful', 'I request you to update the record at the earliest'],
      ['In today’s modern world', 'Today / In recent years'],
      ['very important', 'crucial, vital'],
      ['a lot of people', 'a large number of / many citizens'],
      ['bad effects', 'adverse effects'],
      ['the government should do something', 'the authorities should (specific action)'],
      ['revert back', 'reply / respond'],
      ['discuss about', 'discuss'],
      ['return back', 'return'],
    ],
  },
  {
    t: 'bullets',
    title: 'Linkers to move between ideas',
    items: [
      'Adding: Furthermore, Moreover, In addition',
      'Contrasting: However, On the other hand, Nevertheless',
      'Cause/effect: Consequently, As a result, Therefore',
      'Example: For instance, To illustrate',
      'Concluding: In conclusion, To sum up, On balance',
    ],
  },

  { t: 'heading', text: 'Banking vocabulary to have ready' },
  {
    t: 'bullets',
    items: [
      'KYC (Know Your Customer), re-KYC, nominee, joint holder, minor account, dormant/inoperative account',
      'Grievance redressal, complaint reference number, turnaround time (TAT), RBI Integrated Ombudsman Scheme',
      'Failed ATM transaction: auto-reversal within T+5 days, compensation for delay (as per RBI rules)',
      'UPI, NEFT, RTGS, IMPS, net banking, mobile banking, two-factor authentication, OTP',
      'Financial inclusion, Jan Dhan accounts, priority sector lending, MSME credit, NPA, digital rupee',
      'Cyber fraud, phishing, vishing, SIM swap, KYC-update scam, "never share OTP"',
    ],
  },

  { t: 'heading', text: 'Mistakes that cost the most marks' },
  {
    t: 'bullets',
    items: [
      'Writing on a **different aspect** of the topic than the one asked.',
      'Missing a **subject line** in an email or letter.',
      '**Overrunning** the word limit by more than 10%, or falling well short.',
      'Using **informal language**: "gonna", "pls", "thx", emojis, exclamation marks.',
      '**Run-on sentences** joined by commas. Keep most sentences under 25 words.',
      '**Article and preposition errors**: "discuss about", "on the weekend", "an university".',
      '**Inventing statistics** or scheme details you are unsure of.',
      'Leaving **no time to proofread**: there is no spell-check.',
    ],
  },

  { t: 'heading', text: 'A 4-week plan' },
  {
    t: 'table',
    head: ['Week', 'Focus', 'Daily task'],
    rows: [
      ['1', 'Formats', 'One email + one letter. Learn every format until you can type it without thinking.'],
      ['2', 'Situation analysis + report', 'One situation analysis + one report. Check against the model and checklist.'],
      ['3', 'Précis + essay', 'One précis + one essay. Keep a notebook of useful phrases from model answers.'],
      ['4', 'Full mocks', 'One 30-minute mock (3 of 6) every day, then score yourself honestly.'],
    ],
  },
  {
    t: 'callout',
    kind: 'tip',
    text: 'Read one editorial a day (economy, banking or technology) and summarise it in 100 words. That single habit trains précis, essay content and vocabulary at once.',
  },
]
