# Writing Quant Previous Year Questions

Raw files live in `scripts/quant-pyq/raw/`, named `<exam>.<stage>.json` (e.g. `sbi-po.prelims.json`, `sbi-po.mains.json`).
Exam ids: `sbi-po`, `sbi-clerk`, `ibps-po`, `ibps-clerk`, `rrb-po`, `rrb-clerk`.
Each file is a JSON array of questions. Run `npx tsx scripts/quant-pyq/build.ts --dry` from the repo root to check them;
every problem it prints must be fixed (it leaves such questions out).

## What the bank is

Quant / Data Analysis questions as asked in the previous years' papers of that exam, as recalled by candidates
(memory-based papers). Write each question the way it was reported for that paper — same topic, pattern, numbers and
difficulty, as best you know them — **in your own words**; do not copy text from coaching websites or PDFs. Tag it with
the paper (stage, year, and shift/sitting if you know it). Cover the years 2016 to 2025, and the whole spread of the
paper's quant section for each year (calculation questions, series, quadratics, DI sets, arithmetic word problems,
quantity comparison / data sufficiency for mains-level papers). Never repeat a question, even with changed numbers.

## Fields

```json
{
  "stage": "prelims",                // or "mains"
  "year": 2019,
  "shift": "Shift 2",                // optional: "Shift 1", "Nov 2023", "20 Aug" ... only if known
  "topic": "si-ci",                  // one of the ids below
  "set": "di1",                      // optional: same value on every question of one DI / caselet set (unique within the year)
  "passage": "…",                    // optional: caselet text, repeated on every question of the set
  "table": {"caption": "Number of …", "head": ["Year", "A", "B"], "rows": [["2015", 120, 140]]},  // optional, DI data
  "q": "Question text. Use \n between lines; quadratic pairs as \"I. x² − 7x + 12 = 0\\nII. y² − 9y + 20 = 0\".",
  "options": ["₹ 1600", "₹ 1680", "₹ 1720", "₹ 1640", "₹ 1760"],
  "answer": 1,                       // 0-based index of the right option
  "solution": "Step-by-step, one step per line.\n• bullet lines start with \"• \"\nShortcut: a line starting with Shortcut: is shown highlighted",
  "check": "8000*(1.1**2-1)"         // see below
}
```

Topic ids: `simplification`, `approximation`, `missing-series`, `wrong-series`, `quadratic`, `quantity-comparison`,
`data-sufficiency`, `di` (table / bar / line / pie data given as a table), `caselet`, `number-system`, `percentage`,
`profit-loss`, `si-ci`, `ratio` (incl. partnership), `average-age`, `time-work` (incl. pipes), `speed-distance` (incl.
trains, boats), `mixture`, `mensuration`, `probability`, `pnc`.

Options: 5 for SBI / IBPS / RRB papers. Spread the right answer over all five positions. Write units in the options the
way the paper does (₹ 1680, 45 km/hr, 12 days, 37.5%). Put plain numbers or "₹ n", "n%", "n km/hr", "n days" etc. so the
checker can read them; fractions like "3/4" are fine. "None of these" / "Cannot be determined" are allowed.

DI: give the chart's data as a `table` (say in the caption what the chart showed, e.g. "Bar graph: …"). A DI set is
usually 5 questions (prelims) or 5–6 (mains), each a separate entry with the same `set`, `table` and/or `passage`.

## The check expression (required)

`check` is a JavaScript expression that **computes** the right answer from the question's data, independently of the
options. The build evaluates it and refuses the question unless the result equals the marked option (numbers within
0.5%, text exactly after lower-casing and trimming) and equals no other option. This is how wrong answer keys are
caught, so never just write the answer as a literal when it can be computed. Available helpers:

- `roots(a, b, c)` → real roots of ax² + bx + c = 0, as an array
- `rel(xValues, yValues)` → the standard quadratic option text, one of
  `"x > y"`, `"x < y"`, `"x ≥ y"`, `"x ≤ y"`, `"x = y or relationship cannot be established"` — use these exact five
  option texts for quadratic questions, e.g. `rel(roots(1,-7,12), roots(1,-9,20))`
- `qc(quantityI, quantityII)` → the standard quantity-comparison option text, one of `"Quantity I > Quantity II"`,
  `"Quantity I < Quantity II"`, `"Quantity I ≥ Quantity II"`, `"Quantity I ≤ Quantity II"`,
  `"Quantity I = Quantity II or relation cannot be established"` (each argument a number or an array of possible values)
- `nCr(n, r)`, `fact(n)`
- plain JS: `Math.*`, `**`, arrow functions in an IIFE `(() => { … return x })()` for longer work

Approximation questions: the check computes the exact value and returns the option nearest to it, e.g.
`(() => { const v = 24.98*15.02 + 3.01**3; const o=[350,402,429,360,450]; return o.reduce((a,b)=>Math.abs(b-v)<Math.abs(a-v)?b:a) })()`
(make sure the nearest option is clearly the intended one).
Series: compute the missing term from the rule. Wrong-number series: compute the correct term at each position and return
the given number that differs. Data sufficiency: the result is text (e.g. "The data in statement I alone are sufficient
to answer the question"); write the five standard DS options the same way in every DS question and make the check
compute the answer where possible (e.g. decide from whether each statement alone gives a unique value).

Write correct, exam-realistic mathematics: numbers that work out cleanly the way exam setters choose them, solutions that
show the fast method an aspirant would use. Double-check every DI calculation against the table.
