import type { StudyDoc } from '../../types'

const doc: StudyDoc = {
  id: 'time-speed-distance',
  title: 'Time, Speed & Distance',
  summary:
    'Speed–distance–time relations, average speed, late/early and meeting shortcuts, trains, boats & streams, races and circular tracks, with worked bank-exam examples.',
  blocks: [
    { t: 'heading', text: 'Basic relations' },
    {
      t: 'formulas',
      title: 'Core triangle',
      rows: [
        { name: 'Speed', formula: 'S = D ÷ T' },
        { name: 'Distance', formula: 'D = S × T' },
        { name: 'Time', formula: 'T = D ÷ S' },
      ],
    },
    {
      t: 'formulas',
      title: 'Unit conversion',
      rows: [
        { name: 'km/h to m/s', formula: '1 km/h = 5/18 m/s', note: 'multiply by 5/18' },
        { name: 'm/s to km/h', formula: '1 m/s = 18/5 km/h = 3.6 km/h', note: 'multiply by 18/5' },
      ],
    },
    {
      t: 'table',
      title: 'Handy km/h and m/s pairs',
      head: ['km/h', '18', '36', '54', '72', '90', '108'],
      rows: [['m/s', '5', '10', '15', '20', '25', '30']],
      note: 'Every 18 km/h is exactly 5 m/s, so you can read other values off this row.',
    },
    {
      t: 'formulas',
      title: 'Direct and inverse proportionality',
      rows: [
        { name: 'Distance constant', formula: 'S ∝ 1/T, so S₁/S₂ = T₂/T₁', note: 'faster means less time' },
        { name: 'Time constant', formula: 'D ∝ S, so D₁/D₂ = S₁/S₂' },
        { name: 'Speed constant', formula: 'D ∝ T, so D₁/D₂ = T₁/T₂' },
      ],
    },

    { t: 'heading', text: 'Average speed' },
    {
      t: 'formulas',
      rows: [
        { name: 'General formula', formula: 'Average speed = Total distance ÷ Total time' },
        { name: 'Two equal distances at x and y', formula: 'Average speed = 2xy/(x + y)' },
        { name: 'Three equal distances at x, y, z', formula: 'Average speed = 3xyz/(xy + yz + zx)' },
        { name: 'Equal time intervals at x, y, …', formula: 'Average speed = (x + y + …)/n', note: 'n = number of intervals; this is the plain mean' },
      ],
    },
    {
      t: 'callout',
      kind: 'trap',
      title: 'Average speed is not the simple mean',
      text: 'The plain mean (x + y)/2 is right only when equal TIME is spent at each speed. For equal DISTANCES use the harmonic form 2xy/(x + y), which is always smaller than the plain mean. Going and returning at 40 and 60 km/h gives 48, not 50.',
    },

    { t: 'heading', text: 'High-frequency exam shortcuts' },
    {
      t: 'formulas',
      title: 'Late / early (speed change)',
      rows: [
        { name: 'Distance', formula: 'D = (S₁ × S₂)/|S₁ − S₂| × ΔT', note: 'ΔT in hours' },
        { name: 'ΔT when one late and one early', formula: 'ΔT = t₁ + t₂' },
        { name: 'ΔT when both late or both early', formula: 'ΔT = |t₁ − t₂|' },
      ],
    },
    {
      t: 'formulas',
      title: 'Meeting and continuing the journey',
      rows: [
        { name: 'Setting', formula: 'A and B start together towards each other; after meeting they need T_A and T_B hours to finish', note: 'S_A and S_B are their speeds' },
        { name: 'Ratio of speeds', formula: 'S_A/S_B = √(T_B/T_A)', note: 'the PDF lost the square root; checked below' },
        { name: 'Time to meet', formula: 'T_meet = √(T_A × T_B)' },
        { name: 'Distance AB', formula: 'D = (S_A + S_B) × √(T_A × T_B)' },
      ],
    },
    {
      t: 'formulas',
      title: 'Stoppages and fractional speed',
      rows: [
        { name: 'Stoppage per hour', formula: 'Stoppage = (S_without − S_with)/S_without × 60 min', note: 'speeds excluding and including stops' },
        { name: 'Usual time (travelling at a/b of usual speed, t minutes late)', formula: 'Usual time = a/|a − b| × t', note: 'for a/b > 1 (faster) the trip is early by t' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Fractional speed in one line',
      text: 'If speed becomes a/b of usual, time becomes b/a of usual. The gap between b/a and 1 is the delay, so usual time = delay × a/(b − a). At 3/4 speed and 20 minutes late: usual time = 20 × 3/(4 − 3) = 60 minutes.',
    },

    { t: 'heading', text: 'Relative speed and trains' },
    {
      t: 'formulas',
      title: 'Relative speed',
      rows: [
        { name: 'Same direction', formula: 'S_rel = |S₁ − S₂|' },
        { name: 'Opposite direction', formula: 'S_rel = S₁ + S₂' },
      ],
    },
    {
      t: 'formulas',
      title: 'Train crossing',
      rows: [
        { name: 'General', formula: 'Time = Total length to cover ÷ Relative speed' },
        { name: 'Pole, person, signal (point object)', formula: 'T = L_train ÷ S_train' },
        { name: 'Platform, bridge, tunnel', formula: 'T = (L_train + L_platform) ÷ S_train' },
        { name: 'Two trains crossing each other', formula: 'T = (L₁ + L₂)/(S₁ ± S₂)', note: '+ for opposite directions, − for same direction' },
      ],
    },
    {
      t: 'callout',
      kind: 'trap',
      title: 'Train traps',
      text: 'Convert km/h to m/s before dividing lengths in metres. For a pole add nothing; for a platform add its length; for another train add its length too. Same-direction crossing uses the DIFFERENCE of speeds, so it takes much longer.',
    },

    { t: 'heading', text: 'Boats and streams' },
    {
      t: 'text',
      text: 'Let the speed of the boat in still water be **u** and the speed of the stream be **v**.',
    },
    {
      t: 'formulas',
      rows: [
        { name: 'Downstream speed', formula: 'D = u + v' },
        { name: 'Upstream speed', formula: 'U = u − v' },
        { name: 'Boat in still water', formula: 'u = (D + U)/2' },
        { name: 'Stream', formula: 'v = (D − U)/2' },
        { name: 'Round trip of distance d each way in total time T', formula: 'd = T × (u² − v²)/(2u)' },
        { name: 'Upstream takes n times downstream (same distance)', formula: 'u/v = (n + 1)/(n − 1)', note: 'n > 1' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Boat shortcut',
      text: 'For a fixed distance, time is inversely proportional to speed. If upstream takes n times as long, then D : U = n : 1, so u : v = (n + 1) : (n − 1). Round-trip average speed is (u² − v²)/u, always below u.',
    },

    { t: 'heading', text: 'Races and circular tracks' },
    {
      t: 'bullets',
      title: 'Linear race wording',
      items: [
        '"A gives B a start of x metres" means when A covers D, B covers D − x.',
        '"A beats B by x metres" means when A finishes, B is x metres short of the finish.',
        '"A beats B by t seconds" means when A finishes, B needs t more seconds to finish.',
        'Speed of B = distance by which B is beaten ÷ time by which B is beaten.',
      ],
    },
    {
      t: 'formulas',
      title: 'Circular track of length L, speeds S₁ > S₂',
      rows: [
        { name: 'First meeting anywhere', formula: 'T = L/(S₁ ± S₂)', note: '− same direction, + opposite direction' },
        { name: 'First meeting at the starting point', formula: 'T_start = LCM(L/S₁, L/S₂)', note: 'LCM of the two lap times' },
        { name: 'Distinct meeting points', formula: 'Write S₁ : S₂ = a : b with gcd(a, b) = 1', note: 'then count as below' },
        { name: 'Same direction', formula: '|a − b| meeting points' },
        { name: 'Opposite direction', formula: 'a + b meeting points' },
      ],
    },

    { t: 'heading', text: 'Worked examples' },
    {
      t: 'examples',
      title: 'Basics, average speed and shortcuts',
      items: [
        {
          q: 'Convert 72 km/h to m/s and 15 m/s to km/h.',
          steps: '72 × 5/18 = 20 → 15 × 18/5 = 54',
          a: '20 m/s and 54 km/h',
        },
        {
          q: 'A car goes from A to B at 40 km/h and returns at 60 km/h. Find the average speed for the whole trip.',
          steps: 'Equal distances → 2xy/(x + y) = 2 × 40 × 60/100',
          a: '48 km/h',
        },
        {
          q: 'A man covers three equal distances at 20, 30 and 60 km/h. Find his average speed.',
          steps: '3xyz = 3 × 36000 = 108000 → xy + yz + zx = 600 + 1800 + 1200 = 3600 → 108000/3600',
          a: '30 km/h',
        },
        {
          q: 'Walking at 5 km/h Raj is 10 minutes late; at 6 km/h he is 5 minutes early. Find the distance.',
          steps: 'One late, one early → ΔT = 15 min = 0.25 h → D = (5 × 6)/(6 − 5) × 0.25',
          a: '7.5 km (check: 1.5 h at 5 km/h, 1.25 h at 6 km/h, gap 0.25 h)',
        },
        {
          q: 'At 4 km/h a student is 15 minutes late, at 5 km/h only 3 minutes late. Find the distance.',
          steps: 'Both late → ΔT = 15 − 3 = 12 min = 0.2 h → D = (4 × 5)/1 × 0.2',
          a: '4 km',
        },
        {
          q: 'Two men start together from A and B towards each other. After meeting, the first takes 9 hours to reach B and the second takes 4 hours to reach A. Find the ratio of their speeds and the time to meet.',
          steps: 'S₁ : S₂ = √(T₂/T₁) = √(4/9) = 2/3 → T_meet = √(9 × 4) = 6 h',
          a: 'Speeds 2 : 3, they meet after 6 hours (check with speeds 2 and 3: D = 30, remaining 18 and 12 take 9 h and 4 h)',
        },
        {
          q: 'A bus runs at 54 km/h without stoppages and 45 km/h with stoppages. How many minutes does it stop per hour?',
          steps: '(54 − 45)/54 × 60 = 10',
          a: '10 minutes per hour',
        },
        {
          q: 'Walking at 3/4 of his usual speed, a man reaches 20 minutes late. Find his usual time.',
          steps: 'Usual time = a/(b − a) × t = 3/(4 − 3) × 20 = 60 (check: 4/3 × 60 = 80, delay 20)',
          a: '60 minutes',
        },
      ],
    },
    {
      t: 'examples',
      title: 'Trains',
      items: [
        {
          q: 'A 150 m train moving at 54 km/h crosses a pole. How long does it take?',
          steps: '54 km/h = 15 m/s → T = 150/15',
          a: '10 seconds',
        },
        {
          q: 'A 200 m train crosses a 300 m platform in 25 seconds. Find its speed in km/h.',
          steps: 'Distance = 200 + 300 = 500 m → 500/25 = 20 m/s → 20 × 18/5',
          a: '72 km/h',
        },
        {
          q: 'Trains of 120 m (54 km/h) and 180 m (36 km/h) cross each other. Find the time if they move in opposite directions and in the same direction.',
          steps: '54 → 15 m/s, 36 → 10 m/s, total length 300 m → opposite: 300/25 = 12 s → same: 300/5 = 60 s',
          a: '12 s (opposite) and 60 s (same direction)',
        },
      ],
    },
    {
      t: 'examples',
      title: 'Boats and streams',
      items: [
        {
          q: 'A boat covers 15 km/h downstream and 9 km/h upstream. Find the boat speed in still water and the stream speed.',
          steps: 'u = (15 + 9)/2 = 12 → v = (15 − 9)/2 = 3',
          a: 'Boat 12 km/h, stream 3 km/h',
        },
        {
          q: 'A boat rows 12 km/h in still water and the stream is 4 km/h. It goes some distance downstream and returns in a total of 12 hours. Find the one-way distance.',
          steps: 'd = T(u² − v²)/(2u) = 12 × (144 − 16)/24 = 12 × 128/24 = 64 (check: 64/16 + 64/8 = 4 + 8 = 12)',
          a: '64 km',
        },
        {
          q: 'A boat takes 3 times as long to go upstream as downstream over the same distance. Find the ratio of boat speed to stream speed.',
          steps: 'u/v = (n + 1)/(n − 1) = 4/2',
          a: '2 : 1 (check: u = 2, v = 1 gives D = 3, U = 1)',
        },
      ],
    },
    {
      t: 'examples',
      title: 'Races and circular tracks',
      items: [
        {
          q: 'In a 1000 m race A beats B by 100 m or by 20 seconds. Find B’s speed and A’s time.',
          steps: 'Speed of B = 100 m ÷ 20 s = 5 m/s → B takes 1000/5 = 200 s → A takes 200 − 20 = 180 s',
          a: 'B 5 m/s, A finishes in 180 s',
        },
        {
          q: 'Two runners at 6 m/s and 4 m/s run on a 300 m circular track. Find the first meeting time in both directions, the time to meet at the start, and the number of distinct meeting points.',
          steps: 'Opposite: 300/(6 + 4) = 30 s → Same: 300/(6 − 4) = 150 s → Lap times 50 s and 75 s → LCM = 150 s → Ratio 3 : 2 → opposite 3 + 2 = 5 points, same direction 3 − 2 = 1 point',
          a: '30 s (opposite), 150 s (same), 150 s at the start, 5 points (opposite) and 1 point (same)',
        },
      ],
    },
  ],
  practice: [
    { label: 'Time, Speed & Distance game', to: '/maths/arithmetic/time-speed-distance' },
    { label: 'Boats & Streams game', to: '/maths/arithmetic/boats-streams' },
    { label: 'Quant Question Bank (filter by topic)', to: '/quant/bank' },
  ],
}

export default doc
