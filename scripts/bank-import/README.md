# Exam question bank import

Builds `src/data/awareness-bank/banking/*.json` from the question-bank PDFs (Python 3 with PyMuPDF). Run in an empty work folder:

```
mkdir L
python -X utf8 <repo>/scripts/bank-import/lines.py "<folder with the PDFs>" L   # PDF -> text lines in reading order
python -X utf8 <repo>/scripts/bank-import/parse.py                              # L/ -> raw.json
python -X utf8 <repo>/scripts/bank-import/final.py <repo>/src/data/awareness-bank/banking
npm run verify:exam-bank
```

`final.py` merges duplicates, tags topics, turns the terminology PDF into questions, and holds every manual correction
(wrong answer keys, questions lost on pages where two columns overlap). A question's id is a hash of its text and answer, so
rewording one drops the favourite and learnt marks people have on it.

`src/data/awareness-bank/past-papers/*.json` is separate and not touched by these scripts: questions recalled by candidates from
SBI and IBPS PO / Clerk Mains papers (2016–2026), reworded and checked by hand. They have `src: "pyq"` and `exam` instead of `page`.
