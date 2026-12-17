// Cloze passages in the mains "statement" style: each blank offers three words (I, II, III) and the question is
// which of them fit ("Only I", "Both I and III", "None of the above" ...). All passages are original.
// The answer options are derived from `fits` in src/lib/clozeStatement.ts, so they can never disagree with the key.
// Run `npm run verify:cloze` after editing.

export interface ClozeStatementWord {
  text: string
  fits: boolean
  /** Reads after "(I) word – ": the meaning, then "fits because ..." or "does not fit because ...". */
  why: string
}

export interface ClozeStatementBlank {
  /** Shown in the passage once the blank is answered; also the model answer when none of the three words fits. */
  fill: string
  /** Completes "The blank requires ...": the sense that the passage asks for. */
  needs: string
  /** The grammar rule that decides the slot. */
  grammar: string
  words: [ClozeStatementWord, ClozeStatementWord, ClozeStatementWord]
}

export interface ClozeStatementPassage {
  id: string
  topic: string
  /** Blanks are written {{1}}, {{2}} ... in reading order. */
  paragraph: string
  blanks: ClozeStatementBlank[]
}

const yes = (text: string, why: string): ClozeStatementWord => ({ text, fits: true, why })
const no = (text: string, why: string): ClozeStatementWord => ({ text, fits: false, why })

export const CLOZE_STATEMENT_PASSAGES: ClozeStatementPassage[] = [
  {
    id: 'digital-payments',
    topic: 'Digital Payments',
    paragraph:
      'A decade ago, cash was the default for almost every small purchase in India. Today, instant digital payments have become so {{1}} that even roadside vendors display a QR code. The shift has {{2}} the cost of handling cash and given small merchants a record of their sales, which lenders can use to {{3}} their creditworthiness. Yet the same convenience has also exposed first-time users {{4}} fraud. Many victims share a one-time password because they are unaware {{5}} the risk. Regulators therefore argue that awareness campaigns must {{6}} the expansion of payment networks, not trail behind it.',
    blanks: [
      {
        fill: 'ubiquitous',
        needs: 'a word that shows digital payments are now found everywhere, since even roadside vendors use them.',
        grammar: 'become + so + adjective + that. "Become" is a linking verb, so the blank needs an adjective.',
        words: [
          yes('ubiquitous', 'means found everywhere; fits because it leads to the result "even roadside vendors display a QR code".'),
          yes('widespread', 'means common over a large area; fits because it is an adjective with the same sense.'),
          no('scarce', 'means hard to find; does not fit because it says the opposite of what the passage shows.'),
        ],
      },
      {
        fill: 'reduced',
        needs: 'a word that shows the cost of handling cash has come down, since the sentence lists benefits.',
        grammar: 'Present perfect = has + past participle (V3). The second verb, "given", is also V3, so the two must be parallel.',
        words: [
          yes('reduced', 'means made smaller; fits because it is the V3 form: "has reduced ... and given".'),
          no('lowering', 'means bringing down; does not fit because an -ing form cannot follow "has". It should be "lowered".'),
          no('curtail', 'means cut short or limit; does not fit because it is the base form. After "has" it should be "curtailed".'),
        ],
      },
      {
        fill: 'assess',
        needs: 'a word for judging whether a merchant can repay a loan, since lenders study the record of sales.',
        grammar: 'use something + to + base verb shows purpose. The verb must also take the object "their creditworthiness".',
        words: [
          yes('assess', 'means judge carefully; fits because "assess creditworthiness" is the standard banking phrase.'),
          yes('evaluate', 'means find the value or quality of; fits because it is a base verb with the same sense.'),
          yes('gauge', 'means measure or estimate; fits because lenders estimate how safe it is to lend.'),
        ],
      },
      {
        fill: 'to',
        needs: 'the preposition that links "exposed" with the danger, fraud.',
        grammar: 'Fixed preposition: expose somebody TO something.',
        words: [
          no('with', 'shows company or a tool; does not fit because "expose someone with" is not used for a danger.'),
          yes('to', 'points to the danger faced; fits because "exposed to fraud" is the fixed pattern.'),
          no('against', 'goes with words of protection (protect against, guard against); does not fit because "expose" is the opposite of protect.'),
        ],
      },
      {
        fill: 'of',
        needs: 'the preposition that follows "unaware", since the victims do not know about the risk.',
        grammar: 'Fixed preposition: aware OF, unaware OF.',
        words: [
          no('for', 'shows purpose or benefit; does not fit because "unaware for" is not correct English.'),
          no('with', 'goes with "familiar" (familiar with); does not fit because "unaware" never takes it.'),
          no('to', 'goes with "oblivious" (oblivious to); does not fit because "unaware" never takes it.'),
        ],
      },
      {
        fill: 'accompany',
        needs: 'a word that shows campaigns should come with or before the expansion, "not trail behind it".',
        grammar: 'Modal + base verb. After "must", the verb never takes -s, -ed or -ing.',
        words: [
          yes('accompany', 'means go together with; fits because it is a base verb and the opposite of trailing behind.'),
          no('accompanies', 'means goes together with; does not fit because a modal cannot be followed by a verb with -s.'),
          yes('precede', 'means come before; fits because coming first is also the opposite of trailing behind.'),
        ],
      },
    ],
  },
  {
    id: 'millets',
    topic: 'Return of Millets',
    paragraph:
      'Once dismissed as food for the poor, millets are making a {{1}} return to Indian kitchens. These hardy grains {{2}} far less water than paddy and can survive on poor soil, which makes them {{3}} to dry regions. Nutritionists also value them because they are rich {{4}} fibre, iron and calcium. However, farmers will not switch crops on the strength of praise alone. {{5}} they are assured of a fair price and a steady market, most will continue to grow what the government already buys. Procurement, processing and consumer demand must therefore grow {{6}}, for a weakness in any one of them will hold back the rest.',
    blanks: [
      {
        fill: 'remarkable',
        needs: 'a word that describes an impressive comeback, since millets were once dismissed and are now popular.',
        grammar: 'article + adjective + noun: "a ____ return". Only an adjective can describe the noun "return" here.',
        words: [
          no('steadily', 'means at an even pace; does not fit because it is an adverb and cannot describe a noun. It should be "steady".'),
          yes('remarkable', 'means worth noticing; fits because a return after being dismissed is striking.'),
          yes('triumphant', 'means victorious; fits because "a triumphant return" describes winning back lost respect.'),
        ],
      },
      {
        fill: 'need',
        needs: 'a word about using water, since the grains are compared with paddy.',
        grammar: 'Subject-verb agreement. The subject "these hardy grains" is plural, so the simple present verb takes no -s.',
        words: [
          yes('need', 'means must have; fits because it is a plural verb and gives the right comparison.'),
          no('requires', 'means needs; does not fit because it is singular. A plural subject takes "require".'),
          yes('consume', 'means use up; fits because it is a plural verb, and "consume less water" is standard.'),
        ],
      },
      {
        fill: 'suited',
        needs: 'a word that shows millets are right for dry regions, since they use little water.',
        grammar: 'make + object + adjective. The adjective must also take the "to" that comes after the blank.',
        words: [
          yes('suited', 'means right for; fits because "suited to" is the correct pair.'),
          no('ideal', 'means perfect; does not fit because it takes "for", not "to": ideal for dry regions.'),
          no('vulnerable', 'means easily harmed; does not fit because it contradicts "hardy", although "vulnerable to" is good grammar.'),
        ],
      },
      {
        fill: 'in',
        needs: 'the preposition that links "rich" with what the grain contains.',
        grammar: 'Fixed preposition: rich IN something.',
        words: [
          no('of', 'goes with "full" (full of fibre); does not fit because "rich" does not take it.'),
          no('by', 'shows a doer or a method; does not fit because neither is meant here.'),
          yes('in', 'shows what is contained; fits because "rich in fibre" is the fixed pattern.'),
        ],
      },
      {
        fill: 'Unless',
        needs: 'a word that sets a condition, since farmers will not switch if they have no assurance.',
        grammar: 'A conjunction must join the two clauses. "Unless" and "until" are already negative, so "they are assured" stays positive.',
        words: [
          yes('Unless', 'means if not; fits because, if they are not assured of a price, they will stay with the old crop.'),
          yes('Until', 'means up to the time that; fits because they will stay with the old crop up to the day they are assured.'),
          no('Although', 'means in spite of the fact that; does not fit because it says farmers already have the assurance.'),
        ],
      },
      {
        fill: 'together',
        needs: 'a word that shows all three must move at the same time, since a weakness in one holds back the rest.',
        grammar: '"Grow" has no object here and is complete, so only an adverb or an adverbial phrase can follow it.',
        words: [
          yes('together', 'means as a group; fits because the three depend on one another.'),
          yes('simultaneously', 'means at the same time; fits because it is an adverb with the same sense.'),
          yes('in tandem', 'means side by side; fits because this phrase works as an adverb.'),
        ],
      },
    ],
  },
  {
    id: 'urban-flooding',
    topic: 'Urban Flooding',
    paragraph:
      'Every monsoon, Indian cities that spend months worrying about water shortage find themselves {{1}} within hours of heavy rain. The paradox is largely man-made. Lakes and wetlands that once {{2}} excess rainwater have been filled in for construction, and storm drains, {{3}} with plastic waste, can no longer carry the flow. Not only {{4}} this disrupt daily life, but it also contaminates drinking water and spreads disease. Experts insist that rebuilding drains alone will not {{5}}; cities must also restore the natural sponges they destroyed. The cost of doing so is considerable, but the cost of {{6}} will be far greater.',
    blanks: [
      {
        fill: 'submerged',
        needs: 'a word that means flooded, since the paradox is a water shortage followed by too much water.',
        grammar: 'find + oneself + adjective or past participle, as in "find themselves stranded".',
        words: [
          yes('submerged', 'means under water; fits because it shows the result of heavy rain.'),
          yes('inundated', 'means flooded; fits because it has the same form and the same sense.'),
          no('parched', 'means extremely dry; does not fit because heavy rain cannot make a city dry.'),
        ],
      },
      {
        fill: 'absorbed',
        needs: 'a word for soaking up water, since the passage later calls these places "natural sponges".',
        grammar: '"That once ____" is a clause about the past, so it needs a past tense verb with the object "excess rainwater".',
        words: [
          no('absorbing', 'means soaking up; does not fit because an -ing form alone cannot be the verb of a clause.'),
          no('repelled', 'means drove away; does not fit because a sponge takes water in.'),
          yes('absorbed', 'means soaked up; fits because the tense is past and this is what a sponge does.'),
        ],
      },
      {
        fill: 'clogged',
        needs: 'a word that means blocked, since the drains "can no longer carry the flow".',
        grammar: 'Shortened clause: "drains, (which are) ____ with waste". The meaning is passive, so a past participle (V3) is needed.',
        words: [
          yes('choked', 'means blocked; fits because "choked with waste" is a standard phrase and V3 is passive.'),
          no('clogging', 'means blocking; does not fit because -ing is active, and the waste blocks the drains, not the other way round.'),
          yes('clogged', 'means blocked; fits because it is the V3 form of the right verb.'),
        ],
      },
      {
        fill: 'does',
        needs: 'a helping verb for "this disrupt", in the same tense as "it also contaminates".',
        grammar: 'Inversion: a sentence that opens with "Not only" uses helping verb + subject + base verb. "This" is singular.',
        words: [
          no('do', 'is the plural form; does not fit because the subject "this" is singular.'),
          yes('does', 'is singular and simple present; fits because the base verb "disrupt" follows it.'),
          no('has', 'is the present perfect helper; does not fit because it needs V3: "has this disrupted".'),
        ],
      },
      {
        fill: 'suffice',
        needs: 'a verb that means "be enough", since cities must do more than rebuild drains.',
        grammar: '"Will not" + base verb. The clause ends at the semicolon, so the verb must make sense without an object.',
        words: [
          no('sufficient', 'means enough; does not fit because it is an adjective and needs "be": "will not be sufficient".'),
          no('enough', 'means as much as needed; does not fit because it also needs "be": "will not be enough".'),
          no('resolve', 'means find a solution to; does not fit because it needs an object: "resolve the problem".'),
        ],
      },
      {
        fill: 'inaction',
        needs: 'a word that means not doing the work, since it is contrasted with "the cost of doing so".',
        grammar: 'A preposition ("of") is followed by a noun. There is no article, so the noun must be uncountable here.',
        words: [
          yes('inaction', 'means doing nothing; fits because it is the direct opposite of "doing so".'),
          yes('neglect', 'means failure to take care; fits because it is a noun and shows the work left undone.'),
          yes('delay', 'means putting off; fits because it is used here as an uncountable noun, and waiting makes the damage worse.'),
        ],
      },
    ],
  },
  {
    id: 'gig-economy',
    topic: 'Gig Economy',
    paragraph:
      'App-based work has given millions of young Indians a source of income that is easy to enter and {{1}} to leave. This flexibility, however, comes {{2}} a price. A delivery rider has no fixed salary, no paid leave and little {{3}} against accidents or illness. Companies describe such workers as independent partners, {{4}} critics say that the label merely helps them avoid their obligations as employers. Recent labour reforms seek to {{5}} the gap by creating a social security fund to which platforms contribute. {{6}} the fund will be large enough remains to be seen, but the principle it establishes is significant.',
    blanks: [
      {
        fill: 'simple',
        needs: 'a word close to "easy", since the next sentence calls this arrangement "flexibility".',
        grammar: 'Parallelism: "easy to enter and ____ to leave". "Easy" is an adjective, so its partner must be one too.',
        words: [
          yes('simple', 'means not difficult; fits because it is an adjective and supports the idea of flexibility.'),
          no('simply', 'means in an easy way; does not fit because it is an adverb and breaks the parallel with "easy".'),
          no('arduous', 'means very difficult; does not fit because work that is hard to leave is not flexible.'),
        ],
      },
      {
        fill: 'at',
        needs: 'the preposition that shows the benefit has a drawback, as "however" signals.',
        grammar: 'Idiom: something comes AT a price, or comes WITH a price.',
        words: [
          no('for', 'is used for buying or doing (sold for a price); does not fit because "come for a price" does not mean a drawback.'),
          yes('at', 'completes the idiom "come at a price"; fits because it means that the benefit has a cost.'),
          yes('with', 'shows something attached; fits because "come with a price" is also accepted.'),
        ],
      },
      {
        fill: 'protection',
        needs: 'a word for security in an emergency, since the list names what a rider lacks.',
        grammar: '"Little" is used only with uncountable nouns. The noun must also take "against".',
        words: [
          yes('protection', 'means being kept safe; fits because it is uncountable and takes "against".'),
          no('safeguards', 'means protective measures; does not fit because it is plural and needs "few", not "little".'),
          yes('cover', 'means insurance protection; fits because it is uncountable in this sense: "little cover against accidents".'),
        ],
      },
      {
        fill: 'while',
        needs: 'a word that shows contrast, since companies and critics hold opposite views.',
        grammar: 'There is a complete clause on each side of the comma, so a conjunction must join them.',
        words: [
          yes('while', 'means in contrast here, not "during"; fits because it joins two opposite views.'),
          yes('but', 'shows contrast; fits because it is the basic conjunction for opposite ideas.'),
          yes('whereas', 'means in contrast with the fact that; fits because it compares two opposite positions.'),
        ],
      },
      {
        fill: 'bridge',
        needs: 'a word for making the gap smaller, since the fund is meant to help workers.',
        grammar: 'seek + to + base verb. The verb must also go naturally with "the gap".',
        words: [
          yes('bridge', 'means join or close; fits because "bridge the gap" is the standard phrase.'),
          yes('narrow', 'means make smaller; fits because it works as a verb here: "narrow the gap".'),
          no('widen', 'means make bigger; does not fit because a reform would not try to make the gap worse.'),
        ],
      },
      {
        fill: 'Whether',
        needs: 'a word that shows doubt, since "remains to be seen" means the answer is not yet known.',
        grammar: 'The clause "____ the fund will be large enough" is the subject of "remains". An open question in subject position takes "whether".',
        words: [
          no('If', 'shows a condition or a doubt; does not fit because it can replace "whether" only after a verb ("I wonder if"), not as the subject.'),
          yes('Whether', 'shows doubt between yes and no; fits because it can begin a clause used as the subject.'),
          no('That', 'introduces a known fact; does not fit because the answer "remains to be seen".'),
        ],
      },
    ],
  },
  {
    id: 'monetary-policy',
    topic: 'Monetary Policy',
    paragraph:
      'Controlling inflation is rarely a painless exercise. When a central bank raises interest rates, borrowing becomes {{1}}, households postpone large purchases and firms {{2}} their investment plans. Prices eventually cool, but so {{3}} growth. Policymakers must therefore strike a delicate {{4}} between stability and expansion. What makes the task harder is that monetary policy works {{5}} a lag: a decision taken today may not be felt for several quarters. A prudent central bank, {{6}}, reacts not to the latest price figure but to where it expects inflation to be a year later.',
    blanks: [
      {
        fill: 'costlier',
        needs: 'a word that shows loans become more expensive, since interest rates go up.',
        grammar: '"Become" takes an adjective. A comparative is formed with -er OR "more", never both.',
        words: [
          no('more costlier', 'is meant to say more expensive; does not fit because it is a double comparative. Use "costlier" or "more costly".'),
          yes('costlier', 'means more expensive; fits because it is the correct comparative of "costly".'),
          yes('dearer', 'means more expensive; fits because it is the comparative of "dear" in the sense of costly.'),
        ],
      },
      {
        fill: 'shelve',
        needs: 'a word for putting plans off, since households also "postpone" their purchases.',
        grammar: '"Firms" is plural and the list is in simple present ("households postpone"), so a plural verb without -s is needed.',
        words: [
          no('accelerate', 'means speed up; does not fit because costly loans slow investment down.'),
          no('defers', 'means postpones; does not fit because it is singular. "Firms" needs "defer".'),
          yes('shelve', 'means put aside for now; fits because it is a plural verb, and "shelve a plan" is a set phrase.'),
        ],
      },
      {
        fill: 'does',
        needs: 'a helping verb that means "growth cools too".',
        grammar: 'so + helping verb + subject means "also". "Cool" is simple present, so use do/does. "Growth" is singular, so use does.',
        words: [
          yes('does', 'is singular and simple present; fits because it matches both "cool" and "growth".'),
          no('is', 'is a form of "be"; does not fit because the first verb would have to be "are cooling".'),
          no('do', 'is the plural form; does not fit because "growth" is singular.'),
        ],
      },
      {
        fill: 'balance',
        needs: 'a word for a middle path, since stability and expansion pull in opposite directions.',
        grammar: '"A delicate ____ between A and B": an article and an adjective must be followed by a noun.',
        words: [
          yes('balance', 'means a state where two sides are equal; fits because "strike a balance between" is the fixed phrase.'),
          yes('compromise', 'means a settlement where each side gives up something; fits because "strike a compromise between" is also correct.'),
          no('balancing', 'means keeping steady; does not fit because it needs a noun after it ("a balancing act") and does not go with "strike".'),
        ],
      },
      {
        fill: 'with',
        needs: 'the preposition that shows the policy acts after a delay.',
        grammar: 'Fixed phrase: work or operate WITH a lag.',
        words: [
          no('by', 'shows a method or an amount of difference; does not fit because the lag is neither.'),
          no('at', 'marks a point or a rate (at a low speed); does not fit because a lag is a delay, not a rate.'),
          no('from', 'shows a source; does not fit because the policy does not start out of the lag.'),
        ],
      },
      {
        fill: 'therefore',
        needs: 'a word that shows a result, since a wise bank looks ahead because policy acts late.',
        grammar: 'The blank stands between two commas inside one clause, so it needs a linking adverb, not a conjunction.',
        words: [
          yes('therefore', 'means for that reason; fits because it shows the result and can stand between commas.'),
          yes('consequently', 'means as a result; fits because it has the same job and the same position.'),
          yes('thus', 'means for this reason; fits because it also links the result to the earlier sentence.'),
        ],
      },
    ],
  },
  {
    id: 'private-space',
    topic: 'Private Space Sector',
    paragraph:
      "For decades, India's space programme was run almost {{1}} by a single public agency. The decision to open the sector to private companies has {{2}} that picture. Start-ups now build small satellites, design engines and even launch rockets, many of them {{3}} by former government scientists. Investors, {{4}} were once wary of projects with long waiting periods, have begun to take notice. Still, money alone cannot guarantee success. The industry needs clear rules, for {{5}} discourages investors more than uncertainty about the law. If the government provides that clarity, the country could {{6}} a much larger share of the global space market.",
    blanks: [
      {
        fill: 'exclusively',
        needs: 'a word that shows hardly anyone else was involved, since there was "a single public agency".',
        grammar: 'The blank describes the verb "was run", and only an adverb can describe a verb.',
        words: [
          no('exclusive', 'means limited to one; does not fit because it is an adjective and cannot describe "was run".'),
          yes('entirely', 'means completely; fits because it is an adverb, and "almost entirely" is a natural pair.'),
          yes('exclusively', 'means only by this one; fits because it is an adverb and matches "a single agency".'),
        ],
      },
      {
        fill: 'altered',
        needs: 'a word that shows the situation has changed, since start-ups have now joined.',
        grammar: 'Present perfect = has + past participle (V3).',
        words: [
          no('transform', 'means change completely; does not fit because it is the base form. It should be "transformed".'),
          yes('altered', 'means changed; fits because it is the V3 form of "alter".'),
          no('redrew', 'means drew again; does not fit because it is the past tense (V2). The V3 is "redrawn".'),
        ],
      },
      {
        fill: 'founded',
        needs: 'a word that shows former scientists are the people behind these start-ups.',
        grammar: '"Many of them ____ by": there is no helping verb, so a past participle (V3) with a passive meaning is needed.',
        words: [
          yes('founded', 'means established; fits because it is the V3 of "found" (found, founded, founded).'),
          no('found', 'means discovered; does not fit because it is the V3 of "find", and start-ups are set up, not discovered.'),
          yes('led', 'means headed; fits because it is the V3 of "lead", and scientists can head a start-up.'),
        ],
      },
      {
        fill: 'who',
        needs: 'a pronoun that refers back to "investors", who are people.',
        grammar: 'The pronoun is the subject of "were". Who = subject, whom = object.',
        words: [
          no('whom', 'is the object form; does not fit because "were" needs a subject.'),
          no('which', 'refers to things and animals; does not fit because investors are people.'),
          yes('who', 'is the subject form for people; fits because the investors "were once wary".'),
        ],
      },
      {
        fill: 'nothing',
        needs: 'a word that makes legal uncertainty the biggest discouragement.',
        grammar: 'The blank is the subject of "discourages", which is singular. ("For" here means "because".)',
        words: [
          yes('little', 'means not much; fits because it is singular and shows that hardly anything discourages more.'),
          yes('nothing', 'means not a single thing; fits because it is singular and makes uncertainty the worst factor.'),
          no('few', 'means not many; does not fit because it is plural and would need "discourage".'),
        ],
      },
      {
        fill: 'capture',
        needs: 'a word that means gain, since clear rules are a positive condition.',
        grammar: 'Modal + base verb: "could ____", with "a much larger share" as the object.',
        words: [
          yes('capture', 'means win control of; fits because "capture a share of the market" is a standard phrase.'),
          yes('secure', 'means obtain; fits because it is used as a verb here and shows a gain.'),
          yes('claim', 'means take as one\'s own; fits because "claim a share" is also a natural phrase.'),
        ],
      },
    ],
  },
  {
    id: 'deep-reading',
    topic: 'Deep Reading',
    paragraph:
      'Neuroscientists point out that the human brain was never {{1}} for reading; it had to learn the skill. Deep reading, the kind that allows us to follow a long argument, is therefore a habit that must be {{2}}. Constant scrolling trains the mind to skim, and a reader {{3}} to short bursts of text soon finds a full chapter exhausting. This does not mean that screens are harmful in themselves. {{4}} matters is how we use them. Researchers suggest setting {{5}} a fixed period each day for uninterrupted reading. {{6}} modest such a routine may seem, its effect on concentration builds up over time.',
    blanks: [
      {
        fill: 'designed',
        needs: 'a word that shows reading is not natural to the brain, since "it had to learn the skill".',
        grammar: 'Passive voice: was + past participle (V3). The brain receives the action.',
        words: [
          yes('designed', 'means made for a purpose; fits because it is V3, and "designed for" states a purpose.'),
          yes('built', 'means made; fits because it is the V3 of "build" and has the same sense.'),
          no('designing', 'means making a plan; does not fit because it is active and says that the brain was designing something.'),
        ],
      },
      {
        fill: 'nurtured',
        needs: 'a word for developing a habit with care, since reading does not come naturally.',
        grammar: 'Passive with a modal: must + be + past participle (V3).',
        words: [
          no('cultivate', 'means develop; does not fit because it is the base form. After "be" it should be "cultivated".'),
          yes('nurtured', 'means developed with care; fits because it is V3 and suits a habit.'),
          no('abandoned', 'means given up; does not fit because the passage supports deep reading.'),
        ],
      },
      {
        fill: 'accustomed',
        needs: 'a word that means "in the habit of", since the reader finds long chapters tiring.',
        grammar: 'Shortened clause: "a reader (who is) ____ to short bursts". The adjective must take "to" + noun.',
        words: [
          yes('accustomed', 'means in the habit of; fits because "accustomed to" + noun is correct.'),
          yes('used', 'means familiar with; fits because "(be) used to" + noun is correct. "Used to" + verb is different: it shows a past habit.'),
          yes('habituated', 'means made familiar by repeated use; fits because it also takes "to" + noun.'),
        ],
      },
      {
        fill: 'What',
        needs: 'a word that means "the thing that", to stress how screens are used.',
        grammar: '"____ matters" is the subject of "is". No noun comes before the blank, so "what" is needed: what = the thing that.',
        words: [
          no('That', 'points to something or joins a clause; does not fit because it does not mean "the thing that" and leaves "is" without a proper subject.'),
          no('Which', 'refers to a noun before it; does not fit because there is no such noun.'),
          yes('What', 'means the thing that; fits because "what matters" becomes a complete subject.'),
        ],
      },
      {
        fill: 'aside',
        needs: 'a word that makes "setting" mean "reserving", since the time is kept for reading.',
        grammar: 'Phrasal verb: SET ASIDE = reserve time or money for a purpose.',
        words: [
          no('off', 'makes "set off", which means start a journey or cause to explode; does not fit because nothing is reserved.'),
          no('out', 'makes "set out", which means start with an aim or explain; does not fit because the sense is different.'),
          no('in', 'makes "set in", which means begin and continue (winter has set in); does not fit because it takes no object.'),
        ],
      },
      {
        fill: 'However',
        needs: 'a word that shows contrast, since the routine looks small but its effect is large.',
        grammar: 'however / no matter how + adjective + subject + verb. The adjective "modest" comes straight after the blank.',
        words: [
          yes('However', 'means "no matter how" here; fits because it can stand directly before an adjective.'),
          no('Despite', 'means in spite of; does not fit because it is a preposition and takes a noun or an -ing form.'),
          yes('No matter how', 'means to whatever degree; fits because it takes the same word order as "however".'),
        ],
      },
    ],
  },
  {
    id: 'groundwater',
    topic: 'Groundwater Crisis',
    paragraph:
      'Groundwater is the invisible {{1}} of Indian agriculture, supplying well over half of the water used for irrigation. Because it lies out of sight, its decline seldom {{2}} attention until wells run dry. Cheap electricity has made matters worse, {{3}} farmers to pump far more than they need. Had the resource been priced sensibly, much of this waste {{4}}. Some villages have shown another way: residents measure the water level together and choose crops {{5}}. Such local discipline is {{6}} to sustain, but where it has taken root, wells have begun to recover.',
    blanks: [
      {
        fill: 'backbone',
        needs: 'a word that means main support, since it gives more than half of the irrigation water.',
        grammar: '"The invisible ____ of": an article and an adjective must be followed by a noun. "Groundwater is" needs a singular one.',
        words: [
          yes('backbone', 'means main support; fits because "the backbone of agriculture" is a set phrase.'),
          yes('mainstay', 'means the thing that something depends on most; fits because it is a singular noun with the same sense.'),
          no('lifelines', 'means things needed for survival; does not fit because it is plural. It should be "lifeline".'),
        ],
      },
      {
        fill: 'attracts',
        needs: 'a word that goes with "attention", since a hidden problem is rarely noticed.',
        grammar: 'Subject-verb agreement. The subject "its decline" is singular, so the simple present verb takes -s.',
        words: [
          no('attract', 'means pull towards; does not fit because it is plural and "decline" is singular.'),
          yes('attracts', 'means pulls towards; fits because it is singular, and "attract attention" is standard.'),
          yes('draws', 'means attracts; fits because it is singular, and "draw attention" is equally standard.'),
        ],
      },
      {
        fill: 'encouraging',
        needs: 'a word that shows cheap power pushes farmers to use more water.',
        grammar: 'The main clause is complete, so an -ing phrase shows the result. Pattern: encourage somebody TO do something.',
        words: [
          no('encouraged', 'means given support; does not fit because V3 is passive here and cannot take the object "farmers".'),
          no('deterring', 'means discouraging; does not fit because the meaning is opposite, and it takes "from", not "to".'),
          yes('encouraging', 'means making someone more likely to act; fits because it is active and takes "to pump".'),
        ],
      },
      {
        fill: 'could have been prevented',
        needs: 'a verb that shows an unreal past result: the water was not priced sensibly, so the waste happened.',
        grammar: '"Had it been priced" = "If it had been priced" (third conditional). The main clause takes would / could + have + V3.',
        words: [
          yes('would have been avoided', 'means it was sure not to happen; fits because it is would + have been + V3.'),
          no('will be avoided', 'means it is not going to happen in future; does not fit because the condition is about the past.'),
          yes('could have been prevented', 'means it was possible to stop it; fits because it is could + have been + V3.'),
        ],
      },
      {
        fill: 'accordingly',
        needs: 'a word that shows crops are chosen to match the measured water level.',
        grammar: '"Choose crops" is already complete, so only an adverb can stand at the end.',
        words: [
          no('according', 'means as stated by or in line with; does not fit because it needs "to" and a noun: "according to the level".'),
          yes('accordingly', 'means in a way that suits the situation; fits because it is an adverb and ends the clause.'),
          no('in accordance', 'means in agreement; does not fit because it needs "with" and a noun: "in accordance with the level".'),
        ],
      },
      {
        fill: 'difficult',
        needs: 'a negative word, since "but" leads to the good news that wells have begun to recover.',
        grammar: 'be + adjective + to-infinitive: "is ____ to sustain".',
        words: [
          yes('difficult', 'means not easy; fits because it gives the negative half of the contrast.'),
          yes('hard', 'means difficult; fits because it is an adjective here. "Hardly" would be wrong.'),
          yes('tough', 'means difficult; fits because it is an adjective with the same sense.'),
        ],
      },
    ],
  },
  {
    id: 'women-workforce',
    topic: 'Women in the Workforce',
    paragraph:
      'The number of women completing higher education in India {{1}} risen sharply, yet many of them leave paid work within a few years. The reasons are seldom a lack of ambition. Unpaid care work still falls {{2}} on women, and few workplaces offer reliable childcare. When a woman returns after a break, she is often treated as {{3}} she had lost her skills. Economists estimate that {{4}} this gap would add substantially to national income. Employers are gradually realising that flexible hours are not a favour but an investment {{5}} talent. It is high time that policy {{6}} up with this reality.',
    blanks: [
      {
        fill: 'has',
        needs: 'a helping verb for "risen" that agrees with "the number".',
        grammar: '"THE number of + plural noun" takes a singular verb. "A number of + plural noun" takes a plural verb.',
        words: [
          no('have', 'is the plural form; does not fit because the subject is "the number", not "women".'),
          yes('has', 'is the singular form; fits because "the number ... has risen" is correct.'),
          no('is', 'is a form of "be"; does not fit because the perfect of "rise" is formed with "have".'),
        ],
      },
      {
        fill: 'disproportionately',
        needs: 'a word that shows women carry most of the unpaid work.',
        grammar: 'The blank describes the verb "falls", so it needs an adverb.',
        words: [
          yes('disproportionately', 'means to an unfairly large degree; fits because women do far more than their share.'),
          yes('largely', 'means mostly; fits because it is an adverb and shows who does most of the work.'),
          yes('heavily', 'means to a great degree; fits because "fall heavily on" is a set phrase for a burden.'),
        ],
      },
      {
        fill: 'if',
        needs: 'a word that completes "as" to show something imagined, since she has not really lost her skills.',
        grammar: 'as if / as though + past perfect describes an unreal situation.',
        words: [
          yes('if', 'makes "as if", which shows an imagined situation; fits because "as if she had lost" is correct.'),
          yes('though', 'makes "as though", which means the same as "as if"; fits because it takes the same structure.'),
          no('like', 'shows similarity; does not fit because "as like" is not correct English.'),
        ],
      },
      {
        fill: 'closing',
        needs: 'a word for removing the gap, since that would raise national income.',
        grammar: 'The blank begins the subject of "would add", so the verb must be a gerund (-ing form used as a noun).',
        words: [
          no('close', 'means bring to an end; does not fit because a base verb cannot be a subject. It should be "closing".'),
          yes('closing', 'means bringing to an end; fits because the gerund phrase "closing this gap" is the subject.'),
          yes('bridging', 'means joining two sides; fits because it is a gerund, and "bridge a gap" is standard.'),
        ],
      },
      {
        fill: 'in',
        needs: 'the preposition that links "investment" with what the employer puts money into.',
        grammar: 'Fixed preposition: invest IN, investment IN something.',
        words: [
          no('on', 'goes with "spend" and "expenditure"; does not fit because "investment" does not take it.'),
          no('at', 'is used with a rate or a place; does not fit because talent is neither.'),
          no('by', 'names the investor (an investment by the firm); does not fit because talent is not the investor.'),
        ],
      },
      {
        fill: 'caught',
        needs: 'a form of "catch up", since policy is behind reality and the change is overdue.',
        grammar: 'It is (high) time + subject + simple past. The past form shows that the action is late, not that it happened.',
        words: [
          yes('caught', 'is the simple past; fits because "it is high time" + subject takes this form.'),
          no('catches', 'is the simple present; does not fit because this form is not used after "it is high time".'),
          no('has caught', 'is the present perfect; does not fit because it says that the job is already done.'),
        ],
      },
    ],
  },
  {
    id: 'e-waste',
    topic: 'Electronic Waste',
    paragraph:
      'The average smartphone is replaced long before it stops working, and the discarded device rarely ends {{1}} in the right place. India is among the largest {{2}} of electronic waste in the world, most of which is taken apart by informal workers without protective equipment. The process is {{3}}, since burning cables releases toxic fumes. Yet old gadgets also contain gold, copper and rare metals, which makes them too valuable {{4}} away. New rules oblige manufacturers {{5}} back a share of what they sell. Unless these rules are strictly {{6}}, however, they will remain promises on paper.',
    blanks: [
      {
        fill: 'up',
        needs: 'a word that makes "ends" mean "finally reaches a place".',
        grammar: 'Phrasal verb: END UP + in + place = finally arrive somewhere.',
        words: [
          no('off', 'makes "end off", which means finish something; does not fit because it does not go with a place.'),
          no('out', 'makes "end out"; does not fit because this is not a standard phrasal verb.'),
          yes('up', 'makes "end up", which means finally reach; fits because the sentence is about where the phone goes.'),
        ],
      },
      {
        fill: 'producers',
        needs: 'a word for those who create waste, since India is being ranked with other countries.',
        grammar: 'among the + superlative + PLURAL noun, because one is picked out of many.',
        words: [
          yes('producers', 'means those who make something; fits because it is plural and names the source.'),
          no('producer', 'means one who makes something; does not fit because "among the largest" needs a plural noun.'),
          yes('generators', 'means those who create something; fits because it is plural, and "generators of waste" is common in rules on waste.'),
        ],
      },
      {
        fill: 'hazardous',
        needs: 'a word that means dangerous, since the burning releases toxic fumes.',
        grammar: 'After the linking verb "is", the blank describes the noun "process", so it needs an adjective.',
        words: [
          yes('hazardous', 'means dangerous to health; fits because it is an adjective and matches "toxic fumes".'),
          no('hazardously', 'means in a dangerous way; does not fit because it is an adverb and cannot describe "process".'),
          no('harmless', 'means causing no damage; does not fit because toxic fumes are harmful.'),
        ],
      },
      {
        fill: 'to throw',
        needs: 'a form of "throw away" that says gadgets should not be discarded, since they contain gold.',
        grammar: 'too + adjective + to-infinitive. The infinitive may be active or passive.',
        words: [
          no('throwing', 'is an -ing form; does not fit because "too valuable" must be followed by a to-infinitive.'),
          yes('to throw', 'is the active infinitive; fits because "too valuable to throw away" is correct.'),
          yes('to be thrown', 'is the passive infinitive; fits because the gadgets are the things being thrown.'),
        ],
      },
      {
        fill: 'to take',
        needs: 'a form of "take back", since makers must accept the return of old products.',
        grammar: 'oblige + somebody + to-infinitive: "oblige manufacturers to take back".',
        words: [
          no('take', 'is the bare infinitive; does not fit because it follows "make" or "let", not "oblige".'),
          no('taking', 'is an -ing form; does not fit because "oblige somebody" must be followed by "to" + verb.'),
          no('for taking', 'is a preposition with an -ing form; does not fit because "oblige" does not use it for a duty.'),
        ],
      },
      {
        fill: 'enforced',
        needs: 'a word that means put into action, since otherwise the rules stay "promises on paper".',
        grammar: 'Passive: are + adverb + past participle (V3). The verb must also go naturally with "rules".',
        words: [
          yes('enforced', 'means made to be obeyed; fits because "strictly enforced" is the usual phrase for rules.'),
          yes('implemented', 'means put into effect; fits because it is V3 and goes with "rules".'),
          yes('applied', 'means put to use; fits because rules can be "strictly applied".'),
        ],
      },
    ],
  },
]
