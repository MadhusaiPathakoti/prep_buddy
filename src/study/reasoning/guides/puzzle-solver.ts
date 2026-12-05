import type { StudyDoc } from '../../types'

const doc: StudyDoc = {
  id: 'puzzle-solver',
  title: 'Puzzle Solver',
  summary:
    'A tool, not a quiz: paste a floor, seating or schedule puzzle (or drop a screenshot) and watch it solved clue by clue, with the reason for every move. This guide shows how to enter a puzzle, how to read the walkthrough, and how to solve such puzzles by hand.',
  practice: [
    { label: 'Open Puzzle Solver', to: '/reasoning/puzzle-solver' },
    { label: 'Play Family Tree (opens the solver to draw the tree)', to: '/reasoning/family-tree' },
  ],
  blocks: [
    { t: 'heading', text: 'How the tool works' },
    {
      t: 'bullets',
      title: 'Entering a puzzle',
      items: [
        '**Paste the whole puzzle text** into the box, including the introduction lines (who the people are, how many, what they are arranged on, and the attributes such as cities or colours). The solver needs the introduction as much as the clues.',
        '**Or use a screenshot.** Drop a PNG, JPEG or WebP image on the dashed box, press Ctrl+V anywhere on the page, or choose a file. The text is read from the picture by an AI service (Google Gemini) through the app\'s server; only the picture is sent and nothing is saved. **Check the text it produced before solving**: one lost "not" changes the answer. If it is worse than what you had, press **Undo**.',
        '**Try an example.** The "Try an example" chips load ready-made puzzles of every kind: floors and cities, months and cities, a round table with ages, flats in a building, a stack of boxes, a row with colours, two facing rows, birthdays, a line facing north or south, square and pentagon tables, dates with one vacant, a nine-floor building with eight people, a family tree, and more.',
        'What you type is **saved as a draft** in your browser, so a refresh or an accidental Back does not lose a long puzzle.',
        'When the page opens from the Family Tree game, the question is already filled in and a **Back to the question** button takes you back to the same question.',
      ],
    },
    {
      t: 'bullets',
      title: 'What I understood (check this before you press Solve)',
      items: [
        'The page lists what it understood: the number of people, the layout (for example "floors 1–8", "a row of 6 seats", "a round table of 8 (everyone facing the centre)", "two rows of 4, facing each other", "a square table with corners and sides", "3 months × dates with some vacant"), each attribute with its number of values, and **how many clues were understood**.',
        'Tick **Check how each clue was read** to see every clue translated into a plain statement, for example "A is immediately above X". If a translation looks wrong, reword the sentence.',
        'Sentences it could not read are listed under **"I couldn\'t read these sentences"** and are never guessed at. Reword them more simply ("A lives immediately above B"), or solve without them; the answer may then not be unique.',
        'If the people or the values were not listed in the text, the solver takes them from the clues when their number matches, and tells you it did.',
        'The button then says **Solve it, step by step**, or **Solve with the N clues I understood** if some sentences were skipped.',
      ],
    },
    {
      t: 'bullets',
      title: 'Puzzles it understands',
      items: [
        'People on **floors** (numbered from the bottom or from the top), in **flats** (several flats on each floor), in a **stack**, or in **classes** with senior / junior wording.',
        'People in **a row** (facing north, facing south, or some each way), in **two rows facing each other**, and around **round, square or pentagon tables** (facing the centre, outside, or a mix of corners and sides).',
        'People matched to **months, dates, weekdays or birth years** (with some dates vacant), and matching puzzles with **no seating at all** (people, cities and bikes).',
        '**Family-tree (blood relation) puzzles.** When the text is a family puzzle ("N is the brother-in-law of A, who has only one daughter…") the page switches to a tree-drawing mode, see below.',
        'A puzzle counts as solved only when **exactly one** arrangement fits every clue. Otherwise the page shows what every arrangement agrees on and what stays open.',
      ],
    },
    {
      t: 'bullets',
      title: 'Reading the walkthrough',
      items: [
        '**Top bar:** Prev / Next, "Step 3 / 9", **animate** (the moves appear one after another) and **faster**. The left and right arrow keys also move between steps, and the row of dots jumps to any step (green = done, blue = current).',
        '**The board (left):** one row per person or value, with a chip for every option still possible. A grey chip is possible, a **green** chip is settled, a **struck-out rose** chip has just been ruled out, an **amber** chip is a "suppose". The "who is who" strip shows, for each person, the floors still possible (small pips) and what is known about their other attributes. **Click any name, city or pip** for a card that says why that pairing is impossible (and which clue rules it out, and in which step), or why it is part of the final answer, or that the clues do not decide it.',
        '**The step panel (right):** the step title, the clue (or clues) it uses, and a green summary line starting with ⇒ that says what was learned.',
        '**Why this clue now?** The headline says why that clue was picked, with a short reason and chips for what is "already known". Underneath, a bar chart shows how many possibilities **every unused clue** would remove at that moment; the chosen clue is tagged CHOSEN. The opening move is the clue that restricts a single person the most; plain facts such as "W is from Pune" are written down first because they turn later clues about "the person from Pune" into clues about a named person.',
        '**What happens, move by move:** each move has an icon. 📌 a stated fact, 🔎 a clue applied, ✅ something deduced, 🔗 two items linked (they are the same person), 🧪 a test of a possibility, 🤔 a supposition, 💥 a clash (the supposition breaks a clue). Moves with a long reasoning have a **Show the reasoning** drop-down. Use **Show next move** or **Show all** if you do not want to wait.',
        '**The tests:** when no clue settles anything by itself, the solver picks the person with the fewest possibilities left, assumes each in turn and follows the clues. Each failing assumption has a **Watch it fail** button.',
        '**Why not anywhere else?:** for each person that was placed or narrowed it lists the options crossed out and the clue that rules each one out. **Click a crossed-out option** to open a **WHAT-IF** replay: it puts the person there anyway and plays out the consequences until a clue is broken, so you see exactly why it is impossible. The panel ends with "that placement is impossible", or says "Not an error" when the replay is merely the same arrangement turned round (seat numbers on a round table are only labels).',
        '**The clues list:** a number badge for each clue that turns into a green tick once it has been used, with the clues in use highlighted. Tick **show how I read them** to see each clue\'s translation. Hover a "Clue 5" mention in the narration to light up the clue.',
      ],
    },
    {
      t: 'bullets',
      title: 'The three endings',
      items: [
        '**Solved, and every clue checks out.** A table with each person\'s position and attributes (and age, when ages are involved; vacant floors or dates are listed). Every clue is ticked; a clue marked "not needed to find the answer, but it holds" is a safe extra.',
        '**More than one arrangement fits.** The page shows **What the clues settle**: bold means the same in every arrangement, and options separated by "/" are not decided. Up to three possibilities are displayed. Either a clue is missing or one was read differently from how it was meant.',
        '**The clues contradict each other.** The page suggests **a likely culprit: a clue that lost its "not"**, with a button to solve with that clue read as its opposite, and it lists clues whose removal makes the puzzle solvable. Check these against the original; a clue lost or mistyped in copying (or by the screenshot reader) is the usual cause.',
      ],
    },
    {
      t: 'bullets',
      title: 'Family tree mode',
      items: [
        'When the text is a family puzzle, a **Family tree puzzle** badge appears and the button says **Draw the family tree**. Its list shows the people, the number of generations and the rules in force.',
        'The result is a drawn tree (with two views: **The tree**, and **▶ Clue by clue** which builds the tree one clue at a time), a plain-English list of the tree, and a **Clue by clue** list: each clue with the facts it gives, and how much it matters ("Without this clue the others still give exactly one tree" or "Without this clue 3 trees would fit").',
        'Legend: [+] a man, [–] a woman, ═ married, a bracket for brothers and sisters, a vertical line from parent to child. If several trees fit you get **Tree 1, Tree 2 …** tabs and a note on what differs (for example "a person could be a man or a woman").',
      ],
    },

    { t: 'heading', text: 'Shortcuts & tips' },
    {
      t: 'bullets',
      title: 'How the solver reads a puzzle (so you can spot a misread clue)',
      items: [
        '**Skipped months, years or days.** If the months are listed with gaps (Jan, March, May, August) and a clue says "A was promoted three months before B", the real calendar gap is used, not the gap between listed months. The same goes for years and weekdays. "Immediately before / after" still means the next one in the list.',
        '**"N persons before / after"** means N places apart. "L promoted three persons before M" has **two** people between L and M.',
        '**"Either … or" and "neither … nor":** read every word. "A, who is from Kolkata, lives on either the topmost or the lowest floor" means **exactly one** of those two floors. "Neither G nor the one who likes Black sits at the end" rules out both. "…, but not both" means exactly one of the two statements.',
        '**"n persons between" or "n floors between"?** Check whether a clue counts people or floors (or days). With more floors than people (eight people in a nine-storied building) or more days than people, some floor or day stays empty: "persons between" counts people, while "floors / days between", "N floors above" and "immediately above" count floors or days, the empty one too.',
        '**Left and right** are as seen by the person the clue is about. If everyone faces south, left and right are swapped compared with the picture. If some face north and some south, "X is to the left of Y" is as Y sees it. At a square or pentagon table, corners and sides have opposite "right".',
        '**Senior and junior:** in numbered classes a higher class is more senior, so "immediate junior to H" is the class just below H.',
        '**Ages:** with "the base year for the calculation of their ages is 2023", age = 2023 − birth year. A later birth year means a lower age.',
        '**People and values not listed:** the page tells you when it took them from the clues.',
        'Family trees: "who / whom / whose" refers to the person named just before it, and "and / but" refers to the first person of the sentence ("R, who has no siblings, is the mother of P" means R has no brothers or sisters). Only the people named exist, except the parents of the oldest generation; every generation stated is used and nobody in the top one has parents in the family. A gender is fixed only when the text says so or a relation forces it (mother, uncle, wife …), a name or a letter tells nothing. A brother-in-law is a spouse\'s brother or a sister\'s husband, an uncle is a parent\'s brother or the husband of a parent\'s sister: every reading is tried and the clues decide. Married couples are a man and a woman of one generation who are not blood relatives.',
      ],
    },
    {
      t: 'bullets',
      title: 'Solving floor and seating puzzles by hand',
      items: [
        '**Read the introduction first.** How many people, how are positions numbered (floor 1 is usually the lowest; some puzzles number from the top), and what are the attributes?',
        '**Sort the clues** into four kinds, the same way the solver does: **plain facts** ("W is from Pune"), **pins** that restrict one person ("A is on the topmost or lowest floor"), **relations between two people** ("T lives immediately above W"), and **floating clues** about someone not yet identified ("the person from Bhopal"). Use them in that order.',
        '**Write the plain facts first.** They turn "the person from Pune" into "W" in every other clue.',
        '**Start with the clue that restricts one person the most**, often an "either … or" or a fixed place. Edges give strong limits: a person who must be **immediately below** X cannot be on the top floor.',
        '**Glue "immediately above/below" pairs into blocks**, then see where the block fits. Two linked blocks with a fixed gap ("two floors below") leave few places.',
        '**Count free places.** After the pins, list the places still free and the people still free, and test each block against the free places, as in the worked example below.',
        '**If a clue leaves two options, test both.** One of them will break a clue; that is the solver\'s "test the possibilities" move.',
        '**Fix what the last person must be.** When one person and one place remain, they match. Re-read every clue against the final table.',
      ],
    },
    {
      t: 'bullets',
      title: 'Circular and other tables',
      items: [
        '**Facing the centre:** a person\'s **left is clockwise** (viewed from above) and the right is anticlockwise. **Facing outside** it is the other way round. Always check the facing sentence before reading "to the left".',
        '"Third to the left of Q" means move three seats in the left direction from Q. "Opposite to Q" at a table of 2n seats is n seats away. "Immediate right" is one seat.',
        'On a round table the seat numbers are only labels, so put any one person in seat 1 first and place the others relative to them. (The solver does this and says so in its "starting choice" explanation.)',
        'At a **square table** corners and sides face differently, so "right" differs between a corner person and a side person. In **two facing rows**, each row has its own left and right, and persons in different rows face opposite ways.',
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Use the tool to learn, not just to check',
      text: 'Try the puzzle yourself first. Then open the walkthrough and compare the **order of the clues** it chose with yours (it takes the clue that removes the most possibilities), click a **crossed-out option** to see why it fails, and use **Show how I read them** to learn the wording the parser expects.',
    },
    {
      t: 'callout',
      kind: 'trap',
      title: 'Watch out',
      text: 'Do not mix up **persons between** with **floors between** when a floor is empty. Do not mix up "N persons before" (N places apart, N − 1 people between) with "N people between". And re-read any clue with "either … or" or "neither … nor": one wrong reading breaks the whole puzzle.',
    },

    { t: 'heading', text: 'Worked examples' },
    {
      t: 'examples',
      items: [
        {
          q: 'Eight persons (A, B, D, N, P, T, W, X) live on floors 1 to 8 and are from eight different cities. (1) T lives two floors below the person from Bhopal. (2) A lives immediately below X. (3) A, who is from Kolkata, lives on either the topmost or the lowest floor. (4) W is from Pune. (5) T lives immediately above W. (6) N lives immediately above the person from Mumbai. (7) Two persons live between P and A. (8) T is from Nagpur. (9) The person from Patna lives immediately above X. (10) D is from Jaipur. Who lives on each floor?',
          steps:
            'Facts first: A–Kolkata, W–Pune, T–Nagpur, D–Jaipur. Clue 3: A is on floor 1 or 8. Clue 2: A is immediately below X, so A cannot be on floor 8 (no floor above): A = 1, X = 2. Clue 9: the Patna person is on floor 3. Clue 7: two persons between P and A (floor 1) puts P on floor 4. Floors 3, 5, 6, 7, 8 are left for B, D, N, T, W. Clue 5 puts T directly above W, so the pair must sit on neighbouring free floors: (5, 6), (6, 7) or (7, 8). Clue 1 puts the Bhopal person two floors above T, so T is on floor 6 or lower: W = 5, T = 6, and the Bhopal person is on floor 8. Floors 3, 7 and 8 are left for B, D and N. D is from Jaipur, but floor 3 is Patna and floor 8 is Bhopal, so D = 7. Clue 6: N lives immediately above the Mumbai person. If N were on floor 8, the Mumbai person would be on floor 7, which is D from Jaipur. So N = 3 (Patna), the Mumbai person is on floor 2 (that is X), and B = 8 (Bhopal). The only city left, Delhi, is P\'s.',
          a: 'Floor 1 A (Kolkata), 2 X (Mumbai), 3 N (Patna), 4 P (Delhi), 5 W (Pune), 6 T (Nagpur), 7 D (Jaipur), 8 B (Bhopal). Check: T (6) is two floors below Bhopal (8); two persons (on floors 2 and 3) between P and A.',
        },
        {
          q: 'Eight people (D, G, J, N, T, V, W, Y) were born in eight different months from May to December, in cities Mumbai, Jaipur, Pune, Lucknow, Indore, Chennai, Nagpur, Delhi. T was born immediately after N. The Jaipur person was born immediately before the Mumbai person. D is from Chennai. Two persons were born between D and G. V, who is from Jaipur, was born in July. D was born immediately after the Pune person. W, who is from Lucknow, was born in either the first or the last month of the list. The Nagpur person was born immediately after the Lucknow person. Y is from Indore. Who was born when?',
          steps:
            'V is Jaipur and born in July, so the Mumbai person was born in August. W (Lucknow) is in May or December. The Nagpur person is born immediately after Lucknow, so W cannot be last: W = May and the Nagpur person = June. D (Chennai) and Y (Indore) are therefore not in June or August. D comes right after the Pune person, who cannot be the August (Mumbai) person, so D is in October, November or December. Two persons between D and G puts G three months from D: for D in October G would be in July (V) or January, impossible; for D in November G = August; for D in December G = September. Test the two cases. D = December, G = September: Y (Indore) can only be in October, and J, N, T would have to fill June, August and November, but T must be immediately after N and none of those months touch, so this fails. D = November, G = August (Mumbai): the Pune person is in October, T must come right after N, which only works with N = September and T = October (so T is Pune), and then J = June (Nagpur) and Y = December.',
          a: 'W May (Lucknow), J June (Nagpur), V July (Jaipur), G August (Mumbai), N September (Delhi), T October (Pune), D November (Chennai), Y December (Indore). The solver reaches the same answer; it also needs a "test the possibilities" step near the end.',
        },
        {
          q: 'Skipped months. The months listed are January, March, May and August. A clue says "A was promoted three months before B". Which months?',
          steps:
            'Use the real calendar gap, not the listed order. Three months before August is May. (Three months after January would be April and three months after March would be June, neither of which is listed.)',
          a: 'A in May, B in August',
        },
        {
          q: 'People or floors? Q lives on floor 2 and R on floor 6 of a nine-storey building with only eight people, and floor 4 is empty. How many persons live between Q and R, and how many floors are between them?',
          steps:
            'Floors 3, 4, 5 lie between floors 2 and 6. Floor 4 is empty, so only floors 3 and 5 hold people.',
          a: 'Two persons live between them, but three floors lie between them. "Two persons between" and "two floors between" are different clues.',
        },
        {
          q: 'Round table. Eight persons sit around a circular table, all facing the centre. P sits third to the left of Q. R sits second to the right of Q. Counting clockwise with Q on seat 1, which seats do P, R and the person opposite Q occupy, and how many persons sit between P and R on the shorter side?',
          steps:
            'Number the seats 1 to 8 clockwise and put Q on seat 1 (any seat will do on a round table). Facing the centre, left is clockwise: P is three seats clockwise, seat 4. Right is anticlockwise: R is two seats anticlockwise, seat 7 (1, 8, 7). Opposite Q is seat 1 + 4 = 5. Between seats 4 and 7 on the short way are seats 5 and 6.',
          a: 'P is on seat 4, R on seat 7 and the person opposite Q on seat 5; 2 persons (seats 5 and 6) sit between P and R on the shorter side.',
        },
        {
          q: 'Reading a family-tree clue. "N is the brother-in-law of A, who has only one daughter." Who is the daughter of whom?',
          steps:
            '"who" refers to the person named just before it, which is A. So the clause "has only one daughter" is about A, not N.',
          a: 'A has exactly one daughter. N is A\'s brother-in-law (A\'s spouse\'s brother or A\'s sister\'s husband).',
        },
      ],
    },
  ],
}

export default doc
