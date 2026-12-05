import type { StudyDoc } from '../../types'

const doc: StudyDoc = {
  id: 'boats-streams',
  title: 'Boats & Streams',
  summary:
    'Downstream = boat + stream, upstream = boat − stream. Master the two conversion formulas, the n-times shortcut, round trips, raft problems and simultaneous-equation questions.',
  blocks: [
    { t: 'heading', text: 'Definitions and basic speeds' },
    {
      t: 'bullets',
      items: [
        'Speed of boat in still water = **u** km/h.',
        'Speed of stream (current, water) = **v** km/h, with u > v for the boat to be able to go upstream.',
        '**Downstream** means with the flow of the stream; **upstream** means against it.',
      ],
    },
    {
      t: 'formulas',
      title: 'Upstream and downstream',
      rows: [
        { name: 'Downstream speed', formula: 'D = u + v' },
        { name: 'Upstream speed', formula: 'U = u − v' },
        { name: 'Boat speed in still water', formula: 'u = (D + U) / 2' },
        { name: 'Speed of stream', formula: 'v = (D − U) / 2' },
        { name: 'Ratio of boat to stream', formula: 'u / v = (D + U) / (D − U)' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Average and half-difference',
      text: 'Boat speed is the average of D and U; stream speed is half their difference. If D = 15 and U = 9, then u = 12 and v = 3 in one line. Also D and U always sit exactly v above and below u.',
    },

    { t: 'heading', text: 'The "n times as long" shortcut' },
    {
      t: 'formulas',
      rows: [
        {
          name: 'Upstream takes n times downstream (Tup = n × Tdown)',
          formula: 'u / v = (n + 1) / (n − 1)',
          note: 'Same distance both ways. U : D = 1 : n in speed',
        },
      ],
    },
    {
      t: 'text',
      text: 'Example: if rowing upstream takes 3 times as long as downstream (n = 3), then u / v = (3 + 1) / (3 − 1) = 4 / 2 = **2 : 1**.',
    },

    { t: 'heading', text: 'Round trips and time differences' },
    {
      t: 'formulas',
      title: 'Same distance d each way',
      rows: [
        { name: 'Time for a round trip', formula: 'T = d/(u + v) + d/(u − v) = 2du / (u² − v²)' },
        { name: 'Distance from round-trip time', formula: 'd = T(u² − v²) / (2u) = T × D × U / (D + U)' },
        { name: 'Upstream time exceeds downstream time by t', formula: 't = Tup − Tdown = 2dv / (u² − v²)' },
        { name: 'Distance from the time difference', formula: 'd = t(u² − v²) / (2v)' },
        {
          name: 'Average speed of a round trip',
          formula: 'Total distance / Total time = 2DU / (D + U) = (u² − v²) / u = u − v²/u',
          note: 'Always strictly less than u',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'trap',
      title: 'Average speed is not (D + U) / 2',
      text: 'The boat spends longer going upstream, so the average speed is the **harmonic mean** 2DU/(D + U), not the plain average. For u = 12 and v = 4 (D = 16, U = 8) the average is 32/3 ≈ 10.67, not 12.',
    },

    { t: 'heading', text: 'Two-scenario (simultaneous) problems' },
    {
      t: 'text',
      text: 'Typical bank-exam form: d₁ upstream and d₂ downstream take T₁ hours; d₃ upstream and d₄ downstream take T₂ hours.',
    },
    {
      t: 'formulas',
      rows: [
        { name: 'Scenario 1', formula: 'd₁/U + d₂/D = T₁' },
        { name: 'Scenario 2', formula: 'd₃/U + d₄/D = T₂' },
      ],
    },
    {
      t: 'bullets',
      title: 'Fast method',
      items: [
        'Let x = 1/U and y = 1/D. The equations become linear: d₁x + d₂y = T₁ and d₃x + d₄y = T₂. Eliminate one variable (multiply to match coefficients) and solve.',
        'Trial shortcut: find the factors of the downstream distances d₂ and d₄, test their **HCF** as a trial value of D, substitute into the equations and see whether U comes out clean.',
        'Always check the consistency condition D > U, then get u = (D + U) / 2 and v = (D − U) / 2.',
      ],
    },
    {
      t: 'callout',
      kind: 'note',
      title: 'The HCF trial is a heuristic',
      text: 'It works for well-designed questions (like 44 and 55 giving 11) but is not guaranteed. If the trial does not give a clean U, fall back on solving the linear equations in 1/U and 1/D.',
    },

    { t: 'heading', text: 'Special river scenarios' },
    {
      t: 'formulas',
      rows: [
        { name: 'Floating object (raft, log, bottle)', formula: 'Speed of raft = v', note: 'It has no engine, so u = 0 and it moves at the stream’s speed' },
        { name: 'Raft riddle', formula: 'v = d / (2t)', note: 'Boat passes the raft at A, goes upstream t, turns, meets raft d km downstream of A' },
      ],
    },
    {
      t: 'text',
      text: 'In the raft riddle the **total time the raft floated is 2t**. Relative to the water, the boat moves away from the raft for time t and comes back to it in time t, so the boat’s own speed u cancels out completely.',
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Think in the water’s frame',
      text: 'For problems that meet or pass a floating object, ignore the banks. Relative to the stream the boat has speed u both ways, and the object is standing still. The time to go away equals the time to come back.',
    },

    {
      t: 'examples',
      title: 'Worked examples',
      items: [
        {
          q: 'A boat goes at 15 km/h in still water and the stream flows at 3 km/h. Find its downstream and upstream speeds and the time to cover 36 km each way.',
          steps: 'D = 15 + 3 = 18, U = 15 − 3 = 12 → downstream time = 36 / 18 = 2 h, upstream time = 36 / 12 = 3 h',
          a: 'D = 18 km/h, U = 12 km/h; 2 h down and 3 h up',
        },
        {
          q: 'A man rows 20 km/h downstream and 12 km/h upstream. Find his speed in still water and the speed of the stream.',
          steps: 'u = (20 + 12) / 2 = 16; v = (20 − 12) / 2 = 4',
          a: 'u = 16 km/h, v = 4 km/h',
        },
        {
          q: 'A boat takes thrice as long to go a distance upstream as downstream. If the stream flows at 5 km/h, find the boat’s speed in still water.',
          steps: 'n = 3 → u / v = (3 + 1) / (3 − 1) = 2 → u = 2 × 5 = 10. Check: D = 15, U = 5, ratio 3 ✓',
          a: '10 km/h',
        },
        {
          q: 'A boat’s speed in still water is 9 km/h and the stream speed is 3 km/h. It goes to a place and comes back in 4 hours. How far is the place?',
          steps: 'd = T(u² − v²) / (2u) = 4 × (81 − 9) / 18 = 4 × 72 / 18 = 16. Check: 16/12 + 16/6 = 4/3 + 8/3 = 4 ✓',
          a: '16 km',
        },
        {
          q: 'A man can row 7.5 km/h in still water. In a river flowing at 1.5 km/h it takes him 50 minutes to row to a place and back. How far is the place?',
          steps: 'T = 5/6 h, D = 9, U = 6 → d = T × D × U / (D + U) = (5/6) × 54 / 15 = 3. Check: 3/9 + 3/6 = 5/6 ✓',
          a: '3 km',
        },
        {
          q: 'A boat takes 3 hours more to go a certain distance upstream than downstream. Its still-water speed is 8 km/h and the stream speed is 2 km/h. Find the distance.',
          steps: 'd = t(u² − v²) / (2v) = 3 × (64 − 4) / 4 = 45. Check: 45/6 = 7.5 h, 45/10 = 4.5 h, difference 3 ✓',
          a: '45 km',
        },
        {
          q: 'A boat rows at 12 km/h in still water and the stream is 4 km/h. What is the average speed for a round trip?',
          steps: 'D = 16, U = 8 → 2DU / (D + U) = 2 × 16 × 8 / 24 = 256 / 24. Same as u − v²/u = 12 − 16/12 = 10 2/3',
          a: '32/3 ≈ 10.67 km/h',
        },
        {
          q: 'A boat takes 10 hours to go 30 km upstream and 44 km downstream, and 13 hours to go 40 km upstream and 55 km downstream. Find the speed of the boat in still water and the stream.',
          steps: 'Let x = 1/U, y = 1/D: 30x + 44y = 10 and 40x + 55y = 13. First × 4: 120x + 176y = 40; second × 3: 120x + 165y = 39 → 11y = 1 → D = 11 → 30x = 10 − 4 = 6 → U = 5. (HCF of 44, 55 is 11, the same D.) u = 8, v = 3',
          a: 'u = 8 km/h, v = 3 km/h',
        },
        {
          q: 'A boat passes a floating raft at point A, rows upstream for 20 minutes, turns and meets the raft 4 km downstream of A. Find the speed of the stream.',
          steps: 'Raft floated for 2 × 20 = 40 min = 2/3 h → v = d / (2t) = 4 / (2/3) = 6',
          a: '6 km/h',
        },
        {
          q: 'A swimmer’s speed in still water is 4 km/h and the river flows at 1 km/h. How long does he take to swim 15 km downstream and then 10 km upstream?',
          steps: 'D = 5, U = 3 → 15/5 + 10/3 = 3 + 3 1/3',
          a: '6 1/3 hours',
        },
      ],
    },
  ],
  practice: [
    { label: 'Boats & Streams game', to: '/maths/arithmetic/boats-streams' },
    { label: 'Time, Speed & Distance', to: '/maths/arithmetic/time-speed-distance' },
    { label: 'Ratio speed drills', to: '/speed-math/ratios' },
    { label: 'Quant Question Bank (filter by Boats & Streams)', to: '/quant/bank' },
  ],
}

export default doc
