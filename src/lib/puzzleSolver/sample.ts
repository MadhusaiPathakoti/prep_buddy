// Example puzzles for the "Try an example" buttons (and the verify script).

export interface SamplePuzzle {
  id: string
  title: string
  text: string
  /** the clues deliberately leave several arrangements open (the answer key lists the alternatives) */
  multi?: boolean
  /** a family-tree (blood relation) puzzle: solved by src/lib/familyTree, not by the logic-grid engine */
  family?: boolean
}

export const SAMPLES: SamplePuzzle[] = [
  {
    id: 'floors-cities',
    title: 'Floors & cities',
    text: `Eight persons - A, B, D, N, P, T, W, X - live on eight different floors of a building, such that the lowermost floor is numbered 1, the floor above it is numbered 2 and so on up to the topmost floor, which is numbered 8.

Each of them is from a different city - Nagpur, Delhi, Bhopal, Kolkata, Pune, Jaipur, Mumbai, Patna (not necessarily in the same order).

T lives two floors below the person from Bhopal.

A lives immediately below X.

A, who is from Kolkata, lives on either the topmost or the lowest floor.

W is from Pune.

T lives immediately above W.

N lives immediately above the person from Mumbai.

Two persons live between P and A.

T is from Nagpur.

The person from Patna lives immediately above X.

D is from Jaipur.`,
  },
  {
    id: 'months-cities',
    title: 'Months & cities',
    text: `Eight persons - D, G, J, N, T, V, W, Y - were born in eight different months of the same year, from May to December (not necessarily in the same order). Each person was born in one month only.

Each of them is from a different city - Mumbai, Jaipur, Pune, Lucknow, Indore, Chennai, Nagpur, Delhi (not necessarily in the same order).

T was born immediately after N.

The person from Jaipur was born immediately before the person from Mumbai.

D is from Chennai.

Two persons were born between D and G.

V, who is from Jaipur, was born in July.

D was born immediately after the person from Pune.

W, who is from Lucknow, was born in either the first or the last month of the list.

The person from Nagpur was born immediately after the person from Lucknow.

Y is from Indore.`,
  },
  {
    id: 'round-ages',
    title: 'Round table & ages',
    text: `Eight persons - Isha, Henry, Quinn, Frank, Yash, Mia, Walt, Olivia - are sitting around a circular table, all of them facing outside (away from the centre). (Left and right of a person are with respect to the direction that person is facing.)

Each of them has a different age - 26 years, 28 years, 37 years, 32 years, 23 years, 41 years, 35 years, 29 years (not necessarily in the same order).

The person who is 29 years old sits third to the left of the person who is 26 years old.

The person who is 41 years old sits at the immediate left of Frank.

If the person who is 32 years old sits exactly opposite to Frank, then the person who is 32 years old sits second to the left of the person who is 29 years old.

Henry sits at the immediate left of Yash.

Two persons sit between Henry and the person who is 28 years old when counted from the left of Henry.

Two persons sit between Mia and Walt when counted from the right of Mia.

The person who is 37 years old sits third to the right of Isha.

Olivia sits exactly opposite to Henry.

Either Frank sits exactly opposite to Walt or the person who is 32 years old sits second to the left of Frank, but not both.

It is not true that two persons sit between the person who is 41 years old and the person who is 37 years old when counted from the right of the person who is 41 years old.

If one person sits between the person who is 41 years old and Isha when counted from the left of the person who is 41 years old, then one person sits between the person who is 35 years old and the person who is 41 years old when counted from the right of the person who is 35 years old.

Neither Olivia nor the person who is 41 years old is an immediate neighbour of the person who is 35 years old.

Walt is 32 years old.`,
  },
  {
    id: 'flats-building',
    title: 'Flats in a building',
    text: `8 persons named A, I, O, U, E, L, R & Z live on a four
storeyed building, such that the ground floor is
numbered as 1, immediate above that is numbered
as 2 and the top floor is numbered as 4. Each floor
has 2 flats, which is Flat A and Flat B. Flat A of
floor 2 is immediately above Flat A of floor 1 and
immediately below Flat A of floor 3 and similarly
in case of Flat B also. Flat A is to the west of Flat B.
All the flats are of same size.
R and Z are having flats on the same floor. U’s flat
is to the south-east of E’s flat. O and A live on
different lettered flats. L lives above R in the same
type of flat. L and R live on even numbered floors.
The floor number of O’s flat is more than the floor
number of A’s flat. E lives in flat A but not on floor
number 1. A’s flat is to the north-east of I’s flat.`,
  },
  {
    id: 'stack-boxes',
    title: 'Stack of boxes',
    text: `Seven boxes H, I, J, K, L, M & O are kept one above
the other. Each of the boxes contains seven
different fruits i.e., Bananas, Cherry, Avocado,
Papaya, Kiwi, Pear and Mango but not in the same
order. The bottommost box is numbered 1 and the
topmost box is numbered 7.
The box, which contains Mango, is placed three
boxes below the box L. Box H is a prime numbered
box and placed immediately above the box, which
contains Avocado. Box J is placed immediately
above the box, which contains Pear. The box, which
contains Avocado, is placed two boxes above the
box M. Box K is placed immediately below the box,
which contains Cherry. Box M is two boxes above
the box, which contains Papaya. Box O is placed
below box I. Box, which contains Banana, is placed
two places above the box, which contains Kiwi.`,
  },
  {
    id: 'row-colours',
    title: 'A row & colours',
    text: `Six friends - A, B, C, D, E and F - sit in a row. Each of them likes a different colour - Red, Blue, Green, Yellow, Pink, Black.

A sits at the extreme left end.
B sits immediately to the right of A.
D sits immediately to the right of B.
D likes Green.
The one who likes Blue sits immediately to the left of the one who likes Pink.
The one who likes Pink sits two places to the right of D.
E sits to the right of C.
C does not sit at either end.
F likes Black.
B likes Yellow.`,
  },
  {
    id: 'two-rows',
    title: 'Two facing rows',
    text: `Twelve persons are standing in two parallel rows and facing each other. In Row1- A, B, C, D, E & F are standing and facing south. In row2- L, M, N, O, P & Q are standing and facing north.

C stands immediate left of the one who stands third to the right of A.
The number of persons standing to the left of D is the same as the number of persons standing to the right of A.
The one who stands opposite to C stands third to the left of M.
L stands second to the left of M.
O neither stands opposite to C nor F.
Only one person stands between E and D.
Q stands fourth to the left of the one who stands the immediate right of P.
E does not stand at the end of the row.
N stands third to the left of the one who faces E.`,
  },
  {
    id: 'birthdays',
    title: 'Birthdays: months & dates',
    text: `8 persons named A, B, C, D, E, F, G & H have birthdays in the month of January, April, May and September on two different dates i.e. 11th and 16th of the same year, not necessarily in the same order. No two persons have birthdays on the same day.

D was not born immediately before B, who was born in the month of April.
H was not born in the month of January.
C and H were born in the same month.
F was born in the month having 31 days.
A and G were born in different months.
G and F were born on the same date but in different months.
Three persons were born between E and H.
D was born before B on the 16th of a month.
Not more than four persons were born before E.`,
  },
  {
    id: 'professions',
    title: 'Professions in a building',
    text: `Seven persons viz. A, B, C, D, E, F & G are staying in a seven-storey building, but not necessarily in the same order. Each of them is of different profession viz. Dentist, Farmer, Chef, Fireman, Nurse, Baker, and Author. Not more than one person from the same profession stays on the same floor. The lowermost floor is numbered as 1 and the floor immediately above is numbered as 2 and so on.

Two floors are between E and the one who is the Fireman.
As many floors between B and D is same as between E and A.
The number of floors above G is the same as the number of floors below the one who is the Fireman.
B stays on an even-numbered floor and immediately below the one who is a Author.
The one who is a Chef stays above F.
The one who is a Dentist stays on the topmost floor.
Only two floors are there between the one who is a Author and G, who is a Nurse.
C is not a Author whereas E is not an Farmer.
D is a Baker but doesn't stay above B.`,
  },
  {
    id: 'facing-line',
    title: 'A line facing north / south',
    text: `Eight friends are sitting in a straight line equidistant from each other but not necessarily in the same order. Each of them like one fruit. Some of them are facing south while some are facing north.

I sits to the left of L, who is not at any end.
B and I faces same direction.
One who likes Kiwi sits at one end immediate left of M, who likes Guava.
D who likes Fig sits immediate right of P, who does not like Apple.
F is to the right of D.
One who likes Apple sits to the left of the person who likes Grapes.
P do not sit at any end.
F sits fourth to the left of Q, who sits at one end.
One who likes Papaya sits immediate right of one who likes Lemon.
One who likes Mango sits immediate to the person who likes Guava.
Two persons sits between P and F.
Persons who likes Apple and Papaya faces towards same direction.
L faces towards south direction.
One who likes Papaya do not sit immediate to one who likes Fig.
B neither likes Mango nor likes Kiwi.`,
  },
  {
    id: 'square-table',
    title: 'A square table',
    text: `Eight friends S, T, U, V, W, X, Y & Z are sitting around a square table, but not necessarily in the same order. Each corner and each side of the table have only one seat. No seat is left vacant. People sitting at the corners are facing outside the table and the remaining all are facing inside the table.

T sits adjacent to Y.
V sits immediate left of T.
U sits second to the left of X.
Y is third to the left of U.
S sits adjacent to U.
There are two persons sits between S and W, when counted from the right of W.
Z sits at one of the corners of the table but not adjacent to X.
W sits adjacent to Z.`,
  },
  {
    id: 'pentagon-table',
    title: 'A pentagon table',
    text: `Ten people A, B, C, D, E, F, H, I, J & K are sitting around a pentagon shaped table, but not necessarily in the same order. Five people are sitting at the corners of the table and five people are sitting on each side of the table. Persons sitting at the corners are facing inside and the persons sitting at the side are facing outside.

D sits third to the right of K.
Two persons sit between D and E, who does not sit adjacent to K.
Three persons sit between E and B.
J sits second to the right of B.
I sits immediate right and immediate left of A and C respectively.
C sits second to the left of H.
I does not sit on the side of the table.`,
  },
  {
    id: 'ranks-line',
    title: 'A line & ranks',
    text: `Six students viz. T, U, W, X, Y & Z are standing in a straight line such that all of them are facing towards north, but not necessarily in the same order. Each person holds different ranks from I to VI but not necessarily in the same order.

Y stands at the right most end and immediate right of the one who holds the top rank.
Z doesn’t hold IInd rank whereas U doesn’t hold Vth rank.
Only two persons stand between the one who holds IIIrd rank and Z, who stands second to the left of the one who holds VIth rank.
X stands second from one of the ends and immediate right of the one who holds IIIrd rank.
The one who holds Vth rank stands third to the left of the one who holds the top rank and immediate left of W.
As many persons to the left of the one who holds VIth rank is same as to the right of T.`,
  },
  {
    id: 'square-fruits',
    title: 'Square table & fruits',
    text: `Eight persons M, N, O, P, Q, R, S & T sit around a square shaped table such that one person sits at each side of the table and one person sits at each corner of the table. The distance between two adjacent persons is same. Each of them likes different fruits among Grapes, Mango, Cherry, Kiwi, Orange, Guava, Fig and Lemon but not necessarily in the same order. The persons, who sit at the side of the table, face towards the centre and the persons, who sit at the corner of the table face away from the centre.

The one, who likes Lemon and the one, who likes Fig sit opposite to each other.
R, who likes Mango, sits adjacent to P.
T doesn't like Cherry.
The one, who likes Guava, sits immediate left of the one, who likes Lemon.
P faces towards the centre of the table.
N, who likes Kiwi, doesn't sit immediate right of M and S.
Only two persons sit between R and T, who sits second to the left of M.
O, who likes Grapes, sits immediate left of the one, who likes Cherry.
S, who likes Orange, sits second to the right of P.`,
  },
  {
    id: 'cities-bikes',
    multi: true,
    title: 'Cities & bikes (no seating)',
    text: `Seven persons A, E, B, F, C, G & D live in different cities among Agra, Bhopal, Jaipur, Pune, Mumbai, Ranchi and Raipur. Also, each person like different bikes among Honda, Yamaha, Hero, Bajaj, Ducati, Apache and Pulsar but not necessarily in the same order.

G lives neither in Raipur nor in Ranchi.
Neither F nor B likes Bajaj and Hero.
The one, who lives in Jaipur, doesn't like Honda.
A likes Apache and E likes Honda.
The one, who lives in Agra, likes neither Hero nor Bajaj.
The one, who lives in Pune, doesn't like Apache.
D likes neither Pulsar nor Bajaj.
The one, who likes Pulsar, lives in Raipur.
The one, who likes Hero, lives in neither Pune nor Jaipur.
F lives in Mumbai and B lives in Bhopal.`,
  },
  {
    id: 'divorce-dates',
    title: 'Dates in months (3 months × 2 dates)',
    text: `Six people, namely H, I, J, K, L & M are getting divorced on different dates the 16th and 25th of three different months i.e. March, June, and October within the same year. Each day has only one separating scheduled.

K is getting divorced on an even-numbered date.
J is not getting divorced on an odd-numbered date.
M is getting divorced after K, but neither in October nor on the 16th of any month.
There are two people getting divorced between M and H.
I is getting divorced after L and more than one people are getting divorced between L and I.`,
  },
  {
    id: 'vacant-dates',
    title: 'Dates with one vacant',
    text: `Seven people P, Q, R, S, T, U & V are getting interviewed on different dates, the 5th, 12th, 19th and 26th of two different months i.e. March and August of the same year. Each day has only one interview scheduled. One date is vacant.

P is interviewed on an odd-numbered date.
Q is interviewed after P, but not in August.
Q is interviewed on the 12th of a month.
R is interviewed on the 26th of a month.
There are two people interviewed between R and U.
T is interviewed in the same month as S.
V is interviewed on the same date as R but in a different month.
Only one person is interviewed between Q and S.`,
  },
  {
    id: 'south-row',
    title: 'A row facing south',
    text: `Eight persons B, E, A, F, C, G, D & H sit in a linear row however not necessarily in the same order. All of them face towards the south. Each of them likes different colors among Purple, Black, Pink, Azure, Blue, Yellow, White and Coral.

A sits third to the left of C.
H sits adjacent to the one, who likes Coral.
Neither G nor the one, who likes Black sits at the extreme end.
The one, who likes Yellow sits fourth to the right of the one, who likes Blue.
Only three persons sits between H and E, who likes Azure.
Only four persons sit between G and the one, who likes Black.
B likes White and sits immediate right of G.
D sits immediate right of the one, who likes Pink.
F doesn't like Blue.
The number of persons sit to the right of B is equal to the number of persons sit to the left of the one, who likes Coral.`,
  },
  {
    id: 'week-bikes',
    title: 'Bikes bought in a week',
    text: `Seven friends namely Virat, Mayank, Rohit, Hardik, Yuvraj, Gautam and Shivam buy seven different bikes namely Honda, KTM, Ronin, Ducati, Yamaha, Bajaj and Benelli in a week but not necessarily in the same order. The week is starting from Monday.

Mayank buys either KTM or Yamaha.
Hardik buys Benelli on penultimate day of the week.
Yuvraj buys Ronin.
Virat buys Honda on Friday.
Bajaj is purchased by one of the person in middle of the week.
No one buys after Rohit's purchasing.
Mayank purchased after two days of the one who purchased Ducati.
Number of days between Yuvraj and Mayank is not same as between Shivam and Virat.
There are three days between Rohit and the one who purchased KTM.
Mayank purchase one of the things before Virat.`,
  },
  {
    id: 'candidates-months',
    title: 'Candidates born in months (two-letter names)',
    text: `Eight candidates were born in four different months viz. May, June, July, and August but not necessarily in the same order. They were born on the 17th and 28th date of each month and each candidate was born on different dates.

Cd was born in the month having 30 days.
Ec was born immediate before Ce.
Ce and Ec were born in different months.
Ce and Ab were not born in the same month.
Eb was born immediately after Ea.
Cc was born on 17th of a month.
Aa was born before Ab.
Two persons were born between Ea and Cd.
Ab and Cd were not born in the same month.
Cc was not born in the month of May.`,
  },
  {
    id: 'week-vacant',
    title: 'Bikes in a week (one day vacant)',
    text: `Six friends—namely Virat, Mayank, Rohit, Hardik, Yuvraj, and Shivam—buy six different bikes—namely Honda, KTM, Ronin, Ducati, Yamaha, and Benelli—in a week starting from Monday, though not necessarily in the same order. Only one person buys a bike on a given day, and there is one day in the week on which no one purchases any bike.

Mayank buys either KTM or Yamaha.
Hardik buys Benelli on the penultimate day of the week.
Yuvraj buys Ronin.
Virat buys Honda on Friday.
No bike is purchased on the day that falls right in the middle of the week.
No one buys after Rohit's purchase.
Mayank purchased his bike two days after the one who purchased Ducati.
The number of days between Yuvraj and Mayank is not the same as the number of days between Shivam and Virat.
There are three days between Rohit and the one who purchased KTM.
Mayank purchases his bike before Virat.`,
  },
  {
    id: 'classes-colors',
    title: 'Classes & colours (senior / junior)',
    text: `Eight people i.e. A, B, C, D, E, F, G & H like different colors i.e. Crimson, Black, Red, Yellow, Pink, Hex, Blue and Orange but not necessarily in the same order. They all are from eight different classes i.e. class 1, class 2, class 3, class 4, class 5, class 6, class 7 and class 8 but not necessarily in the same order.

A neither likes Orange nor likes Yellow.
One who likes Hex is in even numbered class.
One who likes Orange is immediate junior to H.
G neither likes Yellow nor likes Orange.
One who likes Yellow is immediate senior to H.
F is immediate senior to the person who likes Hex.
C is immediate junior to D.
One who likes Crimson is junior to one who likes Red.
E who likes Pink is neither in class 1 nor in class 8.
A is senior to F.
One who likes Red is junior to one who likes Blue.
One who likes Black is in even numbered class.
Three persons are between the classes in which F and H studies.`,
  },
  {
    id: 'years-ages',
    title: 'Birth years & ages',
    text: `Eight people A, B, C, D, E, F, G & H are born in 8 different years i.e., 1998, 2005, 1993, 1959, 1986, 1976, 1990 and 1979 but not necessarily in the same order. The base year for the calculation of their ages is 2023.

The number of persons born after F is the same as the number of persons born before B.
The age of F is a perfect square number.
D born before C.
The number of persons born before G is the same as the number of persons born after H.
The difference between the ages of G and A is the same as the difference between the ages of F and C.
The difference between the ages of E and B is the same as the difference between the ages of B and H.
The age of G is a multiple of 11.
There are three persons born between G and F.`,
  },
  {
    id: 'storeys-vacant',
    title: 'Nine floors, eight people',
    text: `Eight people M, N, O, P, Q, R, S & T live in a nine-storied building, not necessarily in the same order. The ground floor is numbered one while the top floor in numbered nine.

The number of floors above M is same as the number of floors below P.
M lives on the perfect cube numbered floor.
T lives above S but not immediately above.
N lives on the perfect square numbered floor.
Only two persons live between Q and R.
The number of floors below N is same as the number of floors above S.
R lives immediate below P.
O lives on a prime numbered floor.`,
  },
  {
    id: 'open-row',
    title: 'A row of unknown length',
    text: `Certain number of persons are sitting in the straight row facing towards the north direction. The distance between the adjacent persons is equal, and not more than two known persons sit on the adjacent seats.

Five persons sit between P and U, who sits second from one of the ends of the row.
Six persons sit between R and J, who is an immediate neighbour of L.
N sits third to the right of R and second to the left of P.
Only three persons sit to the right of S.
Four persons sit between S and L.`,
  },
  {
    id: 'open-circle',
    title: 'A round table of unknown size',
    multi: true,
    text: `A certain number of persons are seating a circular table facing towards the centre.

Two persons are sitting between S and W. X and W are immediate neighbors. Y is neither neighbor of W nor X. Z is neighbor of neither X nor W. Not more than six persons sit between U and V when counted from the right of U. At least fifteen persons are sitting around a circular table. T sits third to the right of W. V is to the immediate left of S. U sits third to the right of X. Only five persons sit between Z and Y (either from right or left from Z).`,
  },
  {
    id: 'events-states',
    title: 'Events, dates & states (some without)',
    multi: true,
    text: `Nine events U, S, R, Q, O, E, M, N & P are held on 7th, 19th and 28th of different months (June, July and August) in the same year. Events, whose name starts with consonant, are held in different states among Mizoram, Lakshadweep, Ladakh, Chandigarh, Odisha and Manipur.

Three events are held between N and M, which is held in Ladakh. N is not held in Mizoram. O and E are held after R, which is not held on 7th June. Event in Manipur is held immediately after N, which is held in August. Q is held in Chandigarh. Event in Odisha is held immediately before U, but in different months. P is held after S.`,
  },
  {
    id: 'family-tree',
    title: 'Family tree (blood relations)',
    family: true,
    text: `There is a family of seven people spread across two generations. N is the brother-in-law of A, who has only one daughter. R, who does not have any siblings is the mother of P. A is the uncle of H, who is a male. T is the mother-in-law of G, who is married to H.`,
  },
  {
    id: 'square-mixed-facing',
    title: 'Square table, facing either way',
    text: `Eight persons are sitting around a square table such that, one person sits on each corner and one on each side. Some of them are facing towards the centre and some of them are facing away from the centre. Some clues regarding the arrangement are as follows.

Not more than four persons are facing inside the centre. One person is sitting between E and D.
E and G are facing same direction. B and D are sitting immediate next to each other facing same direction.
D is sitting second to the right of E. E is sitting second to the left of H. F is sitting second to the left of B. A who is sitting at corner is sitting fifth to the left of C. G is sitting second to the right of A and second to the right of F. Two persons are sitting between A and H.`,
  },
  {
    id: 'two-rows-north-south',
    title: 'Two rows, 6 face north / 6 south',
    text: `Twelve persons—N, O, P, Q, R, S, T, U, V, W, X and Y—are standing in two parallel rows, with six persons in each row.
Six persons are facing north, while the remaining six are facing south.
The persons in the two parallel rows face each other.
The distance between any two adjacent persons in the same row is equal.
N faces W, who stands second to the left of V.
V faces Y, who stands fourth to the left of Q.
Q faces north and does not stand at either end of the row.
O stands second to the right of T, who faces U.
U stands adjacent to W.
R stands third to the left of S, who faces X.`,
  },
  {
    id: 'fruits-activities',
    title: 'Fruits & activities (shared)',
    text: `Seven persons A, B, C, D, E, F and G like different fruits i.e. Apple, Banana, Grapes, Guava, Litchi, Mango and Orange but not necessarily in the same order. They also like three different activities i.e. Cooking, Dancing and Painting.
Only two people like painting. Cooking is liked by the maximum number of persons. E likes Apple.
Both C and E like same activities. The one who likes Mango like dancing. One who likes Orange and one who likes Litchi like the same activities but do not like cooking. E likes dancing. One who likes grapes likes cooking. F likes Litchi. One who likes Guava and one who likes Banana like the same activities. G likes banana and C like dancing. D likes grapes. One who likes grapes and B does not like the same activities.`,
  },
  {
    id: 'row-mixed-directions',
    title: 'A row, some face north / some south',
    multi: true,
    text: `Eight persons are sitting in a linear row. Some are facing north while some are facing south. R is a neighbour of Q. U is sitting to the immediate right of T. S is sitting second to the right of U. R and W are facing opposite directions. T is a neighbour of S. P is sitting second to the left of V. Two persons facing opposite directions are sitting between T and Q. Neither R nor W is sitting at the corner. U is facing south. The persons sitting at the corners are facing opposite directions. R is sitting third to the left of W.`,
  },
  {
    id: 'two-rows-cities-companies',
    title: 'Two rows, cities & companies',
    text: `Eight friends, namely P, Q, R, S, T, U, V, and W, have decided to have lunch together at a hotel. They are seated in two parallel rows, with four persons in each row. P, U, V, and W are facing south and are seated in Row 1, while Q, R, S, and T are facing north and are seated in Row 2. Row 1 is to the north of Row 2 such that the persons in both the rows face each other. They all work in four different cities, namely Chandigarh, Delhi, Mumbai, and Kanpur, with two friends working in each city.
No two persons working in the same city are seated in the same row. All eight friends work in different companies, namely Wipro, Infosys, Reliance, Jio, Tata, Birla, Orange, and Caps, though not necessarily in the same order.
The persons working in Tata and Reliance sit together. S does not work in Delhi. The person sitting at the extreme right end of Row 1 works in Jio. The persons working in Delhi in both rows sit at the extreme ends of their respective rows. P sits second to the right of U. The person facing the immediate neighbour of U works in Reliance. The person facing U works in Delhi. The person working in Wipro faces the person working in Infosys. P works in Wipro. The person working in Kanpur in Row 2 sits second to the left of the person working in Mumbai. T and R sit together, and R faces the person working in Kanpur. The person facing the immediate neighbour of S works in Chandigarh. T sits second to the left of S. The person working in Chandigarh sits immediately to the left of V. Two persons sit between the persons working in Jio and Orange. The person working in Kanpur in Row 2 works in Caps.`,
  },
  {
    id: 'table-designations',
    title: 'Round table, designations (clockwise count)',
    text: `Eight persons, P, Q, R, S, T, U, V, and W, are sitting around a circular table, all facing
the centre, but not necessarily in the same order. Each person holds a different
designation, viz. CEO, Manager, Director, COO, HR, Clerk, President, and VicePresident, though not necessarily in the same order.
The President sits third to the right of Q. Q is not the HR. R sits to the immediate
right of the Director. P is not the Director. U is not an immediate neighbour of P. V
is not an immediate neighbour of the CEO. P sits third to the right of the VicePresident. Only two persons sit between the Vice-President and W when counted
clockwise from the Vice-President. The HR and the Manager are immediate
neighbours of each other. Neither P nor W holds the designation of HR or
Manager. The HR is not an immediate neighbour of the Vice-President. The CEO
sits second to the left of T. T is not an immediate neighbour of W. The CEO is an
immediate neighbour of both the Clerk and the President.`,
  },
  {
    id: 'visits-months-dates',
    title: 'Visits on two dates in four months',
    text: `Eight persons, namely Ankush, Vaishali, Manav, Swati, Sujay, Anku, Ashish, and Ankur, visited Mumbai on two different dates, i.e., the 14th and 15th, in four different months, namely May, September, October, and November, of the same year, but not necessarily in the same order.
Vaishali visited Mumbai in a month having 31 days on an even-numbered date. Only two persons visited Mumbai between Vaishali and Swati. Ankur visited Mumbai immediately before Sujay, but both visited in two different months. Ashish visited Mumbai before Ankur and after Anku. Manav visited Mumbai immediately before Ashish. Anku was not the first person to visit Mumbai`,
  },
  {
    id: 'meetings-months-dates',
    title: 'Meetings on the 10th or 23rd of four months (no people list)',
    text: `Eight persons have meetings either on the 10th or 23rd of different months, namely January, March, April and May. P has a meeting on the 10th of a month having 31 days. Three persons have meetings between P and M, who does not have a meeting in May. N has a meeting before L and after J. Q has a meeting just before R, but both do not have meetings in the same month. S has a meeting before P and after N`,
  },
  {
    id: 'seminars-months',
    title: 'Seminars in six months (neither 31 nor 30 days)',
    text: `Six persons, namely P, Q, R, S, T and U, were attending seminars in different months, viz. January, February, May, September, November and December of the same year, but not necessarily in the same order.
P attends the seminar neither in a month having 31 days nor in a month having 30 days. Only two persons attend the seminar between P and Q. No one attends the seminar between Q and T. T attends the seminar in a month having 31 days. Two persons attend the seminar between S and R, who attends the seminar in a month having 30 days.`,
  },
  {
    id: 'vertical-row-glued',
    title: 'Vertical row, no space after a full stop',
    text: `Seven persons, namely A, B, C, D, E, F and G, are sitting in a vertical row, all facing west, but not necessarily in the same order.Two persons sit between D and F. Either D or F sits at the extreme right end. Three persons sit between A and C. Only two persons sit between F and C. E sits third to the right of B. Only one person sits between B and C.`,
  },
  {
    id: 'exam-days-colours',
    title: 'Exam on seven days, colours (number after / before; neither of them)',
    text: `Seven persons, namely Anjali, Amit, Manu, Sachin, Ashish, Vaishali and Rina, attend an exam on seven different days of the week, starting from Monday and ending on Sunday. Each person likes a different colour, viz. Red, Blue, Green, Pink, Orange, White and Black, but not necessarily in the same order.
Anjali attends the exam before Wednesday. Ashish attends the exam after the person who likes Pink. Only one person attends the exam between Ashish and the person who likes Green. The number of persons attending the exam after Manu is the same as the number of persons attending the exam before Vaishali. Neither Manu nor Vaishali attends the exam on Monday or Sunday. Two persons attend the exam between Anjali and the person who likes Pink. Only one person attends the exam between Vaishali and the person who likes Red. Three persons attend the exam between Sachin and the person who likes Black. Rina attends the exam after the person who likes Black. The person who likes White attends the exam immediately after the person who likes Orange, but neither of them attends the exam on Tuesday. Neither Manu nor Anjali likes Red.`,
  },
  {
    id: 'round-mixed-facing',
    title: 'Round table, some face the centre and some away (people not listed)',
    multi: true,
    text: `Nine persons are sitting around a circular table. Some of them are facing towards the centre, while the remaining persons are facing away from the centre.
Two persons sit between C and S. C and S face opposite directions. Y sits second to the right of S, who faces away from the centre. Only one person sits between Y and W. U sits third to the left of X. B sits immediately to the right of U. U and S face the same direction. X and U face the same direction. U and W are not immediate neighbours. The person immediately left of X and C face opposite directions to each other. J sits second to the right of A. C and A are not immediate neighbours. B and A face opposite directions. The immediate neighbours of A face the same direction.`,
  },
  {
    id: 'states-colours-shared',
    title: 'States and shared colours (likes the same colour only as)',
    text: `Seven persons, namely A, B, C, D, E, F and G, are from seven different states of India, namely Punjab, Haryana, Bihar, Goa, Kerala, Karnataka and Odisha. Each person likes one of the three different colours: Red, Green and Yellow. At least two persons like the same colour.
The person from Karnataka likes neither Green nor Yellow. F neither likes Green nor belongs to Haryana. The person from Odisha likes Yellow. D and F like the same colour. C likes Yellow. G belongs to neither Haryana nor Karnataka. The persons from Punjab and Karnataka do not like the same colour. D belongs to Goa and does not like Yellow. The person from Punjab does not like Yellow. A likes the same colour only as E. The person from Haryana likes Red. C belongs to neither Punjab nor Kerala. A does not belong to Kerala. C does not belong to Odisha.`,
  },
  {
    id: 'triangle-facing',
    title: 'Triangular table (corners and sides, facing either way)',
    text: `There are six persons, i.e. A, B, C, D, E and F, sitting around a triangular table. Three persons are sitting at the corners of the table, while the other three are sitting at the middle of its sides. Some of them are facing towards the centre of the table, while the rest are facing outside. All the information is not necessarily in the same order.
E sits third to the right of A. E does not sit at the middle of a side of the table. A sits second to the left of D, who faces the opposite direction to A. C is an immediate neighbour of A but not an immediate neighbour of D. B sits immediately to the right of C but not immediately to the right of E. F faces the opposite direction to B. B and D face the same direction. Not more than three persons face towards the centre of the table.`,
  },
  {
    id: 'sports-shared',
    title: 'Sports shared by ten persons (no seating)',
    text: `Ten persons L, M, N, O, P, Q, R, S, T and U play three different sports among Badminton, Hockey and Cricket.
At least two and at most five persons play the same sports.
T doesn't play same sport as O.
P plays the same sport as U.
P doesn't play the same sport as R.
N plays neither the same sport as U nor Cricket.
R plays Hockey with two other persons.
Only two persons play Badminton.
Q and O play different sports but not Badminton.
O doesn't play same sport as S and M.
M and S play the same sport but not Badminton.
L and T play different sports.`,
  },
  {
    id: 'flats-no-list',
    title: 'Two flats per floor, people not listed',
    text: `Ten persons live in five storied building, which has two flats (Flat X and Flat Y) on each floor. The bottommost floor is numbered as 1 and the floor immediately above it is numbered as 2 and so on. Flat X is towards the west of Flat Y such that the 1st floor of flat X is towards the west of 1st floor of Flat Y and so on. The dimension of each flat is same.
R lives two floors above T and both live in the same flat. U and R live on the same floor, and U lives to the east of R. M lives three floors above Q but not in same type of flat. Q lives one floor below S. V and N live on the same floor. P lives above O but in different type of flats. P and N live in same type of flat. O live three floors below V and both live in the flat X.`,
  },
]
