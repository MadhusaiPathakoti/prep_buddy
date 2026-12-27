// The three forms of irregular (and easily confused) verbs, for the Verb Forms list and game. The group is also a rule id of the
// chapter (englishSubject/verbForms.ts). Every sentence is written by hand with its right form in [brackets]; the game puts a
// wrong form there. So each sentence must allow only the right form: a past sentence needs a clear past-time clue.

export type VerbGroup = 'look-alike' | 'two-meanings' | 'no-change' | 'same-past' | 'back-to-first' | 'i-a-u' | 'all-different'

export interface VerbEntry {
  id: string
  /** The plain form (V1), the past form (V2) and the third form (V3). */
  base: string
  past: string
  third: string
  /** Shown beside the verb when it has a twin, e.g. "to establish". */
  sense?: string
  meaning: string
  group: VerbGroup
  pastExample: string
  thirdExample: string
  /** Wrong forms people really use, wrong in both sentences. The past and third forms are swapped automatically. */
  bad: string[]
  /** Forms some dictionaries also accept, so the game never calls them wrong. */
  alsoPast?: string[]
  alsoThird?: string[]
  note?: string
}

type Extra = Partial<Pick<VerbEntry, 'id' | 'sense' | 'alsoPast' | 'alsoThird' | 'note'>>
const verbs = (group: VerbGroup, rows: [forms: string, meaning: string, pastExample: string, thirdExample: string, bad: string, extra?: Extra][]): VerbEntry[] =>
  rows.map(([forms, meaning, pastExample, thirdExample, bad, extra]) => {
    const [base, past, third] = forms.split(' ')
    return { id: base, base, past, third, meaning, group, pastExample, thirdExample, bad: bad ? bad.split(' ') : [], ...extra }
  })

export const VERB_FORMS: VerbEntry[] = [
  ...verbs('look-alike', [
    ['fly flew flown', 'to move through the air', 'The kite [flew] high above the roof yesterday.', 'The birds have [flown] back to the lake.', 'flied flowed', { note: '"Flown" belongs to birds and planes, never to water.' }],
    ['flow flowed flowed', 'to move like water', 'The river [flowed] through the old town in those days.', 'Water has [flowed] into the field all night.', 'flown flew', { note: 'Flow is a regular verb: just add -ed.' }],
    ['overflow overflowed overflowed', 'to spill over the edge', 'The water [overflowed] from the banks last night.', 'The tank has [overflowed] twice this week.', 'overflown overflew', { note: 'It comes from "flow", not from "fly", so "overflown" is wrong for water.' }],
    ['flee fled fled', 'to run away from danger', 'The family [fled] the burning house last night.', 'Many people have [fled] the city since the war began.', 'fleed flown'],
    ['lie lay lain', 'to rest flat, or to be in a place', 'He [lay] on the sofa all afternoon yesterday.', 'The old letters have [lain] in that box for years.', 'laid lied', { id: 'lie-rest', sense: 'to rest', note: 'No object: you lie down. You lay something down.' }],
    ['lay laid laid', 'to put something down', 'She [laid] the baby on the bed an hour ago.', 'The workers have [laid] the new carpet.', 'layed lain', { note: 'It needs an object: lay what? The baby, the carpet, an egg.' }],
    ['rise rose risen', 'to go up', 'Prices [rose] sharply last month.', 'The water level has [risen] by two feet.', 'raised rised', { note: 'No object: things rise by themselves.' }],
    ['raise raised raised', 'to lift or increase something', 'The company [raised] our salaries last year.', 'The bank has [raised] its interest rate.', 'rose risen', { note: 'It needs an object: raise what? Salaries, a hand, a question.' }],
    ['arise arose arisen', 'to begin to exist', 'A problem [arose] during the meeting yesterday.', 'A new difficulty has [arisen] in the project.', 'arised'],
    ['fall fell fallen', 'to drop down', 'The old man [fell] on the stairs yesterday.', 'Two trees have [fallen] across the road.', 'falled felled'],
    ['fell felled felled', 'to cut down a tree', 'The workers [felled] ten trees last week.', 'They have [felled] the old banyan tree.', 'fell fallen', { note: 'Things fall by themselves. People fell trees.' }],
    ['feel felt felt', 'to have a feeling', 'She [felt] a sharp pain in her back yesterday.', 'I have never [felt] so happy before.', 'feeled fell'],
    ['sit sat sat', 'to take a seat', 'We [sat] near the window last evening.', 'The cat has [sat] on my chair all morning.', 'sitted'],
    ['lead led led', 'to guide or be in charge', 'She [led] the team to victory last year.', 'He has [led] the company since 2015.', 'leaded lead', { note: 'The past form is "led". "Lead" that sounds like "led" is the metal.' }],
    ['lose lost lost', 'to stop having something', 'I [lost] my umbrella yesterday.', 'The team has [lost] three matches.', 'losed loosed'],
    ['strike struck struck', 'to hit', 'Lightning [struck] the tower last night.', 'The clock has [struck] twelve.', 'striked', { alsoThird: ['stricken'] }],
    ['leave left left', 'to go away from', 'The train [left] the station ten minutes ago.', 'All the guests have [left] the hall.', 'leaved'],
    ['welcome welcomed welcomed', 'to greet warmly', 'The principal [welcomed] the guests yesterday.', 'The villagers have [welcomed] the new road.', 'welcame', { note: 'It is not made from "come", so there is no "welcame".' }],
  ]),
  ...verbs('two-meanings', [
    ['find found found', 'to discover something', 'She [found] her lost ring under the bed yesterday.', 'The police have [found] the missing car.', 'founded finded', { sense: 'to discover' }],
    ['found founded founded', 'to establish or start', 'In 1950 her grandfather built two rooms and [founded] this school.', 'With her own savings, she has [founded] a school for poor children.', 'found', { sense: 'to establish', note: 'A school, a company or a city is founded.' }],
    ['hang hanged hanged', 'to put a person to death by rope', 'The jailer [hanged] the murderer at dawn last Monday.', 'They had [hanged] the prisoner before the pardon came.', 'hung', { id: 'hang-person', sense: 'a prisoner', note: 'Only people sentenced to death are "hanged".' }],
    ['hang hung hung', 'to fix something from above', 'She [hung] the picture on the wall yesterday.', 'He has [hung] his wet coat behind the door.', 'hanged', { id: 'hang-thing', sense: 'other things' }],
    ['lie lied lied', 'to say something untrue', 'He [lied] to his teacher about the homework yesterday.', 'She has [lied] to us many times.', 'lay lain', { id: 'lie-untruth', sense: 'to tell a lie' }],
    ['bear bore borne', 'to carry or tolerate', 'She [bore] the pain bravely last night.', 'The company has [borne] all the costs.', 'beared born', { id: 'bear-carry', sense: 'to carry or tolerate', note: '"Borne" with an e is for carrying. "Born" is only for birth.' }],
    ['wind wound wound', 'to turn or wrap round', 'He [wound] the old clock last night.', 'She has [wound] the thread round the spool.', 'winded', { sense: 'to turn round' }],
    ['wound wounded wounded', 'to injure', 'The blast [wounded] six soldiers last week.', 'The bullet has [wounded] his left arm.', 'wound', { sense: 'to injure' }],
    ['bind bound bound', 'to tie together', 'The robbers [bound] his hands with a rope last night.', 'The printer has [bound] all the copies of the book.', 'binded bounded', { sense: 'to tie' }],
    ['bound bounded bounded', 'to form the edge of', 'A high wall [bounded] the garden in those days.', 'Thick forests have always [bounded] the village on the north.', 'bound', { sense: 'to form the edge of' }],
    ['grind ground ground', 'to crush into powder', 'She [ground] the spices for the curry yesterday.', 'The mill has [ground] all the wheat.', 'grinded grounded', { sense: 'to crush' }],
    ['ground grounded grounded', 'to stop a plane from flying', 'The airline [grounded] all its planes last week.', 'The storm has [grounded] twenty flights.', 'ground', { sense: 'to stop a plane' }],
    ['shine shone shone', 'to give out light', 'The sun [shone] brightly yesterday.', 'The moon has [shone] on this lake for ages.', '', { id: 'shine-light', sense: 'to give light', alsoPast: ['shined'], alsoThird: ['shined'] }],
    ['shine shined shined', 'to polish', 'He [shined] his shoes before the interview yesterday.', 'The boy has [shined] all the shoes.', '', { id: 'shine-polish', sense: 'to polish', alsoPast: ['shone'], alsoThird: ['shone'] }],
  ]),
  ...verbs('no-change', [
    ['cut cut cut', 'to divide with a knife', 'She [cut] the cake at eight last night.', 'The barber has [cut] his hair.', 'cutted'],
    ['put put put', 'to place', 'He [put] the keys on the table an hour ago.', 'I have [put] your books in the bag.', 'putted'],
    ['hit hit hit', 'to strike', 'A lorry [hit] the gate last night.', 'The storm has [hit] three districts.', 'hitted'],
    ['hurt hurt hurt', 'to cause pain', 'She [hurt] her knee during the race yesterday.', 'His words have [hurt] me deeply.', 'hurted'],
    ['cost cost cost', 'to have a price', 'The ticket [cost] me two hundred rupees yesterday.', 'The repair has [cost] us a lot of money.', 'costed'],
    ['cast cast cast', 'to throw, or to give a vote', 'She [cast] her vote early this morning.', 'All the members have [cast] their votes.', 'casted'],
    ['burst burst burst', 'to break open suddenly', 'The tyre [burst] on the highway last night.', 'The water pipe has [burst] again.', 'bursted'],
    ['shut shut shut', 'to close', 'He [shut] the door behind him a minute ago.', 'They have [shut] the factory for good.', 'shutted'],
    ['let let let', 'to allow', 'My father [let] me drive the car yesterday.', 'The guard has [let] the visitors in.', 'letted'],
    ['set set set', 'to put in position', 'She [set] the alarm for five last night.', 'The board has [set] a new target.', 'setted sat'],
    ['spread spread spread', 'to cover a wider area', 'The news [spread] quickly yesterday.', 'The disease has [spread] to four villages.', 'spreaded'],
    ['split split split', 'to divide into parts', 'The friends [split] the bill last night.', 'The party has [split] into two groups.', 'splitted'],
    ['read read read', 'to look at and understand words', 'He [read] the whole book last week.', 'I have [read] this story before.', 'readed', { note: 'Same spelling, but the past and third forms sound like "red".' }],
    ['thrust thrust thrust', 'to push hard', 'He [thrust] the letter into my hand yesterday.', 'They have [thrust] this duty upon her.', 'thrusted'],
    ['shed shed shed', 'to let fall', 'The tree [shed] its leaves last month.', 'The snake has [shed] its skin.', 'shedded'],
    ['upset upset upset', 'to make unhappy', 'The news [upset] her last night.', 'The delay has [upset] all our plans.', 'upsetted'],
    ['quit quit quit', 'to leave or stop', 'She [quit] her job last month.', 'He has [quit] smoking.', '', { alsoPast: ['quitted'], alsoThird: ['quitted'] }],
    ['broadcast broadcast broadcast', 'to send out on radio or TV', 'The channel [broadcast] the match live last night.', 'The station has [broadcast] the speech twice.', '', { alsoPast: ['broadcasted'], alsoThird: ['broadcasted'], note: 'Some dictionaries allow "broadcasted", but "broadcast" is the safe answer in an exam.' }],
    ['forecast forecast forecast', 'to say what will happen', 'The office [forecast] heavy rain last week.', 'Experts have [forecast] a good harvest.', '', { alsoPast: ['forecasted'], alsoThird: ['forecasted'], note: 'Some dictionaries allow "forecasted", but "forecast" is the safe answer in an exam.' }],
  ]),
  ...verbs('same-past', [
    ['bring brought brought', 'to carry to a place', 'She [brought] some sweets from Agra last week.', 'The postman has [brought] a parcel.', 'bringed brang', { note: 'Brought is from bring. Bought, without the r, is from buy.' }],
    ['buy bought bought', 'to get by paying', 'He [bought] a new scooter last month.', 'They have [bought] a flat near the school.', 'buyed'],
    ['catch caught caught', 'to take hold of', 'The guard [caught] the thief last night.', 'The police have [caught] two smugglers.', 'catched'],
    ['teach taught taught', 'to give lessons', 'My aunt [taught] physics here ten years ago.', 'He has [taught] in this college since 2010.', 'teached'],
    ['think thought thought', 'to use the mind', 'I [thought] about your offer last night.', 'We have [thought] about the plan carefully.', 'thinked'],
    ['fight fought fought', 'to struggle against', 'The two brothers [fought] over the land last year.', 'She has [fought] for equal pay all her life.', 'fighted'],
    ['seek sought sought', 'to look for or ask for', 'The clerk [sought] the advice of a lawyer last week.', 'The company has [sought] permission from the court.', 'seeked'],
    ['build built built', 'to make by joining parts', 'The king [built] this fort in 1640.', 'They have [built] a bridge over the canal.', 'builded'],
    ['send sent sent', 'to cause to go', 'He [sent] the form by post last week.', 'The bank has [sent] me a new card.', 'sended'],
    ['spend spent spent', 'to use money or time', 'She [spent] all her savings last year.', 'We have [spent] two hours on this sum.', 'spended'],
    ['lend lent lent', 'to give for a time', 'He [lent] me five hundred rupees last week.', 'The bank has [lent] money to many farmers.', 'lended'],
    ['bend bent bent', 'to make curved', 'The strong man [bent] the iron rod yesterday.', 'The wind has [bent] the pole.', 'bended'],
    ['keep kept kept', 'to continue to have', 'She [kept] the secret for years before she told us.', 'He has [kept] all my letters.', 'keeped'],
    ['sleep slept slept', 'to rest with closed eyes', 'The baby [slept] for ten hours last night.', 'I have not [slept] well this week.', 'sleeped'],
    ['sweep swept swept', 'to clean with a broom', 'He [swept] the yard this morning before breakfast was ready.', 'The flood has [swept] away the bridge.', 'sweeped'],
    ['weep wept wept', 'to cry', 'She [wept] at the end of the film last night.', 'The child has [wept] all morning.', 'weeped'],
    ['deal dealt dealt', 'to handle', 'The manager [dealt] with the complaint yesterday.', 'We have [dealt] with this firm before.', 'dealed'],
    ['mean meant meant', 'to intend', 'I [meant] to call you last night.', 'He has always [meant] well.', 'meaned'],
    ['meet met met', 'to come together with', 'We [met] the new manager yesterday.', 'I have [met] her twice.', 'meeted metted'],
    ['feed fed fed', 'to give food to', 'She [fed] the birds an hour ago.', 'He has [fed] the cattle.', 'feeded'],
    ['bleed bled bled', 'to lose blood', 'His nose [bled] for ten minutes yesterday.', 'The wound has [bled] a lot.', 'bleeded'],
    ['hold held held', 'to have in the hand, or to conduct', 'The club [held] a meeting last Sunday.', 'She has [held] this post for six years.', 'holded'],
    ['stand stood stood', 'to be on the feet', 'The old temple [stood] here a hundred years ago.', 'He has [stood] in the queue for an hour.', 'standed'],
    ['understand understood understood', 'to know the meaning', 'Nobody [understood] his speech last night.', 'I have [understood] the rule now.', 'understanded'],
    ['tell told told', 'to say to someone', 'He [told] us a funny story last night.', 'She has [told] me the truth.', 'telled'],
    ['sell sold sold', 'to give for money', 'They [sold] their old house last year.', 'The shop has [sold] all its stock.', 'selled'],
    ['say said said', 'to speak words', 'He [said] nothing at the meeting yesterday.', 'The minister has [said] the same thing before.', 'sayed'],
    ['pay paid paid', 'to give money for', 'She [paid] the fee in cash yesterday.', 'I have [paid] the electricity bill.', 'payed', { note: 'Spell it "paid", like "said" and "laid".' }],
    ['make made made', 'to create', 'My mother [made] dosas yesterday.', 'You have [made] a small mistake.', 'maked'],
    ['hear heard heard', 'to notice a sound', 'I [heard] a strange noise last night.', 'We have [heard] this song before.', 'heared'],
    ['shoot shot shot', 'to fire a gun', 'The hunter [shot] at the target yesterday.', 'The guard has [shot] the tiger in the leg.', 'shooted'],
    ['win won won', 'to come first', 'Our school [won] the cup last year.', 'She has [won] two medals.', 'winned'],
    ['dig dug dug', 'to make a hole in the ground', 'The farmers [dug] a well last summer.', 'The dog has [dug] a hole in the garden.', 'digged'],
    ['stick stuck stuck', 'to fix with glue', 'She [stuck] a stamp on the envelope yesterday.', 'He has [stuck] a notice on the door.', 'sticked'],
    ['sting stung stung', 'to prick like a bee', 'A bee [stung] him on the hand yesterday.', 'A scorpion has [stung] the farmer.', 'stinged'],
    ['swing swung swung', 'to move to and fro', 'The gate [swung] open a moment ago.', 'Public opinion has [swung] in her favour.', 'swinged'],
    ['cling clung clung', 'to hold on tightly', 'The child [clung] to his mother last night.', 'They have [clung] to their old customs.', 'clinged'],
    ['spin spun spun', 'to turn round fast', 'The wheel [spun] round and stopped a minute ago.', 'The spider has [spun] a web in the corner.', 'spinned'],
    ['slide slid slid', 'to move smoothly', 'The box [slid] off the shelf last night.', 'The company has [slid] into debt.', 'slided'],
    ['get got got', 'to receive', 'He [got] a letter from the bank yesterday.', 'She has [got] a new job in Pune.', 'getted', { alsoThird: ['gotten'], note: 'American English also uses "gotten" as the third form.' }],
  ]),
  ...verbs('back-to-first', [
    ['come came come', 'to move towards', 'My uncle [came] to see us yesterday.', 'The results have [come] at last.', 'comed'],
    ['become became become', 'to grow to be', 'She [became] a doctor last year.', 'The matter has [become] serious.', 'becomed'],
    ['overcome overcame overcome', 'to defeat a difficulty', 'He [overcame] his fear of water last summer.', 'They have [overcome] many problems.', 'overcomed'],
    ['run ran run', 'to move fast on foot', 'The boy [ran] to the station yesterday.', 'She has [run] this shop for years.', 'runned'],
  ]),
  ...verbs('i-a-u', [
    ['begin began begun', 'to start', 'The class [began] ten minutes ago.', 'The rain has [begun] again.', 'beginned'],
    ['drink drank drunk', 'to take in a liquid', 'He [drank] two glasses of milk last night.', 'The baby has [drunk] all the milk.', 'drinked'],
    ['ring rang rung', 'to make the sound of a bell', 'The phone [rang] twice last night.', 'The bell has [rung] already.', 'ringed'],
    ['sing sang sung', 'to make music with the voice', 'She [sang] a folk song at the party last night.', 'He has [sung] in three films.', 'singed'],
    ['sink sank sunk', 'to go down in water', 'The boat [sank] near the harbour last week.', 'The ship has [sunk] to the sea bed.', 'sinked', { alsoPast: ['sunk'] }],
    ['swim swam swum', 'to move through water', 'He [swam] across the river yesterday.', 'She has [swum] in this lake many times.', 'swimmed'],
    ['shrink shrank shrunk', 'to become smaller', 'My shirt [shrank] in the wash last week.', 'The market has [shrunk] by ten per cent.', 'shrinked', { alsoPast: ['shrunk'], alsoThird: ['shrunken'] }],
    ['spring sprang sprung', 'to jump, or to appear suddenly', 'The cat [sprang] on the mouse a moment ago.', 'New shops have [sprung] up along the road.', 'springed', { alsoPast: ['sprung'] }],
  ]),
  ...verbs('all-different', [
    ['go went gone', 'to move away', 'He [went] to Delhi last week.', 'She has [gone] to the market.', 'goed'],
    ['do did done', 'to perform', 'He [did] the work alone yesterday.', 'I have [done] my homework.', 'doed'],
    ['see saw seen', 'to notice with the eyes', 'I [saw] him at the bus stop yesterday.', 'We have [seen] this film twice.', 'seed'],
    ['saw sawed sawn', 'to cut with a saw', 'The carpenter [sawed] the plank in half yesterday.', 'He has [sawn] the log into four pieces.', 'seen', { sense: 'to cut wood', alsoThird: ['sawed'] }],
    ['take took taken', 'to get hold of', 'She [took] the wrong bus yesterday.', 'Someone has [taken] my pen.', 'taked'],
    ['mistake mistook mistaken', 'to understand wrongly', 'He [mistook] me for my brother yesterday.', 'You have [mistaken] my meaning.', 'mistaked'],
    ['shake shook shaken', 'to move quickly up and down', 'The captains [shook] hands after the match yesterday.', 'The news has [shaken] the whole town.', 'shaked'],
    ['give gave given', 'to hand over', 'He [gave] me his number yesterday.', 'The teacher has [given] us a test.', 'gived'],
    ['forgive forgave forgiven', 'to stop being angry with', 'She [forgave] her brother last year.', 'I have [forgiven] him for the mistake.', 'forgived'],
    ['write wrote written', 'to put words on paper', 'He [wrote] a long letter last night.', 'She has [written] three novels.', 'writed'],
    ['drive drove driven', 'to control a vehicle', 'My father [drove] us to the airport yesterday.', 'He has [driven] this bus since 2012.', 'drived'],
    ['ride rode ridden', 'to travel on a horse or bike', 'She [rode] her bicycle to school yesterday.', 'I have never [ridden] a horse.', 'rided'],
    ['eat ate eaten', 'to take food', 'We [ate] at a small hotel last night.', 'The children have [eaten] all the mangoes.', 'eated'],
    ['speak spoke spoken', 'to talk', 'The minister [spoke] for an hour last night.', 'I have [spoken] to the manager.', 'speaked'],
    ['break broke broken', 'to separate into pieces', 'The boy [broke] the window yesterday.', 'She has [broken] her promise.', 'breaked'],
    ['steal stole stolen', 'to take without permission', 'Someone [stole] her purse last night.', 'Thieves have [stolen] the idol.', 'stealed'],
    ['freeze froze frozen', 'to turn into ice', 'The lake [froze] last winter.', 'The water in the pipes has [frozen].', 'freezed'],
    ['choose chose chosen', 'to pick', 'She [chose] the blue saree yesterday.', 'They have [chosen] a new captain.', 'choosed'],
    ['wake woke woken', 'to stop sleeping', 'He [woke] up late yesterday.', 'The noise has [woken] the baby.', 'waken', { alsoPast: ['waked'], alsoThird: ['waked', 'woke', 'waken'] }],
    ['wear wore worn', 'to have on the body', 'She [wore] a red coat yesterday.', 'He has [worn] the same shoes for years.', 'weared'],
    ['tear tore torn', 'to pull apart', 'He [tore] the letter to pieces last night.', 'The nail has [torn] my sleeve.', 'teared'],
    ['swear swore sworn', 'to promise seriously', 'The witness [swore] to tell the truth yesterday.', 'He has [sworn] to keep the secret.', 'sweared'],
    ['grow grew grown', 'to become bigger', 'The farmers [grew] cotton here last year.', 'The city has [grown] very fast.', 'growed'],
    ['know knew known', 'to have in the mind', 'Nobody [knew] the answer yesterday.', 'I have [known] him since childhood.', 'knowed'],
    ['throw threw thrown', 'to send through the air', 'He [threw] the ball over the wall yesterday.', 'Someone has [thrown] a stone at the car.', 'throwed'],
    ['blow blew blown', 'to move like the wind', 'A strong wind [blew] all night yesterday.', 'The storm has [blown] the roof away.', 'blowed'],
    ['draw drew drawn', 'to make a picture, or to pull', 'She [drew] a map on the board yesterday.', 'The show has [drawn] a large crowd.', 'drawed'],
    ['withdraw withdrew withdrawn', 'to take back or take out', 'He [withdrew] five thousand rupees yesterday.', 'The bank has [withdrawn] the scheme.', 'withdrawed'],
    ['undergo underwent undergone', 'to go through something hard', 'She [underwent] an operation last month.', 'The city has [undergone] many changes.', 'undergoed'],
    ['undertake undertook undertaken', 'to agree to do', 'The firm [undertook] the repairs last year.', 'The state has [undertaken] a new survey.', 'undertaked'],
    ['forbid forbade forbidden', 'to order not to do', 'The doctor [forbade] him to smoke last week.', 'The school has [forbidden] mobile phones.', 'forbidded', { alsoPast: ['forbad'], alsoThird: ['forbid'] }],
    ['bite bit bitten', 'to cut with the teeth', 'A stray dog [bit] him last night.', 'A snake has [bitten] the farmer.', 'bited', { alsoThird: ['bit'] }],
    ['hide hid hidden', 'to keep out of sight', 'She [hid] the gifts under the bed last night.', 'He has [hidden] the key somewhere.', 'hided', { alsoThird: ['hid'] }],
    ['forget forgot forgotten', 'to fail to remember', 'I [forgot] my password yesterday.', 'She has [forgotten] my name.', 'forgetted', { alsoThird: ['forgot'] }],
    ['beat beat beaten', 'to defeat or hit', 'India [beat] Australia by ten runs last night.', 'Our team has [beaten] them twice.', 'beated', { alsoThird: ['beat'] }],
    ['show showed shown', 'to let someone see', 'He [showed] me his new watch yesterday.', 'The survey has [shown] good results.', '', { alsoThird: ['showed'] }],
    ['swell swelled swollen', 'to become bigger and rounder', 'His ankle [swelled] after the fall yesterday.', 'Her finger has [swollen] badly.', '', { alsoThird: ['swelled'] }],
    ['weave wove woven', 'to make cloth from threads', 'She [wove] a silk saree last year.', 'They have [woven] this carpet by hand.', '', { alsoPast: ['weaved'], alsoThird: ['weaved'] }],
  ]),
]

/** Verbs whose -ed and -t forms are both right; they are listed but never asked in the game. */
export const BOTH_RIGHT: [base: string, forms: string][] = [
  ['burn', 'burned / burnt'],
  ['learn', 'learned / learnt'],
  ['dream', 'dreamed / dreamt'],
  ['spell', 'spelled / spelt'],
  ['smell', 'smelled / smelt'],
  ['spill', 'spilled / spilt'],
  ['spoil', 'spoiled / spoilt'],
  ['lean', 'leaned / leant'],
  ['leap', 'leaped / leapt'],
  ['kneel', 'knelt / kneeled'],
  ['light', 'lit / lighted'],
]
