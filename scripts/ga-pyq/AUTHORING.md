# Writing General Awareness Previous Year Questions

Raw files live in `scripts/ga-pyq/raw/<exam>.json`, one per exam:
`sbi-po`, `sbi-clerk`, `ibps-po`, `ibps-clerk`, `rrb-po`, `rrb-clerk`. Each is a JSON array, one question per line.
Check them with `npx tsx scripts/ga-pyq/build.ts --dry` from the repo root; every line under "Problems" must be fixed.

## What the bank is

General Awareness / Banking Awareness / Current Affairs / Financial Awareness questions as asked in the **Mains** papers of
that exam (Prelims of these six exams have no GA section), as recalled by candidates (memory-based papers). Write each
question the way it was reported for that paper — same fact asked, same kind of options — **in your own words**; never copy
text from coaching websites or PDFs. Tag it with the year the paper was held (and the month as `shift` when the exam had
two sittings in a year or the month is known and useful, e.g. "Jan", "Nov").

Cover the papers from 2016 to 2026 and the paper's spread: banking & RBI (rates, committees, acts, terms, payment
systems), financial bodies, government schemes, budget/economy, the current affairs of the 4–6 months before the paper
(appointments, awards, sports, summits, defence exercises, reports and indices), and static GK (headquarters, capitals and
currencies, national parks, dams, folk dances, stadiums) — RRB and Clerk papers have more static GK.

**Accuracy matters more than volume.** Include a question only if you are sure of the answer *as it stood on the date of
that paper*. If a fact changes over time (who holds an office, a policy rate, a rank in an index, a record), write the
question so it is still right — "As at the paper (Oct 2019), …" is not needed in the text, put `"asOf": "Oct 2019"`
instead — and make the explanation say what was true then. Leave out anything you cannot pin down.
Never repeat a question already in the file for the same exam (same fact asked), even reworded.

## Fields

```json
{"stage": "mains", "year": 2019, "shift": "Nov", "topic": "rbi",
 "q": "Question text (use \n between numbered statements).",
 "options": ["…", "…", "…", "…", "…"], "answer": 2,
 "explain": "Why the answer is right, 1–3 short sentences, with one extra related fact worth remembering.",
 "asOf": "Oct 2019"}
```

- `stage` is always `"mains"`; `year` an integer 2016–2026; `shift` optional, at most 16 characters.
- `topic`: one of `rbi`, `banks`, `digital`, `markets`, `insurance`, `terms`, `intlfin`, `schemes`, `economy`,
  `appointments`, `awards`, `sports`, `defence`, `science`, `environment`, `national`, `world`, `static`.
- `options`: 5 (as in these papers; 4 only if the paper had 4), all different, plausible distractors of the same kind.
  Spread the right answer over all positions. "None of these" / "All of the above" only when the paper used them.
- `answer`: 0-based index of the right option.
- `explain`: plain sentences; bullet lines start with "• ".
- `asOf`: only for time-sensitive facts.

## How a key is checked

The build publishes a question only after a second, blind answering agrees with its key (see `build.ts`). A question whose
answer is ambiguous, disputed, or depends on an unstated date will fail that check — make it unambiguous.
