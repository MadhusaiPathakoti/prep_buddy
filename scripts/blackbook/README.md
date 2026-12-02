# Blackbook pages -> bank data

`src/data/idiomsBlackbook.ts`, `oneWordBlackbook.ts`, `phrasalVerbsBlackbook.ts` and `wordBankBlackbook.ts` were produced once from
photographed pages of the "Blackbook of English Vocabulary" (idioms, one-word substitutions, 1000 phrasal verbs, synonyms & antonyms).
They are committed, so nothing here needs re-running.

- The pages are scans with no text layer, so each page was read from its image (a machine OCR text was used only as a reading aid).
  Hindi translations, hand-written marks and `#R` counts were ignored.
- Per entry: the book's term/meaning (tidied), a difficulty, a short memory hint and **two** example sentences (synonym entries:
  the book's synonym/antonym lists and one example). Entries that are slurs or not school-safe were left out.
- The result was merged into the app with these rules: an entry already in the bundled bank is skipped (matched on the term, ignoring
  a leading "a / an / the / to" and punctuation; One Word Substitution matches on the answer word), repeats between pages are dropped,
  ids are slugs of the term, and `createdAt` is the import date so the quiz's Freshness filter can pick the batch out.
- The 150 + 150 + 150 hand-written entries that were already in the Idioms / One Word / Phrasal Verbs banks received a second example
  (`example2`); the Synonyms/Antonyms bank keeps one example per word.
- `npm run verify:bank-study` checks the bundled data (fields, size limits, ids, duplicates, two distinct examples, no hint that
  contains its own answer) and the study logic.
