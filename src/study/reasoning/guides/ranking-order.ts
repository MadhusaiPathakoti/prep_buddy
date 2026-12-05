import type { StudyDoc } from '../../types'

const doc: StudyDoc = {
  id: 'ranking-order',
  title: 'Ranking & Order',
  summary:
    'Positions in a row or a class (find the total, the gap or a position, even after people swap, join or leave) and ordering a set of people from comparison clues. Learn the formulas and the clue-by-clue method.',
  practice: [{ label: 'Play Ranking & Order', to: '/reasoning/ranking-order' }],
  blocks: [
    { t: 'heading', text: 'How the game works' },
    {
      t: 'bullets',
      title: 'What you are shown',
      items: [
        'A short puzzle and a 5-option question. Every puzzle has **exactly one answer**, and **every clue is needed**: the game checks every possible arrangement and throws away any clue that is not needed.',
        'You can tap **Show a hint**, **Skip**, and retry: a wrong option is crossed out and you may pick again. In the final review each question has a picture: for a position puzzle a **ruler** showing how many people are before, between and after the named people (with braces for the counts), and for an ordering puzzle an animated **person × place grid** that shows the clues closing in on the one possible order.',
      ],
    },
    {
      t: 'bullets',
      title: 'Question type 1: Positions in a row or a class',
      items: [
        'Either "Some people are standing in a row" (counts from the left or the right) or "Some students are ranked in a class by their marks" (rank 1 is the highest; counts from the top or the bottom).',
        'You are asked **How many people are there in the row / class?** or **How many people stand between A and B?**',
        'The clues come in these forms: "A is 14th from the left", "B is 19th from the right", "There are 40 people in the row", "Exactly 6 people stand between A and B", "B is 5 places to the right of A" (or "5 ranks below"), **swaps** ("After A and B interchange their positions, A becomes 20th from the left"), **people leaving** ("If the first and last person leave, A becomes 12th from the right", or "the first 5 and the last 6 leave"), **people joining** ("After 4 more people join at the right end…", "After 5 join at the left end and 3 at the right end…"), and chains of gaps through a third person.',
      ],
    },
    {
      t: 'bullets',
      title: 'Question type 2: Ordering sets',
      items: [
        'Five to eight people are compared on **height, age, weight, marks or salary**, by a handful of mixed clues, and then you answer **up to three questions on the same set**.',
        'The clue forms: "A is taller than B", "A is taller than B but shorter than C", "A is not the tallest", "A is not the shortest", "A is the tallest", "Exactly two people are between A and B", "A is taller than B and nobody is between them", "Exactly three people are taller than A", "A is taller than B with exactly two people between them", "A and B are not next to each other", "Either A or B is the tallest", "C is exactly midway between A and B".',
        'The questions: **Who is the third tallest** (or "second shortest" and so on)? **How many people are taller than X?** **Who is exactly between A and B?** **Who is shorter than X with nobody in between?** **Which of the following is true?** (one true statement among five).',
      ],
    },
    {
      t: 'bullets',
      title: 'Settings',
      items: [
        '**Easy:** total and gap formulas; 5 people to order with plain comparisons and "not the tallest" type clues.',
        '**Medium:** swaps, rank gaps, "the first and last leave"; 6 people with "exactly k between", "nobody between", "exactly k taller" clues.',
        '**Hard:** people join or leave at both ends, double swaps, chains of gaps; 8 people with "midway", "not next to", "either … or" and "taller with exactly k between" clues (at least four of the harder clues per set).',
        '**Mixed** rotates the three levels. **Question type:** Both, Positions in a row / class, or Ordering sets.',
        '**Number of questions:** 3, 5, 8, 12, 16, 20 or 24 (default 12). An ordering set gives up to three questions at a time.',
      ],
    },

    { t: 'heading', text: 'Shortcuts & tips' },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Draw the line',
      text: 'For a position puzzle, draw the line of people and mark the given positions on it. A person who is counted from **both** ends is counted twice, so subtract 1 for the total. For an ordering puzzle, combine the clues into **one line from the top to the bottom** and answer from that line.',
    },
    {
      t: 'formulas',
      title: 'Positions: the formulas',
      rows: [
        { name: 'Total people', formula: 'from left + from right − 1', note: 'The person is counted in both numbers.' },
        { name: 'Position from the other end', formula: 'total + 1 − position' },
        { name: 'People between A and B', formula: '|position of A − position of B| − 1', note: 'Positions counted from the same end.' },
        { name: 'People between, when A is a-th from the left and B is b-th from the right', formula: 'total − a − b', note: 'Only when A is to the left of B.' },
        { name: 'People to the left / right of A', formula: 'from left − 1 / from right − 1' },
        { name: 'B is d places right of A', formula: 'position of B = position of A + d' },
        { name: 'Rank from the bottom', formula: 'total + 1 − rank from the top' },
        { name: 'Exactly in the middle (odd total N)', formula: 'position (N + 1) ÷ 2' },
      ],
    },
    {
      t: 'bullets',
      title: 'Swaps, leaving and joining',
      items: [
        '**Swap (interchange):** after A and B swap, A stands where B used to stand. So "A becomes 20th from the left" means **B was 20th from the left**. Use the other facts to find A\'s old place, then the gap is the difference − 1.',
        '**Swap with two facts:** sometimes the clue says "after the swap A is 20th from the left and B is 9th from the right". B took A\'s old place, so A\'s old place is 9th from the right, and A\'s old place from the left is the number the question gave earlier. Add those two and subtract 1 for the total.',
        '**Who changes what:** people leaving or joining at the **left** end change positions counted from the left (and the total), but not positions counted from the right. The right end works the same way for positions counted from the right.',
        '**First and last leave:** a person\'s position from the right was **1 more** before the last person left. Add that 1 back before you use the total formula.',
        '**First x and last y leave:** the y people who left from the right end were behind A, so from-right position before = from-right position after + y.',
        '**People join at the right end:** positions from the right grow by the number who joined. So originally: new from-right position − joiners.',
        '**People join at both ends:** compute the **new** total with the formula, then subtract all the newcomers to get the original total.',
      ],
    },
    {
      t: 'bullets',
      title: 'Rank problems in a class',
      items: [
        'Rank 1 is the topper. "A ranks d below B" means rank of A = rank of B + d. A **higher rank** means a **smaller number**.',
        'The formulas are the same as for a row: total = rank from top + rank from bottom − 1, students between = difference of ranks − 1.',
        '**Ranks change:** a student who moves from rank 20 up to rank 14 has overtaken **6** students (20 − 14). If k students are ranked above him after the change, his rank is k + 1.',
        'If two students exchange ranks, each takes the other\'s old rank. If the topper and the last-ranked student are removed, every remaining student loses 1 from the rank from the top and 1 from the rank from the bottom.',
      ],
    },
    {
      t: 'bullets',
      title: 'Ordering: how to turn clues into a line',
      items: [
        'Use **initials**. Write every clue as a chain with the **tallest (oldest, heaviest, …) on the left**: "A is taller than B" is A > B, "A is shorter than B" is B > A.',
        '**Link chains** at people who appear in two clues: C > A > B and F > C join into F > C > A > B.',
        '"**Exactly k people are taller than A**" puts A in position k + 1 from the top straight away. "Exactly k people are shorter" puts A in position k + 1 from the bottom. These are the quickest placements.',
        '"**Exactly k between A and B**" means their places differ by k + 1. Draw k blanks between them and keep both orders (A first or B first) open until another clue decides.',
        '"**A is taller than B and nobody is between them**": glue them into one block "AB".',
        '"**C is exactly midway between A and B**": C is in the middle place of the three, so the gap from A to C equals the gap from C to B.',
        '"**Either A or B is the tallest**": test both cases; the clue is about exactly one of them.',
        '"**A and B are not next to each other**" and "**not the tallest**" only remove options. Keep them for the end, as a check or to break the last tie.',
        'The review grid shows a person × place table with a dot for each place a person can still take. **Make the same table**: after each clue cross out the places that clue forbids, and as soon as a person has one place left, lock them in.',
        'Check the final line against **every** clue before answering. The game guarantees exactly one order fits.',
      ],
    },
    {
      t: 'callout',
      kind: 'trap',
      title: 'Common slips',
      text: 'Forgetting the "− 1" in the total (add the two positions and you count one person twice). Using the old position after a swap instead of the new one. Reading "second shortest" as second from the top. Confusing "exactly 3 people between" (places differ by **4**) with "3 places apart". Subtracting joiners from the wrong end.',
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Quick check on your answer',
      text: 'After you have a total, put the two given positions back into the formula in reverse: from left + from right − 1 should give the same total. And for any gap, picture the actual people: if A is 11th and B is 32nd from the left, the people between them are 12th to 31st, which is 20 people, equal to 32 − 11 − 1.',
    },

    { t: 'heading', text: 'Worked examples' },
    {
      t: 'examples',
      items: [
        {
          q: 'Total (easy). Rohan is 14th from the left end of a row and 19th from the right end. How many people are in the row?',
          steps: 'Rohan is counted in both numbers: total = 14 + 19 − 1.',
          a: '32',
        },
        {
          q: 'People between. In a row of 40 people, Amit is 11th from the left and Deepa is 9th from the right. How many people stand between them?',
          steps: 'Deepa from the left = 40 + 1 − 9 = 32nd. People between = 32 − 11 − 1 = 20. (Shortcut: total − a − b = 40 − 11 − 9.)',
          a: '20',
        },
        {
          q: 'Gap, then total (medium). Amit is 12th from the left. Exactly 6 people stand between Amit and Bhavna, who is to Amit\'s right. Bhavna is 8th from the right. How many people are in the row?',
          steps: 'Bhavna is 12 + 6 + 1 = 19th from the left. Total = 19 + 8 − 1.',
          a: '26',
        },
        {
          q: 'Swap (medium). Kunal is 12th from the left and Lata is 9th from the right. After Kunal and Lata interchange their positions, Kunal becomes 20th from the left. How many people are in the row, and how many stand between Kunal and Lata?',
          steps: 'Kunal takes Lata\'s old place, so Lata was 20th from the left. Total = 20 + 9 − 1 = 28. People between = 20 − 12 − 1 = 7.',
          a: 'Total 28; 7 people between them',
        },
        {
          q: 'Class rank gap (medium). In a class, Neha ranks 8th from the top. Geeta ranks 5 ranks below Neha and is 14th from the bottom. How many students are in the class?',
          steps: 'Geeta is 8 + 5 = 13th from the top. Total = 13 + 14 − 1.',
          a: '26',
        },
        {
          q: 'The first and last leave (medium). Chirag is 9th from the left of a row. If the first and last person leave, Chirag becomes 12th from the right. How many people are in the row?',
          steps: 'Before the last person left, Chirag was 12 + 1 = 13th from the right. Total = 9 + 13 − 1.',
          a: '21',
        },
        {
          q: 'People join at the right end (hard). Isha is 10th from the left. After 4 more people join at the right end, Isha is 17th from the right. How many people were in the row at first?',
          steps: 'The 4 newcomers stand behind Isha, so before they joined she was 17 − 4 = 13th from the right. Total at first = 10 + 13 − 1.',
          a: '22',
        },
        {
          q: 'People join at both ends (hard). After 5 people join at the left end and 3 at the right end, Harsh is 18th from the left and 21st from the right. How many people were in the row originally?',
          steps: 'New total = 18 + 21 − 1 = 38. The newcomers number 5 + 3 = 8, so the original total = 38 − 8.',
          a: '30',
        },
        {
          q: 'People leave from both ends (hard). Vidya is 20th from the left. If the first 5 and the last 6 people leave, Vidya becomes 8th from the right. How many people are in the row?',
          steps: 'The 6 who left from the right end were behind Vidya, so originally she was 8 + 6 = 14th from the right. Total = 20 + 14 − 1. (The 5 who left from the left do not change her position from the right.)',
          a: '33',
        },
        {
          q: 'Ordering, 5 people (easy). Five people are compared on height. Amit is taller than Bhavna but shorter than Chirag. Exactly one person is shorter than Bhavna. Farhan is taller than Chirag. (Deepa is the fifth person.) Who is the tallest? Who is shorter than Bhavna with nobody in between?',
          steps: 'Clue 1: Chirag > Amit > Bhavna. Clue 3: Farhan > Chirag, giving Farhan > Chirag > Amit > Bhavna. Clue 2: exactly one person is below Bhavna. The only person not yet placed is Deepa, so she must be that one: Farhan > Chirag > Amit > Bhavna > Deepa.',
          a: 'The tallest is Farhan; Deepa is shorter than Bhavna with nobody in between',
        },
        {
          q: 'Ordering, 6 people (medium). Six people are compared on age. (1) Exactly two people are older than Deepa. (2) Amit is older than Geeta and nobody is between them. (3) Exactly one person is between Chirag and Deepa in age. (4) Bhavna is the youngest. (5) Chirag is older than Amit. Who is the second oldest? How many people are younger than Amit?',
          steps: 'Clue 1: Deepa is 3rd from the top. Clue 3: Chirag is 2 places from Deepa, so 1st or 5th. Clue 4: Bhavna is 6th, so only places 1, 2, 4 and 5 are left for Amit, Geeta, Chirag, Farhan. Clue 2 needs Amit and Geeta in two touching places. If Chirag were 5th, the free places 1, 2 and 4 would force Amit 1st and Geeta 2nd, but then Chirag (5th) would not be older than Amit, against clue 5. So Chirag is 1st, and Amit and Geeta take 4th and 5th, leaving Farhan 2nd: Chirag > Farhan > Deepa > Amit > Geeta > Bhavna.',
          a: 'The second oldest is Farhan; 2 people (Geeta and Bhavna) are younger than Amit',
        },
      ],
    },
  ],
}

export default doc
