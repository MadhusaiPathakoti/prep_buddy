import type { StudyDoc } from '../../types'

const doc: StudyDoc = {
  id: 'direction-sense',
  title: 'Direction Sense',
  summary:
    'Follow a walk, find the final direction and the shortest distance from the start, and handle two-person and point puzzles. Learn the turn table, the Pythagoras triples and the shadow rules.',
  practice: [{ label: 'Play Direction Sense', to: '/reasoning/direction-sense' }],
  blocks: [
    { t: 'heading', text: 'How the game works' },
    {
      t: 'bullets',
      title: 'What you are shown',
      items: [
        'A short story ("Ravi starts from a crossing and walks 10 m towards the north. Then he turns left and walks 6 m…") and one question with 5 options. Every answer is computed by walking the path on a grid (east to the right, north up), so it is exact.',
        'You can tap **Show a hint**, **Skip**, and retry: a wrong option is crossed out and you may pick again. The final review shows the leg-by-leg positions, the "net" east/west and north/south, the calculation, and a **map of the walk** with the straight line the question asks about.',
        'Distances come out as whole numbers (3-4-5 style triangles) or, only on Hard, as k√2 when the two sides are equal. "North-East" means **both north and east of the start**, exactly as in the exam. The unit is m or km.',
      ],
    },
    {
      t: 'bullets',
      title: 'Question types',
      items: [
        '**Which direction is he facing now?** Only the turns matter. On Hard this always includes a 45° or 135° turn ("turns 135° to the right and then 45° to the left").',
        '**In which direction is he from the starting point?** (for example "North-West").',
        '**How far is he from the starting point?** The shortest (straight line) distance.',
        '**How far and in which direction?** Both in one answer. Appears on Medium and Hard.',
        '**Two people from one point.** Both start together and walk different routes. Ask: "How far is A from B now?" or "In which direction is A with respect to B?"',
        '**Points puzzles.** No walking: statements such as "B is 8 m to the north of A. C is 6 m to the east of B. D is 3 m to the south of C" and a question on the distance or direction between two points that are not joined directly.',
        'Walks only ever go along the four main directions. A 45° heading is used only inside "which way is he facing" questions or when two diagonal turns add up to a right angle.',
      ],
    },
    {
      t: 'bullets',
      title: 'Settings',
      items: [
        '**Easy:** 2-3 legs, left and right turns only; distances are whole numbers. Easy has only single-person walks (even if you choose "Two people / points", Easy gives walking questions).',
        '**Medium:** 3-4 legs with U-turns; two-person puzzles (2-3 legs each, left/right turns) and point puzzles with 4 points.',
        '**Hard:** 5-6 legs with 45° and 135° turns and k√2 distances; two-person puzzles (3-4 legs each, with U-turns) and point puzzles with 5-6 points. **Mixed** rotates the three levels.',
        '**Question type:** All types, One person walking, or Two people / points.',
        '**Number of questions:** 3, 5, 8, 12, 16, 20 or 24 (default 12).',
      ],
    },

    { t: 'heading', text: 'Shortcuts & tips' },
    {
      t: 'callout',
      kind: 'tip',
      title: 'The routine',
      text: 'Sketch the walk on a grid: **north is up, east is right**. Start at the origin, and after every turn update which way you are facing before you draw the next leg. Write each position as (east, north) like (−6, 8). The straight-line answer then comes from the final position alone.',
    },
    {
      t: 'bullets',
      title: 'Directions and turns',
      items: [
        '**Right turn = clockwise, left turn = anticlockwise.** Think of angles: N = 0°, E = 90°, S = 180°, W = 270°. A right turn **adds**, a left turn **subtracts**, then take the remainder out of 360°.',
        'For a "which way is he facing" question, ignore the walking: add all the right turns, subtract all the left turns, and apply the total to the starting direction. A U-turn is ±180°.',
        'A 90° right turn from N gives E, a 45° right turn gives NE, a 135° right turn gives SE. Memorise the table below instead of redrawing it.',
        'To find the **opposite** of a direction add 180°: N and S, E and W, NE and SW, NW and SE.',
      ],
    },
    {
      t: 'table',
      title: 'Turn table: new direction after the turn',
      head: ['Facing', 'Right turn (90°)', 'Left turn (90°)', 'U-turn (180°)'],
      rows: [
        ['North', 'East', 'West', 'South'],
        ['East', 'South', 'North', 'West'],
        ['South', 'West', 'East', 'North'],
        ['West', 'North', 'South', 'East'],
      ],
      note: 'A right turn walks round the compass N → E → S → W → N. A left turn goes the other way round.',
    },
    {
      t: 'table',
      title: '45° and 135° turns (Hard)',
      head: ['Facing', '45° right', '135° right', '45° left', '135° left'],
      rows: [
        ['North', 'North-East', 'South-East', 'North-West', 'South-West'],
        ['East', 'South-East', 'South-West', 'North-East', 'North-West'],
        ['South', 'South-West', 'North-West', 'South-East', 'North-East'],
        ['West', 'North-West', 'North-East', 'South-West', 'South-East'],
      ],
    },
    {
      t: 'bullets',
      title: 'Finding the final position, direction and distance',
      items: [
        'Add up the movements along each axis: **east is +, west is −; north is +, south is −**. The legs that go in opposite directions cancel. That leaves a net "x east/west and y north/south".',
        'The **shortest distance from the start** is the hypotenuse: distance = √(x² + y²). If x or y is zero, the distance is just the other number.',
        '**Direction of the end point from the start:** look at the signs. North and east of the start means North-East; south and west means South-West. The game uses this exact "quadrant" convention.',
        '**Direction of the start from the end point** is the opposite. This is the commonest slip: always check whether the question asks "from the starting point" or "where is the start with respect to him".',
        'When both legs are equal (x = y = k) the distance is **k√2**.',
      ],
    },
    {
      t: 'table',
      title: 'Pythagoras triples to recognise',
      head: ['Sides', 'Straight-line distance', 'Also seen as'],
      rows: [
        ['3 and 4', '5', '6 and 8 → 10; 9 and 12 → 15; 12 and 16 → 20; 15 and 20 → 25'],
        ['5 and 12', '13', '10 and 24 → 26'],
        ['8 and 15', '17', '16 and 30 → 34'],
        ['7 and 24', '25', ''],
        ['k and k', 'k√2', '5 and 5 → 5√2; 7 and 7 → 7√2'],
      ],
      note: 'If the net sides are 6 and 8, the answer is 10. Spot the triple, then multiply.',
    },
    {
      t: 'callout',
      kind: 'trap',
      title: 'The wrong options are the classic mistakes',
      text: 'For a distance question the wrong options include: the **total distance walked**, the **sum of the two net sides** (x + y), the **larger side alone**, and the **difference** of the sides. For a direction question the **opposite direction** is the most common wrong option. Remember that the distance from the start is the straight line, not the path.',
    },
    {
      t: 'bullets',
      title: 'Two people and point puzzles',
      items: [
        '**Two people from the same point:** find each person\'s final position from the common start, then compare. The difference of the two positions gives the east/west and north/south gaps: distance = √(gap_x² + gap_y²), and the direction is the quadrant of the first person with respect to the second.',
        'Read the question carefully: "A with respect to B" means **from B, look at A**.',
        '**Points puzzles:** place the points on a grid one by one, starting with the point that appears in most statements. Take it as the origin. "C is 6 m to the east of B" and "B is 6 m to the west of C" say the same thing, so convert every statement into "X is d towards direction of Y" with the same reference points.',
        'Check the grid at the end: no two points should be at the same spot, and every statement should still hold.',
      ],
    },
    {
      t: 'bullets',
      title: 'Shadow and Sun rules (standard in exams)',
      items: [
        '**Morning:** the Sun is in the east, so a shadow falls towards the **west**. If the person faces the Sun he faces east.',
        '**Evening:** the Sun is in the west, so a shadow falls towards the **east**.',
        '**Noon:** the Sun is overhead and shadows are very short, so no east or west can be read from them. Exam questions use morning or evening.',
        'To use a shadow clue: write down where the shadow falls (west in the morning, east in the evening), then see on which side of the person that direction lies. That side tells you which way he faces.',
      ],
    },
    {
      t: 'table',
      title: 'Which way does he face? (shadow falls on …)',
      head: ['Shadow falls …', 'In the morning (shadow west)', 'In the evening (shadow east)'],
      rows: [
        ['in front of him', 'He faces west', 'He faces east'],
        ['behind him', 'He faces east', 'He faces west'],
        ['to his right', 'He faces south', 'He faces north'],
        ['to his left', 'He faces north', 'He faces south'],
      ],
      note: 'Check one: facing south, your right hand points west, so a shadow falling west in the morning falls to his right.',
    },

    { t: 'heading', text: 'Worked examples' },
    {
      t: 'examples',
      items: [
        {
          q: 'One-person walk, distance and direction. Ravi starts from a crossing facing north and walks 8 m. He turns left and walks 6 m. How far and in which direction is he from the starting point? Which way is he facing?',
          steps:
            'Leg 1: facing north, 8 m north → (0, 8). Turn left from north gives west. Leg 2: 6 m west → (−6, 8). Net: 6 m west and 8 m north. Distance = √(6² + 8²) = √100 = 10 m. He is west and north of the start.',
          a: '10 m, North-West; he is facing west',
        },
        {
          q: 'Three legs. Sameer starts from a crossing and walks 15 m towards the west. He turns right and walks 12 m, then turns right again and walks 10 m. How far is he from the starting point, and in which direction?',
          steps:
            'West 15 m → (−15, 0). Right turn from west gives north: 12 m north → (−15, 12). Right turn from north gives east: 10 m east → (−5, 12). Net: 5 m west, 12 m north. Distance = √(5² + 12²) = 13 m. Facing east at the end.',
          a: '13 m, North-West',
        },
        {
          q: 'U-turn and the "total walked" trap. Kabir walks 9 m towards the east, turns left and walks 4 m, takes a U-turn and walks 16 m. How far is he from the start, and in which direction?',
          steps:
            'East 9 m → (9, 0). Left from east gives north: 4 m → (9, 4). U-turn: now facing south, 16 m → (9, −12). Net: 9 m east, 12 m south. Distance = √(9² + 12²) = 15 m (a 3-4-5 triangle × 3). The total he walked is 29 m, which is a wrong option, not the answer. Final facing: south.',
          a: '15 m, South-East',
        },
        {
          q: 'Which way is he facing (Hard). Tarun starts facing north. He turns 135° to the right, then 45° to the left, then takes a U-turn. Which direction is he facing now?',
          steps:
            'Add the turns: +135° (right) −45° (left) +180° (U-turn) = +270° clockwise from north. North is 0°, so the final heading is 270°, which is west. Check step by step: north → (135° right) south-east → (45° left) east → (U-turn) west.',
          a: 'West',
        },
        {
          q: 'k√2 distance (Hard). Pooja walks 5 m towards the east, turns left and walks 5 m. How far is she from the starting point, and in which direction?',
          steps:
            'East 5 m → (5, 0). Left from east gives north: 5 m → (5, 5). Net: 5 m east and 5 m north. The sides are equal, so distance = √(5² + 5²) = 5√2 m. She is north and east of the start.',
          a: '5√2 m, North-East (she is facing north)',
        },
        {
          q: 'Two people. Divya and Nisha start from the same crossing. Divya walks 7 m towards the north, turns right and walks 9 m. Nisha walks 4 m towards the west, turns left and walks 5 m, then turns left and walks 4 m. How far is Divya from Nisha, and in which direction is Divya with respect to Nisha?',
          steps:
            'Divya: north 7 → (0, 7); right turn → east 9 → (9, 7). Nisha: west 4 → (−4, 0); left turn from west gives south: 5 m → (−4, −5); left turn from south gives east: 4 m → (0, −5). Difference Divya − Nisha = (9 − 0, 7 − (−5)) = 9 m east and 12 m north. Distance = √(9² + 12²) = 15 m.',
          a: '15 m; Divya is North-East of Nisha',
        },
        {
          q: 'Points puzzle. B is 15 m to the north of A. C is 8 m to the east of B. A is 12 m to the east of D. What is the distance between C and D, and in which direction is C with respect to D?',
          steps:
            'Take A as the origin (0, 0). B = (0, 15). C = (8, 15). D is 12 m west of A, so D = (−12, 0). C compared with D: 8 − (−12) = 20 m east, 15 − 0 = 15 m north. Distance = √(20² + 15²) = √625 = 25 m (a 3-4-5 triangle × 5). C is north and east of D.',
          a: '25 m; C is North-East of D',
        },
        {
          q: 'Shadow rule (exam style). One morning Tarun stood facing a pole with his shadow falling to his left. Which direction was he facing?',
          steps:
            'In the morning the Sun is in the east, so the shadow falls towards the west. The west is on his left. If your left hand points west, you must be facing north (check: facing north, left is west).',
          a: 'North',
        },
      ],
    },
  ],
}

export default doc
