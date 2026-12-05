import type { StudyDoc } from '../../types'

const doc: StudyDoc = {
  id: 'clock',
  title: 'Clocks',
  summary:
    'Hand speeds, the angle formula, exact times for overlaps, straight lines and right angles, mirror and water images, and fast, slow and faulty clocks.',
  blocks: [
    { t: 'heading', text: 'Basic clock dial mechanics' },
    {
      t: 'formulas',
      rows: [
        { name: 'Whole dial', formula: '360° = 60 minute spaces' },
        { name: '1 minute space', formula: '360° / 60 = 6°' },
        { name: '1 hour space (between two consecutive numbers)', formula: '360° / 12 = 30°  (= 5 minute spaces)' },
      ],
    },
    {
      t: 'formulas',
      title: 'Hand speeds',
      rows: [
        { name: 'Minute hand (MH)', formula: '360° in 60 min  ⟹  6° per minute' },
        { name: 'Hour hand (HH)', formula: '30° in 60 min  ⟹  0.5° per minute = (1/2)° per minute' },
        {
          name: 'Relative speed',
          formula: 'MH gains on HH at 6° − 0.5° = 5.5° per minute = (11/2)° per minute',
          note: 'In spaces: MH gains 55 minute spaces on HH every 60 minutes, i.e. 55/60 = 11/12 space per minute',
        },
      ],
    },
    { t: 'heading', text: 'Angle between the hands' },
    {
      t: 'formulas',
      title: 'Angle at time H : M',
      rows: [
        { name: 'Angle', formula: 'θ = | 30H − (11/2) × M |', note: 'H is the hour (0 to 11), M the minutes' },
        {
          name: 'Reflex and interior angle',
          formula: 'If θ > 180°, the interior angle = 360° − θ',
          note: 'The angle between the hands is quoted as the smaller one unless the question says reflex',
        },
      ],
    },
    {
      t: 'table',
      title: 'Quick reference: angle at whole hours (H : 00)',
      head: ['Time', '12:00', '1:00', '2:00', '3:00', '4:00', '5:00', '6:00', '7:00', '8:00', '9:00', '10:00', '11:00'],
      rows: [['Smaller angle', '0°', '30°', '60°', '90°', '120°', '150°', '180°', '150°', '120°', '90°', '60°', '30°']],
    },
    { t: 'heading', text: 'Exact time between hour H and (H + 1) for a given angle' },
    {
      t: 'formulas',
      title: 'Minutes past H',
      rows: [
        {
          name: 'Given angle θ',
          formula: 'M = (2/11) × (30H ± θ)',
          note: 'Take + or − so that M lies between 0 and 60. Both answers are valid when both lie in range',
        },
        {
          name: 'Coincide / overlap (θ = 0°)',
          formula: 'M = (2/11) × 30H = 60H / 11 = 5 5/11 × H minutes',
        },
        {
          name: 'Opposite / straight line (θ = 180°)',
          formula: 'M = (2/11) × (30H ± 180)',
          note: 'Use + 180 if H < 6; use − 180 if H ≥ 6',
        },
        {
          name: 'Right angle (θ = 90°)',
          formula: 'M₁ = (2/11) × (30H − 90),  M₂ = (2/11) × (30H + 90)',
          note: 'Occurs twice in most hours. Between 2 and 4 and between 8 and 10 it happens only 3 times in the 2 hours',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Where the formula comes from',
      text: 'At H : 00 the hour hand is 30H degrees ahead of the minute hand. The minute hand closes this gap at 5.5° per minute, so it needs 30H / 5.5 = 60H / 11 minutes to overlap. For any angle θ, add or remove θ from the gap and divide by 5.5, which is the (2/11)(30H ± θ) form.',
    },
    {
      t: 'table',
      title: 'Frequency of alignments (must-memorise)',
      head: ['Position / angle', 'In 1 hour', 'In 12 hours', 'In 24 hours', 'Drop / exception'],
      rows: [
        ['Coincide (0°)', '1 time', '11 times', '22 times', 'Common overlap at 12:00 between 11 and 1'],
        ['Opposite (180°)', '1 time', '11 times', '22 times', 'Common straight line at 6:00 between 5 and 7'],
        ['Straight line (0° or 180°)', '2 times', '22 times', '44 times', 'Combination of 0° and 180°'],
        ['Right angle (90°)', '2 times', '22 times', '44 times', 'Only 3 times each between 2 and 4 and between 8 and 10'],
      ],
    },
    {
      t: 'callout',
      kind: 'trap',
      title: 'Coincide and 180° happen 11 times in 12 hours, not 12',
      text: 'The overlap between 11 and 1 is one single event at 12:00, and the opposite position between 5 and 7 is one single event at 6:00. That is why the count drops from 12 to 11. Right angles are 22 in 12 hours (not 24) for a similar reason.',
    },
    { t: 'heading', text: 'Reflections: mirror and water images' },
    {
      t: 'formulas',
      title: 'Mirror image (vertical mirror)',
      rows: [
        {
          name: 'Times from 1:00 to 11:00',
          formula: 'Mirror time = 11 : 60 − given time',
        },
        {
          name: 'Times between 11:00 and 1:00',
          formula: 'Mirror time = 23 : 60 − given time',
        },
      ],
    },
    {
      t: 'formulas',
      title: 'Water image (horizontal mirror)',
      rows: [
        { name: 'If minutes ≤ 30', formula: 'Water time = 18 : 30 − given time  (or 6 : 30 − given time)' },
        {
          name: 'If minutes > 30',
          formula: 'Borrow 1 hour (60 min): water time = 17 : 90 − given time',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'note',
      title: 'Convention for water images',
      text: 'A true reflection about the 3-9 line fixes the minute-hand position exactly, but the hour hand only approximately. The 18 : 30 rule is the usual exam convention and matches the minute-hand reading. Subtract and reduce the result to a 12-hour clock.',
    },
    { t: 'heading', text: 'Faulty, slow and fast clocks' },
    {
      t: 'formulas',
      title: 'Overlap interval',
      rows: [
        {
          name: 'Natural overlap interval',
          formula: 'T_ideal = (60 × 12) / 11 = 720/11 = 65 5/11 minutes',
          note: 'In a correct clock the hands coincide every 65 5/11 minutes',
        },
        {
          name: 'If the hands of a faulty clock coincide every M minutes',
          formula: 'Gain or loss per M minutes = (65 5/11 − M) minutes',
        },
        {
          name: 'Total error in T hours',
          formula: 'Error = ((65 5/11 − M) / M) × T × 60 minutes',
        },
        { name: 'M < 65 5/11', formula: 'Clock gains time (fast)' },
        { name: 'M > 65 5/11', formula: 'Clock loses time (slow)' },
      ],
    },
    {
      t: 'formulas',
      title: 'Clock gaining or losing at a uniform rate',
      rows: [
        {
          name: 'x minutes slow at T₁ and y minutes fast at T₂',
          formula: 'Time elapsed = H hours;  total variation corrected = (x + y) minutes',
        },
        {
          name: 'Time taken to show the correct time',
          formula: 'Time = (x / (x + y)) × H hours  after T₁',
          note: 'Add this duration to T₁ to get the exact moment the clock showed the correct time',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Treat it as a proportion',
      text: 'A faulty clock moves from x minutes slow to y minutes fast, a change of x + y, at a constant rate. It is exactly right when x of that (x + y) total change is done, so the fraction of time elapsed is x/(x + y).',
    },
    { t: 'heading', text: 'Worked examples' },
    {
      t: 'examples',
      items: [
        {
          q: 'Find the angle between the hands at 3 : 40.',
          steps: 'θ = |30 × 3 − 5.5 × 40| = |90 − 220| = 130',
          a: '130°',
        },
        {
          q: 'Find the angle between the hands at 7 : 20.',
          steps: 'θ = |30 × 7 − 5.5 × 20| = |210 − 110|',
          a: '100°',
        },
        {
          q: 'Find the angle between the hands at 10 : 10.',
          steps: 'θ = |300 − 5.5 × 10| = 245, which is > 180 → interior angle = 360 − 245',
          a: '115°',
        },
        {
          q: 'Find the angle between the hands at 4 : 15.',
          steps: 'θ = |120 − 5.5 × 15| = |120 − 82.5|',
          a: '37.5°',
        },
        {
          q: 'At what time between 4 and 5 do the hands coincide?',
          steps: 'M = 60H/11 = 240/11 = 21 9/11',
          a: '4 : 21 9/11',
        },
        {
          q: 'At what time between 7 and 8 are the hands opposite each other?',
          steps: 'H = 7 ≥ 6 → use − 180: M = (2/11)(210 − 180) = 60/11 = 5 5/11',
          a: '7 : 05 5/11',
        },
        {
          q: 'At what time between 3 and 4 are the hands in a straight line?',
          steps: 'H = 3 < 6 → use + 180: M = (2/11)(90 + 180) = 540/11 = 49 1/11',
          a: '3 : 49 1/11',
        },
        {
          q: 'At what times between 5 and 6 are the hands at right angles?',
          steps: 'M₁ = (2/11)(150 − 90) = 120/11 = 10 10/11 → M₂ = (2/11)(150 + 90) = 480/11 = 43 7/11',
          a: '5 : 10 10/11 and 5 : 43 7/11',
        },
        {
          q: 'At what times between 8 and 9 are the hands 60° apart?',
          steps: 'M = (2/11)(240 − 60) = 360/11 = 32 8/11 → M = (2/11)(240 + 60) = 600/11 = 54 6/11',
          a: '8 : 32 8/11 and 8 : 54 6/11',
        },
        {
          q: 'How many times do the hands coincide, and how many times do they make a right angle, in a day (24 hours)?',
          steps: 'Coincide: 11 per 12 hours → 22. Right angle: 22 per 12 hours → 44',
          a: '22 coincidences; 44 right angles',
        },
        {
          q: 'What is the mirror image of 4 : 25? What is the mirror image of 12 : 20?',
          steps: '4 : 25 is between 1 and 11 → 11 : 60 − 4 : 25 = 7 : 35. 12 : 20 is between 11 and 1 → 23 : 60 − 12 : 20 = 11 : 40',
          a: '7 : 35 and 11 : 40',
        },
        {
          q: 'What is the water image of 4 : 35? What is the water image of 3 : 10?',
          steps: '4 : 35 has minutes > 30 → 17 : 90 − 4 : 35 = 13 : 55 = 1 : 55. 3 : 10 has minutes ≤ 30 → 18 : 30 − 3 : 10 = 15 : 20 = 3 : 20',
          a: '1 : 55 and 3 : 20',
        },
        {
          q: 'The hands of a clock coincide every 64 minutes. How much time does the clock gain or lose in a day?',
          steps: '64 < 65 5/11, so it gains → (720/11 − 64)/64 × 24 × 60 = (16/11)/64 × 1440 = 360/11',
          a: 'Gains 32 8/11 minutes per day',
        },
        {
          q: 'The hands of a clock coincide every 66 minutes. How much does it lose in 24 hours?',
          steps: '66 > 65 5/11, so it loses → (66 − 720/11)/66 × 1440 = (6/11)/66 × 1440 = 1440/121',
          a: 'Loses 11 109/121 minutes per day',
        },
        {
          q: 'A clock is 6 minutes slow at 7 a.m. and 4 minutes fast at 1 p.m. the same day. When did it show the correct time?',
          steps: 'H = 6 hours, x = 6, y = 4 → time = (6/(6 + 4)) × 6 = 3.6 hours = 3 h 36 min after 7 a.m.',
          a: '10 : 36 a.m.',
        },
      ],
    },
  ],
  practice: [
    { label: 'Percentage ↔ Degree (angles on the dial)', to: '/quant/percent-degree' },
    { label: 'Quant Question Bank: filter by Clocks', to: '/quant/bank' },
  ],
}

export default doc
