// Memory aids for the 120 grammar rules: a short trick (`hook`) for every rule and, where a rule has words or conditions
// to learn by heart, a small mind map (`map`) that sorts them into branches. Written for PrepBuddy; they restate the rules
// in src/data/grammarRules.ts and add nothing the rules do not say.
import type { RuleMemory } from '../lib/grammarRules'

export const GRAMMAR_MEMORY: Record<number, RuleMemory> = {
  1: {
    hook: 'EACH counts them one by one (even two hands); EVERY sweeps the whole group (three or more) and can never stand alone, so no "every of".',
    map: [
      { label: 'Each', words: ['two or more', 'adjective or pronoun', 'each of the …', 'each hand'] },
      { label: 'Every', words: ['more than two', 'adjective only', 'every reason (abstract nouns)'] },
      { label: 'Both', words: ['singular verb'] },
    ],
  },
  2: { hook: 'BOTH + NOT ties a knot. Untie it with NEITHER … NOR.' },
  3: {
    hook: 'WHO for humans, WHICH for animals and things, THAT for anything. After ONLY, SAME, ALL, ANY, NOTHING and the BEST, only THAT passes the test.',
    map: [
      { label: 'Amounts', words: ['all', 'any', 'much', 'little', 'few', 'none', 'no'] },
      { label: 'One of a kind', words: ['only', 'the same', 'superlatives (the best, the first)'] },
      { label: '-thing words', words: ['something', 'anything', 'nothing'] },
    ],
  },
  4: {
    hook: 'Step back one tense: "If I see, I will; if I saw, I would; if I had seen, I would have." Universal truths keep the present in both halves.',
    map: [
      { label: 'Type I (possible)', words: ['if + present', 'will / shall / can / may / must + V1'] },
      { label: 'Type II (in theory)', words: ['if + past', 'would / could / might / should + V1'] },
      { label: 'Type III (too late)', words: ['if + had + V3', 'would / could / might / should + have + V3'] },
    ],
  },
  5: {
    hook: 'ONE of the boys IS; one of the boys WHO ARE (who points back to the crowd). The ONLY one of the boys who IS stands alone again.',
  },
  6: {
    hook: 'A ten-inch snake has no s on its inches: number + unit + noun keeps the unit singular. But hands get filled: handfuls, spoonfuls.',
    map: [
      { label: 'Unit stays singular', words: ['a ten-inch snake', 'a five-year plan', 'a two-rupee coin'] },
      { label: '-ful units add s', words: ['handfuls', 'spoonfuls', 'cupfuls', 'mouthfuls', 'glassfuls', 'fistfuls'] },
    ],
  },
  7: { hook: 'One lump sum, one trip, one stretch: singular. Split it up (part by car, part on foot) and it becomes plural.' },
  8: { hook: 'Gold cannot beat itself: a member of the group is compared with ANY OTHER; an outsider with ALL.' },
  9: {
    hook: 'FOR = For how long (a period); SINCE = Starting point. Both want a perfect tense, and the since-clause is simple past.',
    map: [
      { label: 'For', words: ['six months', 'two years', 'a long time'] },
      { label: 'Since', words: ['2008', 'last Tuesday', '8 a.m.', 'since he left (past)'] },
    ],
  },
  10: { hook: 'First happened, first HAD: the earlier action is had + V3, the later one plain V2.' },
  11: { hook: 'A gerund needs an owner: MY borrowing, HIS singing, never ME borrowing.' },
  12: {
    hook: 'Put a negative adverb in front and the helping verb jumps ahead of the subject: "Never HAVE I seen …". No sooner marries THAN.',
  },
  14: {
    hook: 'SoonER is a comparative, so it takes THAN (like bigger than). HARDLY, SCARCELY, BARELY are about the moment, so they take WHEN.',
    map: [
      { label: '… than', words: ['No sooner had …'] },
      { label: '… when', words: ['Hardly had …', 'Scarcely had …', 'Barely had …'] },
    ],
  },
  13: {
    hook: 'Go to school to learn: no THE. Go to THE school to meet the teacher: an extra purpose gets an extra word.',
    map: [
      { label: 'Learning', words: ['school', 'college', 'university'] },
      { label: 'Worship', words: ['church', 'temple', 'mosque'] },
      { label: 'Law', words: ['court', 'prison', 'jail'] },
      { label: 'Everyday', words: ['bed', 'table', 'hospital', 'market'] },
    ],
  },
  15: {
    hook: 'No object after these verbs? The verb hugs itSELF. Picture Meera\'s day: she ENJOYED herself, AVAILED herself of a discount, PRIDED herself on her work, then ADAPTED herself to the rush.',
    map: [
      { label: 'Feel good', words: ['enjoy oneself', 'amuse oneself', 'pride oneself ON'] },
      { label: 'Take or leave', words: ['avail oneself OF', 'absent oneself FROM'] },
      { label: 'Fit in', words: ['adjust oneself TO', 'adapt oneself TO', 'reconcile oneself TO', 'resign oneself TO'] },
      { label: 'Work hard', words: ['exert oneself', 'apply oneself TO'] },
      { label: 'Courtroom', words: ['acquit oneself (well)', 'avenge oneself ON'] },
    ],
  },
  16: {
    hook: 'The bathroom verbs need no SELF: you BATHE, SHAVE, HIDE, KEEP quiet and STOP, not "bathe himself".',
    map: [{ label: 'No reflexive', words: ['bathe', 'shave', 'hide', 'keep', 'stop', 'turn', 'move', 'rest', 'qualify'] }],
  },
  17: {
    hook: '"As well as" and its friends are tag-alongs: the verb listens only to the FIRST subject.',
    map: [
      { label: 'Adding', words: ['as well as', 'along with', 'together with', 'in addition to', 'with', 'like'] },
      { label: 'Leaving out', words: ['and not', 'rather than', 'except', 'but', 'besides', 'unlike'] },
      { label: 'Leading', words: ['accompanied by', 'led by', 'governed by', 'run by'] },
      { label: 'Measuring', words: ['no less than', 'more than one', 'nothing but'] },
    ],
  },
  18: {
    hook: 'C for the thing, S for the action: adviCe is a noun (ice is a thing), adviSe is a verb. beliEF is a fact you hold; belieVE is a Verb.',
    map: [
      { label: 'Noun', words: ['advice', 'practice', 'belief'] },
      { label: 'Verb', words: ['advise', 'practise', 'believe'] },
    ],
  },
  19: { hook: 'Finish the sentence in your head: "taller than HE (is)"; "I like you more than HIM (than I like him)".' },
  20: { hook: 'HE → WHO, HIM → WHOM: both object words end in M.' },
  21: {
    hook: 'These words refuse "your / his": say "the sight OF him", "separation FROM her", not "his sight".',
    map: [
      { label: 'Polite asks', words: ['excuse', 'pardon', 'favour', 'leave'] },
      { label: 'News', words: ['mention', 'report'] },
      { label: 'Eyes and distance', words: ['sight', 'separation'] },
    ],
  },
  22: {
    hook: 'EACH OTHER for a pair, ONE ANOTHER for a crowd. AN + OTHER is one word: another.',
  },
  23: {
    hook: 'Pair OR with a negative: seldom or NEVER, little or NOTHING. With IF, add EVER/ANYTHING: seldom, if ever; little, if anything.',
  },
  24: { hook: 'THE VERY best (very sits inside "the"); MUCH THE best (much stands outside). Much also goes with "more" words: much better, much admired.' },
  25: { hook: 'Food first, describers wait: ENOUGH food, but tall ENOUGH.' },
  26: {
    hook: 'Ballot verbs drop AS: we ELECT, CHOOSE, APPOINT, NAME, CALL, MAKE, THINK and CONSIDER him leader. Seeing and showing verbs keep AS.',
    map: [
      { label: 'Take AS', words: ['regard', 'treat', 'define', 'describe', 'depict', 'portray', 'view', 'know', 'respect'] },
      { label: 'No AS', words: ['elect', 'choose', 'appoint', 'name', 'call', 'make', 'think', 'consider'] },
    ],
  },
  27: { hook: 'Although … YET is fine; although … BUT says the same "in spite of" twice.' },
  28: {
    hook: 'What you HAVE, SENSE or FEEL is a state, not an action, so no -ing: "I own a car", never "I am owning a car".',
    map: [
      { label: 'Have', words: ['own', 'have', 'possess', 'belong', 'owe', 'contain', 'consist', 'include'] },
      { label: 'Sense', words: ['see', 'hear', 'smell', 'taste', 'feel', 'notice', 'appear', 'seem', 'resemble'] },
      { label: 'Mind and heart', words: ['know', 'think', 'love', 'like', 'hate', 'want', 'need', 'wish', 'desire'] },
    ],
  },
  29: {
    hook: 'Words that look back from now call for HAVE + V3.',
    map: [
      { label: 'Ever or not', words: ['ever', 'never', 'yet', 'already'] },
      { label: 'Close to now', words: ['just', 'now', 'lately', 'recently'] },
      { label: 'Up to now', words: ['so far', 'up to now', 'until', 'always'] },
      { label: 'How often', words: ['often', 'occasionally'] },
    ],
  },
  30: {
    hook: 'One team acting as one: singular. Members doing different things: plural. Some herd words are always plural.',
    map: [
      { label: 'Always plural', words: ['police', 'people', 'cattle', 'poultry', 'vermin', 'clergy', 'gentry', 'folk', 'peasantry', 'infantry', 'cavalry'] },
      { label: 'Collective', words: ['audience', 'army', 'jury', 'team', 'committee'] },
    ],
  },
  31: {
    hook: 'Every -IOR word points TO someone (superior TO, junior TO). Add PAIKA: Prefer, Addicted, Injurious, Known, Ancillary.',
    map: [
      { label: '-ior words', words: ['superior', 'inferior', 'junior', 'senior', 'ulterior', 'exterior', 'posterior'] },
      { label: 'PAIKA', words: ['prefer', 'addicted', 'injurious', 'known', 'ancillary'] },
      { label: 'Passive', words: ['married to', 'known to'] },
    ],
  },
  32: { hook: 'AS … AS can say yes or no; SO … AS only says NO.' },
  33: { hook: 'TIMES travels with AS … AS: three times AS big AS, never three times bigger than.' },
  34: { hook: 'Indirect speech stops asking: "He asked where I WAS going", not "where WAS I going".' },
  35: {
    hook: 'The neighbour rule: with OR or NOR the verb copies the subject standing next to it.',
    map: [{ label: 'Joiners', words: ['or', 'nor', 'either … or', 'neither … nor', 'not only … but also'] }],
  },
  36: { hook: 'Two qualities of one thing: MORE + plain adjective ("more brave than wise"), not braver.' },
  37: {
    hook: 'MANY A man IS: it sounds like a crowd but walks alone. A GREAT MANY men ARE.',
    map: [
      { label: 'Singular', words: ['more than one + singular noun', 'many a + singular noun'] },
      { label: 'Plural', words: ['many', 'a good many', 'a great many'] },
    ],
  },
  38: { hook: 'Doubt → WHETHER (or if). NO doubt → THAT: once you are sure, say "that".' },
  39: {
    hook: 'Truths do not age: they keep their present tense even after "he said".',
    map: [{ label: 'Tense stays', words: ['universal truth', 'historical fact', 'proverb', 'habit'] }],
  },
  40: {
    hook: 'No article, no hope (little / few = hardly any). A = a bit (some). THE = all there is. SOME says yes; ANY asks or denies.',
    map: [
      { label: 'Uncountable', words: ['little', 'a little', 'the little'] },
      { label: 'Countable', words: ['few', 'a few', 'the few'] },
      { label: 'Some / any', words: ['some: positive, offers', 'any: questions, negatives'] },
    ],
  },
  41: {
    hook: 'After a preposition a pronoun becomes an object: between you and ME, all except HIM, let US. "As well as" is not a preposition.',
  },
  42: {
    hook: 'Good news: 2-3-1 (You, he and I; be polite, go last). Bad news: 1-2-3 (take the blame first). All plural: 1-2-3.',
  },
  43: {
    hook: 'If one word already says it, do not say it twice.',
    map: [
      { label: 'Back / again', words: ['return back', 'retreat back', 'reborn again'] },
      { label: 'Past', words: ['previous records', 'past history'] },
      { label: 'Ending', words: ['final conclusion', 'final destination'] },
      { label: 'Sharing', words: ['mutual agreement', 'consensus opinion'] },
      { label: 'Approximate', words: ['rough estimate', 'rough approximation'] },
      { label: 'No NOT after', words: ['until', 'unless', 'lest', 'forbid', 'prohibit', 'prevent', 'deny', 'refuse', 'dissuade'] },
    ],
  },
  44: {
    hook: 'Only living owners get \'s: the boy\'s bag, the legs OF the table. Things get \'s only when measured, in the sky, a place, or treated like people.',
    map: [
      { label: 'Measures', words: ['time', 'weight', 'distance', 'unit'] },
      { label: 'Place and sky', words: ['place', 'heavenly bodies'] },
      { label: 'Language', words: ['idiom', 'personification'] },
    ],
  },
  45: { hook: 'Yesterday is gone, so HAVE cannot visit it: a named past time takes the simple past.' },
  46: {
    hook: 'Nothing is MORE unique: words that are already at the top take no "most" and no "completely".',
    map: [
      { label: 'Top already', words: ['unique', 'perfect', 'ideal', 'excellent', 'extreme', 'chief'] },
      { label: 'Whole', words: ['entire', 'complete', 'whole', 'total'] },
      { label: 'Shapes', words: ['round', 'square', 'circular', 'spherical', 'rectangular'] },
      { label: 'Yes or no', words: ['right', 'wrong', 'empty', 'impossible', 'deaf', 'blind'] },
      { label: 'Others', words: ['annual', 'golden', 'solar', 'external', 'singular'] },
    ],
  },
  47: { hook: 'QUITE already means ALL: pick one. (Quiet is silence.)' },
  48: { hook: 'AGO means it is over: simple past. BEFORE: the earlier action HAD.' },
  49: { hook: 'One shared car: Ram and Shyam\'s car (one \'s at the end). Two cars: Ram\'s and Shyam\'s cars.' },
  50: { hook: 'IT\'S = IT IS (the apostrophe marks a missing letter). ITS owns something, and owners like HIS have no apostrophe.' },
  51: { hook: 'A number of = MANY: plural verb. THE number = one figure: singular verb.' },
  52: { hook: 'It is time WE WENT: the time is already late, so the verb is past. No subject? "It is time TO go".' },
  53: { hook: 'Angry WITH Who (people), angry AT Things. Annoyed works the same way.' },
  54: { hook: 'You know HOW to swim: "know" needs a question word before TO.' },
  55: { hook: 'Words ending in -ER take THAN, like comparatives: othER than, rathER than. ELSE takes BUT.' },
  56: { hook: 'Kind, sort and type are the boss nouns: "this kind of books IS".' },
  57: {
    hook: 'IN is sitting still; INTO is moving in or changing; INSIDE is from outside to in.',
    map: [
      { label: 'In', words: ['already inside', 'still'] },
      { label: 'Into', words: ['entering', 'change of state'] },
      { label: 'Inside', words: ['outside → in'] },
    ],
  },
  58: { hook: 'Written WITH a pen, BY a poet: tools take with, people take by. Also BY my watch, BY five o\'clock.' },
  59: { hook: 'A race STARTS ON Monday (once). You PREPARE FROM Monday (it carries on).' },
  60: {
    hook: 'If a noun could follow this TO ("used to it"), the verb after it takes -ing: "used to working".',
    map: [
      { label: 'Habits', words: ['be used to', 'accustomed to', 'addicted to', 'given to', 'prone to'] },
      { label: 'Aims', words: ['with a view to', 'look forward to', 'devoted to', 'disposed to'] },
      { label: 'Others', words: ['in addition to', 'confess to', 'come to'] },
    ],
  },
  61: { hook: 'Ears, not eyes: AN hour, AN MBA, but A university, A European, A one-rupee note.' },
  62: {
    hook: 'THE for the one and only, and for groups and long things.',
    map: [
      { label: 'Water', words: ['rivers', 'seas', 'oceans', 'bays', 'canals'] },
      { label: 'Land groups', words: ['mountain ranges', 'island groups', 'deserts'] },
      { label: 'Names', words: ['newspapers', 'holy books', 'ships', 'the USA / the UK', 'political parties', 'armed forces', 'government bodies'] },
      { label: 'Unique', words: ['the sun', 'the moon', 'superlatives', 'the more … the more'] },
      { label: 'Other', words: ['musical instruments', 'the river Nile'] },
    ],
  },
  63: {
    hook: 'One single name, no THE. Make it particular ("the breakfast I had") and THE comes back.',
    map: [
      { label: 'Places', words: ['cities', 'countries', 'continents', 'streets'] },
      { label: 'Single features', words: ['one lake', 'one peak', 'one island'] },
      { label: 'In general', words: ['languages', 'sports', 'meals', 'seasons', 'God', 'life', 'money'] },
    ],
  },
  64: { hook: 'THE + adjective = a whole crowd: the rich ARE, the poor ARE.' },
  65: { hook: 'City after city, day by day: the twin nouns stay singular.' },
  66: {
    hook: 'The main word takes the s: daughterS-in-law, passerS-by, commanderS-in-chief. Old plurals change their vowels: feet, geese, teeth, mice.',
    map: [
      { label: 'Vowel change', words: ['foot-feet', 'goose-geese', 'tooth-teeth', 'mouse-mice', 'louse-lice', 'man-men', 'woman-women'] },
      { label: 'First word', words: ['daughters-in-law', 'passers-by', 'commanders-in-chief'] },
      { label: 'Last word', words: ['book-cases', 'class-fellows'] },
      { label: 'Both words', words: ['men-servants', 'lords-justices'] },
    ],
  },
  67: { hook: 'MALE / FEMALE tell the kind (female ward); MAN / WOMAN tell the job (woman doctor). A compound owner takes \'s at the very end: sister-in-law\'s.' },
  68: { hook: 'ANTE means before: the antecedent is the noun before "who". No noun before it? Use WHOever.' },
  69: { hook: 'Tags flip: a positive sentence takes a negative tag, a negative one a positive tag.' },
  70: { hook: 'There is no "amn\'t": I am right, AREN\'T I?' },
  71: {
    hook: '"Some Birds Hardly Sing Now": Seldom, Barely, Hardly, Scarcely, Never are secret NOs, so the tag is positive.',
  },
  72: { hook: 'The tag copies the tense: "He is going, ISN\'T he?", not "doesn\'t he?".' },
  73: { hook: 'Each / every: singular in the sentence, THEY in the tag.' },
  74: { hook: 'The team acting as one: IT. Members acting separately: THEY.' },
  75: { hook: 'Let us = we suggest, so the tag is SHALL WE?' },
  76: {
    hook: 'Small to big: AT a point, ON a surface or day, IN an area, month or year. Last, next, today, tomorrow take no preposition.',
    map: [
      { label: 'At', words: ['5 o\'clock', 'the station'] },
      { label: 'On', words: ['Monday', '15 August', 'the table'] },
      { label: 'In', words: ['June', '2026', 'the morning', 'Delhi'] },
      { label: 'None', words: ['last Monday', 'next week', 'today', 'tomorrow', 'yesterday'] },
    ],
  },
  77: { hook: 'BOTH loves AND, never AS WELL AS. You are good AT something.' },
  78: { hook: 'LEST pairs with SHOULD (or a bare verb), never WOULD. It already means "otherwise", so no NOT.' },
  79: { hook: 'UNTIL is about time (until the bell), UNLESS about a condition (unless you work). TILL never starts a sentence.' },
  80: { hook: 'Match the shapes: -ing with -ing, to with to, noun with noun. After not only / either / neither, both sides take the same kind of words.' },
  81: {
    hook: 'Prepositions are married to their words: learn the couples.',
    map: [
      { label: 'TO', words: ['superior to', 'reaction to', 'response to', 'visit to'] },
      { label: 'FOR', words: ['reason for', 'responsibility for', 'advertisement for'] },
      { label: 'INTO / IN', words: ['inquiry into', 'research into', 'increase in'] },
      { label: 'OF / ON / AT', words: ['knowledge of', 'member of', 'congratulations on', 'attempt at'] },
      { label: 'FROM / THAN', words: ['different from', 'older than', 'better than'] },
    ],
  },
  82: { hook: 'Follow the last word: TOO MUCH + noun (too much sugar), MUCH TOO + adjective (much too sweet).' },
  83: {
    hook: 'HIS must hold a noun: his belongings, his earnings, not "his belong".',
    map: [
      { label: 'Verb + s', words: ['belongings', 'earnings', 'surroundings'] },
      { label: 'Always plural', words: ['riches', 'premises', 'spectacles', 'valuables', 'proceeds', 'wages', 'goods', 'scissors', 'trousers', 'tongs'] },
    ],
  },
  84: { hook: 'Politics IS a career; his politics ARE his views.' },
  85: { hook: 'Maths and statistics are ONE subject (is) but MANY numbers (are). Data ARE (one datum). One summons, two summonses.' },
  86: { hook: 'A friend OF MINE = one of many (possessive). THE friend OF ME = the only one (objective).' },
  87: { hook: 'ALSO never ends a sentence; TOO and AS WELL can. TOO meaning "very" needs a result: too hot TO go out.' },
  88: { hook: 'May God BLESS you: wishes and prayers use the plain V1, whatever the subject.' },
  89: { hook: 'An opening that is not about the subject needs IT: "It being a holiday, the shops were shut."' },
  90: { hook: 'A pen to write WITH, a chair to sit ON: the infinitive keeps its preposition.' },
  91: { hook: 'Two helpers, two verbs: "I have watched and will watch", not "have and will watch".' },
  92: {
    hook: 'Things that come in pairs, and money and feeling words, are always plural. Count them with "a pair of".',
    map: [
      { label: 'Pairs', words: ['scissors', 'trousers', 'jeans', 'shorts', 'pyjamas', 'pantaloons', 'glasses', 'goggles', 'pliers', 'tongs'] },
      { label: 'Money and things', words: ['belongings', 'savings', 'earnings', 'proceeds', 'clothes', 'contents', 'premises'] },
      { label: 'Feelings', words: ['thanks', 'congratulations', 'regards', 'tidings'] },
      { label: 'Places', words: ['surroundings', 'outskirts'] },
    ],
  },
  93: {
    hook: 'Ends in -s, but it is one subject: news, physics, economics IS.',
    map: [
      { label: 'Subjects', words: ['mathematics', 'physics', 'economics', 'statistics', 'politics', 'mechanics', 'classics'] },
      { label: 'Sports', words: ['athletics', 'gymnastics', 'innings'] },
      { label: 'Others', words: ['news', 'summons', 'gallows'] },
    ],
  },
  94: {
    hook: 'Pack your luggage, furniture and jewellery, enjoy the scenery, take advice: none of them ever take -s. Count them with "a piece of".',
    map: [
      { label: 'Things', words: ['furniture', 'luggage', 'baggage', 'equipment', 'machinery', 'jewellery'] },
      { label: 'Ideas', words: ['information', 'advice', 'poetry', 'scenery'] },
      { label: 'Body', words: ['hair'] },
    ],
  },
  95: { hook: 'The if-clause sets the beat: present → will, past → would, had + V3 → would have + V3. "Had he come" = "If he had come".' },
  96: { hook: 'ALL and BOTH go first: all my friends, both my hands.' },
  97: {
    hook: 'Do not double up: AS SOON AS takes no THAN, AS takes no SO, and DUE TO never sits with THE REASON.',
  },
  98: { hook: 'Quantity is SMALL or LARGE; little and few belong to other nouns.' },
  99: {
    hook: 'Birds FLY (flew, flown), rivers FLOW (flowed). You FIND (found) a coin but FOUND (founded) a company. Pictures are HUNG, criminals HANGED.',
    map: [
      { label: 'Fly / flow', words: ['fly-flew-flown', 'flow-flowed-flowed'] },
      { label: 'Find / found', words: ['find-found-found', 'found-founded-founded'] },
      { label: 'Hang', words: ['a prisoner: hanged', 'a picture: hung'] },
    ],
  },
  100: {
    hook: 'You LIE (fib) and lied; you LAY (put) a book and laid it; you LIE (rest) down, lay there, have lain.',
    map: [
      { label: 'Lie (fib)', words: ['lie', 'lied', 'lied'] },
      { label: 'Lay (put)', words: ['lay', 'laid', 'laid'] },
      { label: 'Lie (rest)', words: ['lie', 'lay', 'lain'] },
    ],
  },
  101: {
    hook: 'Die OF an illness, die FROM a cause such as wounds.',
    map: [{ label: 'Die …', words: ['of: disease', 'from: a reason', 'in: a place or event', 'by: the means', 'with: the company'] }],
  },
  102: { hook: 'BesideS has an extra S, for an extra thing (in addition). Beside is by the side.' },
  103: {
    hook: 'These -ly words describe nouns only: a friendly man, but "he spoke in a friendly manner".',
    map: [
      { label: 'Character', words: ['friendly', 'cowardly', 'miserly', 'manly', 'orderly'] },
      { label: 'Time', words: ['weekly', 'monthly', 'yearly'] },
    ],
  },
  104: { hook: 'An adverb may sit at the start, the middle (between helper and verb) or the end, but never between a verb and its object.' },
  105: { hook: '"My Parents Frequently Travel": Manner, Place, Frequency, Time.' },
  106: { hook: 'VERY for plain words (very good); MUCH for "more" words (much better) and past participles (much loved).' },
  107: { hook: 'Keep the pairs together: BETWEEN … AND, FROM … TO.' },
  108: {
    hook: 'Add -s and the meaning changes: airs are pride, woods are a forest, arms are weapons.',
    map: [
      { label: 'Nature', words: ['wood → woods (forest)', 'air → airs (pride)', 'iron → irons (fetters)'] },
      { label: 'Power', words: ['arm → arms (weapons)', 'force → forces (troops)', 'colour → colours (flags)'] },
      { label: 'Conduct', words: ['manner → manners', 'moral → morals', 'custom → customs (duties)'] },
      { label: 'Records', words: ['minute → minutes (of a meeting)', 'letter → letters (learning)', 'advice → advices (news)'] },
      { label: 'Others', words: ['spectacle → spectacles (glasses)', 'pain → pains (care)', 'good → goods', 'people → peoples (nations)'] },
    ],
  },
  109: { hook: 'Use OF for what is taught: a teacher of English. (An "English teacher" comes from England.)' },
  110: { hook: 'ONE takes ONE\'S; EACH and EVERY take HIS or HER.' },
  111: { hook: 'FEWER for what you can count (fewer coins), LESS for what you pour (less water).' },
  112: {
    hook: 'Elder in the family, older outside; latter of two, later in time; farther in miles, further in ideas.',
    map: [
      { label: 'Age', words: ['elder: family', 'older: anyone'] },
      { label: 'Time / order', words: ['later: time', 'latter: second of two', 'latest: newest', 'last: final', 'nearest: distance', 'next: order'] },
      { label: 'Distance', words: ['farther: miles', 'further: ideas'] },
      { label: 'Amount', words: ['less: uncountable', 'fewer: countable', 'lesser: not as great'] },
    ],
  },
  113: { hook: 'Compare apples with apples: the weather of Delhi with THAT of Mumbai; for plurals, THOSE of.' },
  114: {
    hook: 'One of, each of, either of, neither of: plural noun after, singular verb.',
  },
  115: { hook: 'The BEE rule: But, Except, Between → me, him, them. Let takes them too.' },
  116: { hook: 'After "it is" the pronoun stays the subject: It is I, it is he.' },
  117: { hook: 'SUCH goes with AS, ELSE with BUT, OTHER with THAN.' },
  118: { hook: 'Plurals that end in s just get an apostrophe: girls\' hostel. Avoid the hiss of girls\'s. Only "else\'s" keeps it.' },
  119: { hook: 'HIS has no apostrophe, and neither do hers, ours, yours, theirs or mine.' },
  120: {
    hook: 'These words stand after the verb, never before a noun: "He is asleep", not "an asleep boy".',
    map: [
      { label: 'A- words', words: ['afraid', 'asleep', 'alike', 'alone', 'aware'] },
      { label: 'Feelings', words: ['glad', 'sorry', 'sure'] },
      { label: 'Health', words: ['well', 'ill'] },
      { label: 'Others', words: ['due', 'ready', 'unable', 'worth'] },
    ],
  },
}
