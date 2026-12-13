// Practice material for the typing trainer: everyday English words (most common first) and original practice sentences.

/** Common English words, roughly most frequent first. Lessons filter this to the letters learnt so far. */
export const COMMON_WORDS: string[] = `
the of and to a in is you that it he was for on are as with his they at be this have from or one had by word but not what
all were we when your can said there use an each which she do how their if will up other about out many then them these so
some her would make like him into time has look two more write go see number no way could people my than first water been
call who oil its now find long down day did get come made may part over new sound take only little work know place year live
me back give most very after thing our just name good sentence man think say great where help through much before line right
too mean old any same tell boy follow came want show also around form three small set put end does another well large must big
even such because turn here why ask went men read need land different home us move try kind hand picture again change off play
spell air away animal house point page letter mother answer found study still learn should world high every near add food
between own below country plant last school father keep tree never start city earth eye light thought head under story saw left
few while along might close something seem next hard open example begin life always those both paper together got group often
run important until children side feet car mile night walk white sea began grow took river four carry state once book hear stop
without second later miss idea enough eat face watch far really almost let above girl sometimes mountain cut young talk soon
list song being leave family body music color stand sun question fish area mark dog horse birds problem complete room knew since
ever piece told usually friends easy heard order red door sure become top ship across today during short better best however low
hours black products happened whole measure remember early waves reached listen wind rock space covered fast several hold himself
toward five step morning passed vowel true hundred against pattern table north slowly money map farm pulled draw voice seen cold
cried plan notice south sing war ground fall king town unit figure certain field travel wood fire upon done english road half ten
fly gave box finally wait correct oh quickly person became shown minutes strong verb stars front feel fact inches street decided
contain course surface produce building ocean class note nothing rest carefully scientists inside wheels stay green known island
week less machine base ago stood plane system behind ran round boat game force brought understand warm common bring explain dry
though language shape deep thousands yes clear equation yet government filled heat full hot check object bread rule among noun
power cannot able six size dark ball material special heavy fine pair circle include built
ask add dad fad gas had has hall fall glad flag flash glass half shall salad lass jag lag sag gala alaska
desk said idea aside lake fake sake jade safe shade hike like file kite site tide side ride wide
fresh sheet sleep seed feed deal seal heal leaf lead read real tear fear dear year near hear clear
just jump joke judge major enjoy object project subject
quiz quit quite queen equal quick quality question require
zero zone size prize amaze freeze lazy dozen
vote very visit value voice seven never every level
mix fix six box tax next exam extra expert
bank loan rate cash debt fund bond deposit account interest balance credit branch officer clerk manager
exam test score rank merit paper marks quant reasoning practice speed accuracy
`.trim().split(/\s+/).filter((w, i, a) => a.indexOf(w) === i)

/** Words of seven or more letters, for the long-words lesson. */
export const LONG_WORDS = [
  'important', 'different', 'question', 'sentence', 'children', 'together', 'something', 'mountain', 'complete', 'remember',
  'products', 'happened', 'measure', 'covered', 'government', 'thousands', 'equation', 'material', 'building', 'scientists',
  'carefully', 'decided', 'surface', 'produce', 'machine', 'understand', 'language', 'example', 'interest', 'balance',
  'account', 'deposit', 'manager', 'officer', 'practice', 'accuracy', 'reasoning', 'knowledge', 'economy', 'education',
  'committee', 'necessary', 'environment', 'development', 'opportunity', 'information', 'performance', 'recommend', 'experience',
  'beautiful', 'business', 'difficult', 'excellent', 'financial', 'immediately', 'independent', 'management', 'particular',
  'responsible', 'technology', 'yesterday', 'community', 'executive', 'favourite', 'guarantee', 'hesitate', 'industrial',
  'jewellery', 'keyboard', 'literature', 'microphone', 'neighbour', 'organisation', 'parliament', 'quarterly', 'restaurant',
]

/** Original practice sentences, short and plain first, then longer ones with punctuation and numbers. */
export const SENTENCES_SHORT = [
  'The sun rose over the quiet hills.',
  'She reads the paper every morning.',
  'We walked to the bank after lunch.',
  'Keep your fingers on the home row.',
  'A good habit grows a little each day.',
  'The bus was late again today.',
  'He wrote his answer in the box.',
  'Look at the screen, not the keys.',
  'Practice makes the hands remember.',
  'The clerk opened a new account.',
  'Rain fell softly on the old roof.',
  'Our team won the final match.',
  'Read each word before you type it.',
  'The market opens at nine.',
  'Slow and steady wins the race.',
  'Turn left at the next signal.',
  'My brother likes cold coffee.',
  'Write the date at the top.',
  'The river runs past the town.',
  'Speed comes after accuracy.',
]

export const SENTENCES_LONG = [
  'The quick brown fox jumps over the lazy dog, then naps in the shade.',
  'Every candidate must reach the exam centre at least thirty minutes early.',
  'The branch manager approved the loan after checking all the documents.',
  'Typing with all ten fingers feels slow at first, but it soon becomes faster.',
  'Please keep your phone switched off during the test; it may be confiscated.',
  'The interest rate was raised by 25 basis points to control inflation.',
  'A calm mind reads the question twice and answers it once.',
  'In 2024, the city planted 15,000 trees along its main roads.',
  'Good typists rarely look down; they trust the bumps on F and J.',
  'The report, which was due on Monday, finally arrived on Thursday.',
  'Rest your wrists lightly, sit up straight, and breathe evenly.',
  'If you make a mistake, keep going; rhythm matters more than perfection.',
  'The committee will meet again next week to discuss the new budget.',
  'She saved 12% of her salary every month and bought a small flat.',
  'Accuracy first, then speed: that is the order every coach recommends.',
  'The train to Chennai leaves platform 4 at 6:45 in the evening.',
  'Do not rush the hard keys; let your fingers find them by feel.',
  'Our library has over 3,500 books, maps, and old newspapers.',
  'Reading widely builds vocabulary, and vocabulary builds confidence.',
  'He asked, "Is the office open on Saturday?" and waited for a reply.',
  'The bank introduced a new savings scheme for senior citizens.',
  'Short daily sessions beat one long session at the end of the week.',
  'Exports rose sharply this quarter, while imports stayed almost flat.',
  'Kindly submit the form before 5 p.m.; late entries will not be accepted.',
]

export const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)]

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Words made only of the given letters. */
export function wordsUsing(allowed: string, pool: readonly string[] = COMMON_WORDS): string[] {
  const set = new Set(allowed)
  return pool.filter((w) => [...w].every((c) => set.has(c)))
}
