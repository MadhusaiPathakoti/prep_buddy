/**
 * A mental-math trick for a DI question, chosen from what the question asks. The wording of the question decides it
 * (so it works for generated questions and for questions imported from PDFs alike); the first rule that fits wins,
 * so the specific ones come before the general ones.
 */

interface Rule {
  test: RegExp
  tip: string
}

const RULES: Rule[] = [
  {
    test: /^Quantity I:/i,
    tip: 'Work out each quantity only as far as you need to compare them: cancel common factors, compare fractions by cross-multiplying, and stop as soon as one side is clearly bigger. Equal values (option E) do come up, so check before you rule it out.',
  },
  {
    test: /probability.*at least one|at least one.*probability/i,
    tip: 'At least one = 1 − P(none). P(none) is usually a single fraction, far quicker than adding the separate cases.',
  },
  {
    test: /probability/i,
    tip: 'P = favourable ÷ total. Two balls at once: C(n, 2) = n(n − 1)/2 on top and bottom. One ball from each of two bags: multiply. A bag chosen at random: average the bags. Cancel before you multiply.',
  },
  {
    test: /central angle|angle|degree/i,
    tip: 'A full circle is 360°, so 1% = 3.6°. Angle ÷ 3.6 gives the percentage, and percentage × 3.6 gives the angle. For 10% think 36°, for 25% think 90°.',
  },
  {
    test: /per ?cent(age)? (more|less|higher|lower|greater|fewer|increase|decrease|growth|rise|fall|hike|drop)|(increase|decrease|growth|rise|fall|change|hike|drop) .*per ?cent|% (more|less|higher|lower)|more than .*(per ?cent|%)|less than .*(per ?cent|%)/i,
    tip: 'Change % = (difference ÷ the value you compare WITH) × 100. Find the difference first, then turn difference ÷ base into a familiar fraction: 1/8 = 12.5%, 1/6 = 16.67%, 1/3 = 33.33%, 1/9 = 11.11%.',
  },
  {
    test: /what (per ?cent|%)|is what per ?cent|per ?cent of|% of/i,
    tip: 'Write part ÷ whole as a fraction and cancel common factors before you multiply by 100. Know the fractions: 1/2 = 50%, 1/4 = 25%, 1/5 = 20%, 1/8 = 12.5%, 1/12 = 8.33%, 1/16 = 6.25%, 1/20 = 5%.',
  },
  {
    test: /ratio/i,
    tip: 'Write both values as a fraction and divide them by their common factor (try 5, 2, 10, then 3 and 7). Compare in simplest form, and check the order: "A to B" means A is the first number.',
  },
  {
    test: /average|mean/i,
    tip: 'Pick a round "guess" near the middle values, add up only the small gaps above and below it, then divide the total gap by the number of items and add it to the guess. This beats adding large numbers.',
  },
  {
    test: /difference between .*(total|sum|average)|(total|sum) .* difference|difference .* (total|sum)/i,
    tip: 'Do not add two long lists and subtract: subtract matching items first (item by item) and add the small differences, so you never carry big numbers.',
  },
  {
    test: /maximum|minimum|highest|lowest|largest|smallest|greatest|least|in which (year|month|city|company|class|state|branch|shop|team|week)/i,
    tip: 'Scan once and keep only the best candidate in mind; eyeball the chart/table and compare the top two or three, ignore the rest. Compute exact values only for those few.',
  },
  {
    test: /total|sum of|together|combined|altogether/i,
    tip: 'Group the numbers into round tens or hundreds (e.g. 38 + 62 + 45 + 55) and add the pairs that make round numbers first. Add left-to-right: hundreds, then tens, then ones.',
  },
  {
    test: /difference|how many more|how much more|how many less|exceed|more than|less than/i,
    tip: 'Subtract after rounding both numbers to the nearest 10 or 100, then correct for what you rounded. Always subtract the smaller from the larger when only the gap is asked.',
  },
  {
    test: /only|neither|both|exactly one|at least|none of|venn/i,
    tip: 'Use the Venn rule: Only A = A − (A and B); either = A + B − both; neither = total − either. Draw the two or three circles and fill the overlap first, then work outwards.',
  },
  {
    test: /after|if .* (increase|decrease|add|sold|reduce)|will be|would be|new /i,
    tip: 'Convert the change into a multiplier: +20% = × 1.2 = × 6/5, −25% = × 3/4. Multiply once instead of calculating the extra amount and adding.',
  },
  {
    test: /profit|loss|cost|price|revenue|income|expenditure|expense|earn|amount/i,
    tip: 'Find the unit values first (price per unit, rate per item), then multiply by quantity. Keep Rs. in the same unit throughout: convert lakhs/thousands once at the start.',
  },
  {
    test: /rate|speed|per (hour|day|week|month|year)|per unit/i,
    tip: 'Write the quantity per unit first (per hour, per day), then scale up. Cancel before you multiply.',
  },
]

const FALLBACK =
  'Read the data once, note only the cells the question needs, and cancel or round before you calculate. Eliminate options that are clearly too large or too small first.'

/** The trick that fits a question. */
export function shortcutFor(stem: string): string {
  for (const r of RULES) if (r.test.test(stem)) return r.tip
  return FALLBACK
}

/** General approach for the whole set, shown above the worked questions in the review. */
export const SET_STRATEGY: Record<string, string> = {
  pie: 'Pie chart: read each share as a % of the total and turn it into a fraction. Numbers = share × total ÷ 100; angles = share × 3.6. Do the whole table of values once, then answer all five questions from it.',
  line: 'Line graph: read the plotted values for the lines and points the questions use, ignore the rest. Differences between lines are the gaps between points; percentage change compares two points on ONE line.',
  bar: 'Bar graph: note the unit on the axis (and whether bars are stacked, grouped or double). Read exact values from the bar tops and write the few you need as a small table.',
  table: 'Table: look for missing cells or totals first and fill them. Row totals and column totals often unlock several questions at once.',
  caselet: 'Caselet: convert every sentence into a number or a ratio, then fill a small grid (rows × columns) or draw the Venn circles. Check that the cells add up to the total before using it.',
  venn: 'Overlapping groups: write the given numbers on the regions of a Venn diagram (start from the overlap and the "only" regions), then use Total = Only A + Only B + Both + Neither. Exactly one = Only A + Only B; at least one = Total − Neither.',
  probability: 'Probability DI: first complete the table of balls in every bag (in Mains, green = P(green) × total and blue = total − red − green). Then each question is favourable ÷ total: C(n, 2) for two balls at once, a product for one ball from each bag, an average for a bag chosen at random, and 1 − P(none) for "at least one".',
  comparison: 'Data comparison: compute both quantities from the table, keeping them as fractions until the end. Values read from data are single numbers, so the answer is I > II (A), II > I (C) or equal (E).',
  missing: 'Missing data: every "?" sits in a row or column that has a total, so it equals total − the other values. Fill all the blanks first (the completed table is shown below), then answer from the full table.',
  radar: 'Radar chart: each axis is one category and each ring a value, so read the point where the line crosses an axis. Treat it like a bar graph: write the few values the questions need and ignore the rest.',
  mixed: 'Mixed data: decide which chart or table each question uses, and combine only those figures. Note the units of each source and convert before you compare.',
}
