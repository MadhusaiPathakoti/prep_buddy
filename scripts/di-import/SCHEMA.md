# DI bank import — shared output format

Every importer writes ONE file `public/di-bank/sets/<source>.json` (a JSON array of sets) and its images under
`public/di-bank/img/<source>/` (all of `public/di-bank/` is git-ignored: the source PDFs are third-party paid material).
Importer scripts go in `scripts/di-import/<source>.py` (no copyrighted text inside the scripts themselves).

```jsonc
{
  "id": "a253-012",                // "<source>-<set number, 3 digits>"
  "source": "a253",                // a253 | rrb50 | c31 | rrb126
  "sourceLabel": "253 Pre DIs (SBI & IBPS PO Prelims)",
  "n": 12,                         // set number within the source, 1-based, in document order
  "title": "Set 12",
  "examType": "PO",                // PO | Clerk | RRB
  "tags": ["pie", "table", "mixed"],
  "directions": "English text of the set's data/paragraph, no Hindi. '' if the data is only in the image.",
  "images": ["a253/012-s1.webp"],  // the stimulus as it appeared in the PDF (chart, table, caselet paragraph...), paths relative to public/di-bank/img/. Together with `directions` the candidate must be able to answer every question.
  "workings": ["a253/012-w1.webp"],// OPTIONAL: images of a derived/completed table or chart worked out in the solutions (omit if none)
  "questions": [
    {
      "stem": "English question text only (no Hindi), no leading number",
      "options": ["A text", "B text", "C text", "D text", "E text"],   // exactly 5, without "(A)" prefixes; "None of these" kept as written
      "answer": 2,                  // 0-based index of the correct option
      "solution": "Plain-text working copied/OCR'd from the PDF (English only); '' if none",
      "trust": "key"                // key = answer key / worked solution in the PDF; solved = you solved it and the result matched exactly one option; unverified = unsure
    }
  ]
}
```

## Tags (use these exact ids; a set may carry several)
- `pie` pie chart (also "percentage distribution" circle charts), `bar` bar graph (simple, double, stacked, multiple), `line` line graph,
  `table` a table of data, `caselet` data given only in a paragraph (includes Venn-style / "ratio of boys to girls" paragraphs).
- add `mixed` when two or more of pie/bar/line/table appear together (keep the individual tags too).
A set with a paragraph AND a table is `["table"]`; a paragraph-only set is `["caselet"]`.

## Rules
- English only: drop every Hindi line/word. Fix obvious OCR slips (0/O, l/1, ₹ shown as "Rs.", "%" lost, "−" signs).
- Images: WebP (Pillow), at most 900 px wide, quality ~75, crop tight to the content, no site watermarks/banners/footers/page headers
  (crop them out). One image per visual block; order = reading order.
- Keep set order = document order. Skip a set only if you truly cannot reconstruct it, and list skipped ids in your report.
- Validate before finishing: every question has 5 non-empty options, 0 <= answer <= 4, every set has >= 1 question and (images or directions).
- Do NOT git add / commit / push anything. Do not edit files under `src/`.
