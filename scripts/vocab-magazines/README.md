# Vocabulary magazines -> bank data

`src/data/magazineWords.ts`, `idiomsMagazine.ts`, `oneWordMagazine.ts` and `phrasalVerbsMagazine.ts` were produced once (24 December 2026)
from five "English with Nimisha Bansal" PDFs: the last-6-months and last-3-months vocabulary magazines, the Drona October and weekly
(26-31 October) magazines, and the Vijeta October magazine. They are committed, so nothing here needs re-running.

- The word magazines give the word, meaning, three synonyms, three antonyms and an example. The same word in several magazines became one
  entry: meaning and example from the most recent one, synonyms and antonyms combined (at most six each). Hindi and respellings were ignored.
- From Vijeta: its Vocabulary, Idioms, Phrasal Verbs and One Word Substitutes sections. For one-word substitutes the other options are
  used too, since the solutions define each of them. The hints and both example sentences of these three banks were written for the app.
- Part of speech, difficulty (from word frequency) and the hint (nearest synonyms and an antonym) of the words are not in the PDFs; they were added.
- `magazineWords.ts` feeds two banks: Vocabulary and Synonyms & Antonyms. Each skips the words it already had.
- Duplicates: a term already in a bundled bank is skipped, as is another form or spelling of the same word (Thwarted / Thwart,
  Gruelling / Grueling, "Keep her fingers crossed" / "Cross your fingers"). The live shared banks held no visitor-added entries on that date.
- Left out: "Fag", "Niggard" and "Zoophile" (not school-safe). Corrected: Blasé, Unheeded, Rebarbative and Co-opted (misprinted or cut off).
- `npm run verify:bank-study` checks the bundled data.
