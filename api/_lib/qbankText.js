// The text normalisation behind a question's duplicate-detection key, split out of qbankKey.js because it has no Node-only
// dependency: the browser needs exactly the same function (to tell, before asking the server, whether a practice question is
// already in the bank), and qbankKey.js imports node:crypto.

const SUPERSCRIPT_DIGITS = '⁰¹²³⁴⁵⁶⁷⁸⁹'

/**
 * "19²" becomes "19^2" BEFORE Unicode normalisation. Without this, normalisation turns the superscript into a plain digit
 * and "19²" would read as "192", which would make 19² + 4 and 192 + 4 look like the same question.
 */
export function explicitPowers(text) {
  return String(text).replace(/[⁰¹²³⁴-⁹]+/g, (run) => `^${[...run].map((c) => SUPERSCRIPT_DIGITS.indexOf(c)).join('')}`)
}

/**
 * Lower-case, unify look-alike symbols and quotes, and drop all whitespace. Commas, digits and operators are kept
 * on purpose: "2, 3, 5" and "23, 5" are different series, and "5 men" and "6 men" are different problems, so a loose
 * match would wrongly reject real questions. Anything fuzzier than this belongs to the near-duplicate check, which warns instead of blocking.
 */
export function normalizeText(text) {
  return explicitPowers(String(text ?? ''))
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[−–—]/g, '-')
    .replace(/[×✕⨯]/g, '*')
    .replace(/÷/g, '/')
    .replace(/[‘’‚′]/g, "'")
    .replace(/[“”„″]/g, '"')
    .replace(/\s+/g, '')
    .replace(/[.:;!?]+$/, '')
}
