// Match the Columns bank. Each set has three rows: a first part (Column I), a second part (Column II) and the reason.
//   p(first, second, why)  the two parts make one correct sentence
//   x(first, second, why)  neither part fits anything in the set (used for "Only ..." and "Both ..." answers)
// The game shuffles both columns and builds the options from this, so rows here are always written side by side.
// When adding a set, check every other combination of a first and a second part: none may give a correct sentence.
// All sentences are original. Run `npm run verify:columns` after editing.

export interface ColumnRow {
  first: string
  second: string
  matches: boolean
  why: string
}

export interface ColumnSet {
  /** Results are filed under this number: add new sets at the end and do not renumber. */
  id: string
  rows: [ColumnRow, ColumnRow, ColumnRow]
}

const p = (first: string, second: string, why: string): ColumnRow => ({ first, second, matches: true, why })
const x = (first: string, second: string, why: string): ColumnRow => ({ first, second, matches: false, why })

const SETS: [ColumnRow, ColumnRow, ColumnRow][] = [
  // ---- all three parts match ----
  [
    p('The bank has reduced its lending rate,', 'which will make home loans cheaper for new borrowers.', 'After the comma, "which" refers to the whole idea before it, the lower rate.'),
    p('Unless the monsoon arrives by next week,', 'the sowing of paddy will be delayed across the state.', 'An "unless" clause gives a condition and needs a main clause with "will" after it.'),
    p('The minister not only inaugurated the hospital', 'but also announced free medicines for the poor.', '"Not only" is always completed by "but also", and the verbs are parallel: inaugurated, announced.'),
  ],
  [
    p('Having lost the first two matches,', 'the team could not afford another defeat.', 'The subject after a "having" phrase must be the one who did the action: the team lost the matches.'),
    p('The stadium was so crowded', 'that many ticket holders were turned away.', 'Pattern: so + adjective + that, showing a result.'),
    p('The captain, who had been injured in April,', 'returned to the side last week.', 'The subject "the captain" still needs a main verb, and "returned" supplies it.'),
  ],
  [
    p('No sooner had the train left the platform', 'than the passengers heard a loud noise.', '"No sooner" is always completed by "than".'),
    p('Hardly anyone in the coach was hurt,', 'although several of them were badly shaken.', '"Although" adds a contrast, and "them" refers to the people in the coach.'),
    p('The railway ordered an inquiry', 'to find out what had caused the accident.', 'The to-infinitive shows the purpose of the inquiry.'),
  ],
  [
    p('If the city had invested in drains earlier,', 'it would not have been flooded last night.', 'Third conditional: if + had + V3, then would have + V3. "It" refers to the city.'),
    p('Residents are now demanding', 'that the mayor explain the delay.', 'Pattern: demand + that + subject + base verb, so "explain" has no -s.'),
    p('Several roads remain closed;', 'as a result, offices have asked staff to work from home.', 'After a semicolon, "as a result" joins a cause to its effect.'),
  ],
  [
    p('Neither the principal nor the teachers', 'were informed about the change in the timetable.', 'With "neither ... nor", the verb agrees with the nearer subject: teachers were.'),
    p('Each of the students', 'has been given a printed copy of the new schedule.', '"Each of" takes a singular verb: each has.'),
    p('What the parents want', 'is a clear answer before the exams begin.', 'The clause "what the parents want" is a singular subject, so it takes "is".'),
  ],
  [
    p('The more you practise speaking in public,', 'the less nervous you will feel on the stage.', 'Pattern: the + comparative, the + comparative.'),
    p('It is high time', 'we started taking road safety seriously.', 'After "it is high time", the subject is followed by the simple past: we started.'),
    p('She would rather walk to the office', 'than wait for a crowded bus.', 'Pattern: would rather + base verb + than + base verb.'),
  ],
  [
    p('Solar power is cheap during the day;', 'at night, however, the supply must come from batteries.', 'The semicolon joins two full clauses, and "however" contrasts night with day.'),
    p('Countries such as Chile and Australia,', 'rich in lithium, have become important suppliers.', 'The plural subject "countries" needs a main verb: have become.'),
    p('Scientists are trying to build batteries', 'that do not depend on costly metals.', '"That" begins a relative clause describing "batteries", so the verb is plural: do.'),
  ],
  [
    p('Despite its small population,', 'the island has already produced three world champions.', '"Despite" + noun shows contrast and needs a main clause. "Its" refers to the island.'),
    p('The sports ministry has promised', 'to build a training centre in every district.', 'Pattern: promise + to + base verb.'),
    p('Young swimmers, in particular,', 'have struggled to find a proper pool.', 'The plural subject "swimmers" needs a plural verb: have struggled.'),
  ],
  [
    p('The novel was rejected by nine publishers', 'before it finally found a home with a small press.', '"Before" shows the order of events, and "it" refers to the novel.'),
    p('Had it not been for her sister\'s encouragement,', 'the author would have given up long ago.', 'Inverted third conditional: "had it not been for" is completed by would have + V3.'),
    p('Critics who had once ignored her', 'now compete to praise every page she writes.', 'The plural subject "critics" needs a main verb: compete. "Once" contrasts with "now".'),
  ],
  [
    p('The company is looking for a manager', 'whose experience includes handling large teams.', '"Whose" shows possession and refers to "a manager".'),
    p('Applicants are advised to arrive early,', 'as the gates will close at nine sharp.', '"As" gives the reason for arriving early.'),
    p('Only after the interview', 'will the salary be discussed with the candidate.', 'When "only after" opens a sentence, the order is helping verb + subject: will the salary be.'),
  ],
  [
    p('Tigers need large territories;', 'otherwise, they are forced to enter villages in search of food.', '"Otherwise" means "if not", and "they" refers to tigers.'),
    p('The forest department, along with two local groups,', 'has planted trees to link the two reserves.', 'Words after "along with" do not change the number of the subject: the department has.'),
    p('Villagers living near the reserve', 'have been trained to report any sighting at once.', 'The plural subject "villagers" takes "have".'),
  ],
  [
    p('The vaccine must be kept cold,', 'or it will lose its strength within hours.', '"Or" here means "if not", and "it" refers to the vaccine.'),
    p('Health workers travelled by boat', 'so that they could reach the most distant islands.', '"So that" shows purpose. The past tense "travelled" goes with "could".'),
    p('By the time the team arrived,', 'a long queue had already formed outside the school.', 'Pattern: by the time + past simple, then past perfect for the earlier action.'),
  ],
  [
    p('Not until the bill was passed', 'did the protesters agree to go home.', 'When "not until" opens a sentence, the main clause is inverted: did + subject + base verb.'),
    p('The opposition walked out of the House,', 'accusing the speaker of ignoring its questions.', 'The -ing phrase shows what the opposition did at the same time.'),
    p('The new law is strict, but', 'it does not say who will enforce it.', '"But" must be followed by a full clause that shows contrast.'),
  ],
  [
    p('Many old buildings are being torn down', 'to make room for shopping malls.', 'The to-infinitive shows the purpose.'),
    p('The mansion, which dates from 1820,', 'is one of the few to have survived.', 'The singular subject "the mansion" needs a main verb: is.'),
    p('Such is the beauty of its ceiling', 'that artists travel from abroad to copy it.', 'Pattern: such is ... that, showing a result.'),
  ],
  [
    p('Online shopping is convenient,', 'yet many people still like to touch a product before buying it.', '"Yet" joins two clauses and shows contrast.'),
    p('Customers who return goods within ten days', 'are entitled to a full refund.', 'The plural subject "customers" needs a main verb: are.'),
    p('To cut the cost of packing,', 'the firm has begun to reuse its boxes.', 'The subject after an opening to-infinitive must be the one with that purpose: the firm.'),
  ],
  [
    p('The doctor suggested', 'that he take a short walk after every meal.', 'Pattern: suggest + that + subject + base verb, so "take" has no -s.'),
    p('Sugar is not harmful in itself;', 'rather, it is the quantity that matters.', '"Rather" corrects the negative idea given before the semicolon.'),
    p('Of all the changes he made,', 'giving up soft drinks was the hardest.', '"Of all" sets up a comparison and needs a superlative: the hardest.'),
  ],
  [
    p('As soon as the lights went out,', 'the audience began to clap impatiently.', 'A time clause with "as soon as" needs a main clause after the comma.'),
    p('The magician asked for a volunteer', 'who was not afraid of snakes.', '"Who" refers to a person, the volunteer.'),
    p('What nobody had noticed', 'was the second box behind the curtain.', 'The clause "what nobody had noticed" is a singular subject, so it takes "was".'),
  ],
  [
    p('Tea was first grown in China,', 'from where it spread to the rest of Asia.', '"From where" refers to the place, China, and "it" refers to tea.'),
    p('The British, unwilling to depend on a single supplier,', 'started large gardens in Assam.', 'The subject "the British" still needs a main verb: started.'),
    p('So popular did the drink become', 'that railway stations began to sell it in clay cups.', 'Inverted "so + adjective" is completed by "that", showing a result.'),
  ],
  [
    p('Whether the merger will benefit the staff', 'is a question that nobody has answered.', 'A "whether" clause used as the subject is singular, so it takes "is".'),
    p('The two banks have similar names,', 'but their customers are quite different.', '"But" contrasts "similar" with "different".'),
    p('Shareholders, worried about losses,', 'have asked for more time to decide.', 'The plural subject "shareholders" needs a plural verb: have asked.'),
  ],
  [
    p('Children learn languages faster', 'than adults who study them for years.', 'A comparative ("faster") is completed by "than".'),
    p('Instead of correcting every mistake,', 'parents should listen with patience.', 'The subject after "instead of + -ing" must be the one who would do the correcting: parents.'),
    p('A baby\'s cries are hard to understand, unlike', 'those of an older child, who can point to what hurts.', '"Unlike" takes a noun or pronoun, and "those" stands for "the cries".'),
  ],
  [
    p('The glacier has shrunk by a third', 'since scientists began measuring it in 1975.', 'Present perfect ("has shrunk") goes with "since" + a starting point in the past.'),
    p('Had the warning been issued in time,', 'the villagers could have moved to higher ground.', 'Inverted third conditional: had + V3, then could have + V3.'),
    p('Melting ice does more than raise the sea level:', 'it also weakens the mountain slopes.', 'The colon introduces the further effect, and "it" refers to melting ice.'),
  ],
  [
    p('Lest the thieves should return,', 'the family installed a stronger lock.', '"Lest ... should" means "for fear that" and needs a main clause.'),
    p('The police found no fingerprints,', 'nor did they find any sign of a forced entry.', '"Nor" adds a second negative and needs inversion: did they find.'),
    p('One of the neighbours', 'claims to have seen a van near the gate.', '"One of + plural noun" takes a singular verb: claims.'),
  ],
  [
    p('The museum is closed on Mondays;', 'on all other days, it opens at ten.', 'The semicolon joins two full clauses that contrast Mondays with other days.'),
    p('Visitors are not allowed', 'to use flash photography in the galleries.', 'Pattern: be allowed + to + base verb.'),
    p('The statue, believed to be a thousand years old,', 'was discovered by a farmer digging a well.', 'The singular subject "the statue" needs a main verb: was discovered.'),
  ],
  [
    p('However hard the farmers tried,', 'they could not save the crop from the locusts.', '"However + adverb" means "no matter how" and needs a main clause.'),
    p('The government has set up a fund', 'from which each family will receive ten thousand rupees.', '"From which" refers to the fund: they receive money from it.'),
    p('Among the worst affected', 'were small farmers who had taken loans.', 'When a place phrase opens the sentence, the verb comes before the subject: were small farmers.'),
  ],

  // ---- only two match ----
  [
    p('Vegetable prices have climbed this month,', 'as heavy rain has damaged crops in three states.', '"As" gives the reason for the higher prices.'),
    p('Shopkeepers have started to sell smaller packs', 'so that poorer customers can afford them.', '"So that" shows purpose, and "them" refers to the packs.'),
    x('Onions, the most widely used vegetable in the country,', 'but also stored in warehouses near the port.', 'The first part has a subject but no main verb, and nothing in Column II supplies one. "But also" needs "not only" before it.'),
  ],
  [
    p('The river has changed its course twice', 'since the dam was built in the 1960s.', 'Present perfect ("has changed") goes with "since" + a point in the past.'),
    p('Fishermen who depend on it', 'now travel twice as far for their catch.', 'The plural subject "fishermen" needs a main verb: travel.'),
    x('Scarcely had the dam been opened', 'than to repair the old embankment.', '"Scarcely" must be completed by "when" and a full clause, which Column II does not have. "Than" needs "no sooner" or a comparative before it.'),
  ],
  [
    p('The airline cancelled forty flights,', 'leaving thousands of passengers stranded.', 'The -ing phrase shows the result of the cancellation.'),
    p('If you book a refundable ticket,', 'you can get your money back within a week.', 'The "if" clause needs a main clause, and both have the subject "you".'),
    x('Passengers which had paid extra for meals', 'were given neither a refund or a voucher.', '"Which" cannot refer to people: it should be "who". "Neither" must be followed by "nor", not "or".'),
  ],
  [
    p('The witness refused to speak', 'until the court promised him protection.', '"Until" shows how long the refusal lasted.'),
    p('The judge, however,', 'was not convinced by the lawyer\'s argument.', 'The singular subject "the judge" needs a main verb: was not convinced.'),
    x('Despite of the strong evidence,', 'the jury were unable to reached a decision.', '"Despite" is never followed by "of". "Unable to" needs the base verb: "unable to reach".'),
  ],
  [
    p('Electric buses are so quiet', 'that they have been fitted with a warning sound.', 'Pattern: so + adjective + that, showing a result.'),
    p('The first fleet will be tested in Pune,', 'where charging points have already been built.', '"Where" refers to the place, Pune.'),
    x('One of the main reason for the delay', 'are that the batteries have not arrived.', '"One of the" needs a plural noun: "one of the main reasons". Its verb must be singular: "is", not "are".'),
  ],
  [
    p('Sleep is as important', 'as diet and exercise for good health.', 'Pattern: as + adjective + as.'),
    p('People who work at night', 'are more likely to suffer from headaches.', 'The plural subject "people" needs a main verb: are.'),
    x('Hardly nobody in the city sleeps early,', 'than using a phone in bed.', '"Hardly nobody" is a double negative: it should be "hardly anybody". "Than" needs a comparative before it.'),
  ],
  [
    p('Although the library is small,', 'it has a rare collection of old maps.', 'An "although" clause shows contrast and needs a main clause. "It" refers to the library.'),
    p('Members may borrow four books at a time,', 'provided that they return them within a month.', '"Provided that" sets a condition. "They" are the members and "them" the books.'),
    x('The librarian, together with her assistants,', 'have arranged the shelves in alphabetical order.', 'Words after "together with" do not change the number of the subject. "The librarian" needs "has", not "have".'),
  ],
  [
    p('The startup grew so quickly', 'that it had to move its office twice in a year.', 'Pattern: so + adverb + that, showing a result.'),
    p('Its founders, both former teachers,', 'still visit schools every week.', 'The plural subject "founders" needs a main verb: visit.'),
    x('If the investors will agree to the terms,', 'the deal would had been signed by now.', 'An "if" clause about the future takes simple present: "if the investors agree". "Would" is followed by "have", not "had".'),
  ],

  // ---- only one matches ----
  [
    p('The bridge was closed for repairs,', 'forcing drivers to take a longer route.', 'The -ing phrase shows the result of the closure.'),
    x('As the other road was too narrow,', 'so that reached home only after midnight.', 'An "as" clause needs a main clause after it, and Column II has none. "So that" must be followed by a subject: "so that they reached".'),
    x('Buses and cars, stuck for three hours,', 'was towed away one after another.', 'The plural subject "buses and cars" needs "were", not "was".'),
  ],
  [
    p('The teacher asked the class', 'to write an essay on a childhood memory.', 'Pattern: ask somebody + to + base verb.'),
    x('Each of the essays', 'were checked twice before the marks were given.', '"Each of" takes a singular verb: it should be "was checked".'),
    x('Riya is senior', 'than me by two years at the school.', '"Senior" takes "to", not "than": "senior to me".'),
  ],
  [
    p('When the power failed,', 'the nurses used torches to check on the patients.', 'A "when" clause needs a main clause after the comma.'),
    x('The generator, which had not been serviced since years,', 'and refused to start until morning.', '"Since" needs a point of time; a period takes "for": "for years". With "and" before "refused", the subject has no main verb.'),
    x('No sooner did the lights come back', 'when everyone began to cheer.', '"No sooner" must be completed by "than", not "when".'),
  ],
  [
    p('It was the driver\'s quick thinking', 'that saved the lives of the passengers.', 'Pattern for emphasis: it was + noun + that + verb.'),
    x('The bus was about to falling into the valley', 'when he pulls the handbrake with full force.', '"About to" needs the base verb: "about to fall". The story is in the past, so it should be "pulled".'),
    x('The driver, for whom the company is proud,', 'have been given a cash award.', '"Proud" takes "of": "of whom the company is proud". The singular "driver" needs "has", not "have".'),
  ],
]

export const COLUMN_SETS: ColumnSet[] = SETS.map((rows, i) => ({ id: String(i + 1), rows }))
