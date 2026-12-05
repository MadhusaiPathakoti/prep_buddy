import type { StudyDoc } from '../../types'

const doc: StudyDoc = {
  id: 'statement-conclusions',
  title: 'Statement & Conclusions',
  summary:
    'Inequality chains such as F > R ≥ T = E > W ≤ Q, or "broken" statements in separate clauses, followed by two conclusions. You decide which definitely follow, using transitivity and the peak and valley rules.',
  practice: [{ label: 'Play Statement & Conclusions', to: '/reasoning/statement-conclusions' }],
  blocks: [
    { t: 'heading', text: 'How the game works' },
    {
      t: 'bullets',
      title: 'What you are shown',
      items: [
        'A **statement**: either one chain of letters linked by > , ≥ , = , ≤ , < (for example F > R ≥ T = E > W ≤ Q), or a **broken statement** of several clauses that share a linking letter (for example L ≤ M < N; O ≥ P = N). About two-thirds of the questions are broken statements, and you must splice the clauses into one chain yourself.',
        'Two **conclusions**, each comparing two letters of the statement, e.g. I. F > W and II. T ≥ Q.',
        'The same five answers every time: (a) only conclusion I follows, (b) only conclusion II follows, (c) either I or II follows, (d) neither follows, (e) both follow. Across a session each of the five is the right answer about equally often, so do not expect "neither" to be the usual one.',
        'After you answer, the explanation gives the relation the chain really gives for each pair and the verdict. **Follow the statements** is a step-by-step animation on the statements as they were written: a button for each conclusion walks from its first letter to its last, one link at a time, moving into the next clause at shared letters and turning red where the walk is blocked; the Answer button shows the final verdict.',
      ],
    },
    {
      t: 'bullets',
      title: 'Settings',
      items: [
        '**Easy:** a chain of 3 or 4 letters, or two broken clauses of 3 letters each.',
        '**Medium:** a chain of 5 to 7 letters, or three broken clauses of 3 or 4 letters.',
        '**Hard:** a chain of 8 to 10 letters, or four broken clauses of 4 or 5 letters.',
        '**Mixed** picks a level separately for every question. Number of questions: 3, 5, 8, 10, 15, 20 or 30.',
      ],
    },

    { t: 'heading', text: 'Shortcuts & tips' },
    {
      t: 'bullets',
      title: 'The golden rule',
      items: [
        'A conclusion follows only if it is **certainly** true. Between the two letters, the chain must point **one way all along** (all links "bigger on the left", or all "smaller on the left"). Equals signs are neutral and fit with either direction.',
        'If the links between the two letters point **both ways** (a "peak" like A ≤ B ≥ C, or a "valley" like A ≥ B ≤ C), nothing certain can be said about A and C: **no conclusion follows**, whatever symbol it uses.',
        'The letters outside the stretch between the two letters do not matter. Only look at the links between them.',
      ],
    },
    {
      t: 'table',
      title: 'Joining two links (same direction)',
      head: ['First link', 'Second link', 'Result'],
      rows: [
        ['>', '> or ≥ or =', '>'],
        ['≥', '≥ or =', '≥'],
        ['≥', '>', '>'],
        ['=', '=', '='],
        ['=', '> or ≥ or < or ≤', 'The symbol of the other link'],
        ['<', '< or ≤ or =', '<'],
        ['≤', '≤ or =', '≤'],
        ['≤', '<', '<'],
        ['> or ≥', '< or ≤', 'No relation: the chain turns around'],
      ],
      note: 'Rule of thumb for a one-way stretch: if any link is strict (> or <), the result is strict; if there is no strict link but at least one ≥ or ≤, the result is ≥ or ≤; if every link is =, the result is =.',
    },
    {
      t: 'table',
      title: 'What follows from what the chain gives',
      head: ['The chain gives X ? Y', 'These conclusions follow', 'These do not'],
      rows: [
        ['X > Y', 'X > Y, X ≥ Y', 'X = Y, X < Y, X ≤ Y'],
        ['X ≥ Y', 'X ≥ Y only', 'X > Y, X = Y, X < Y, X ≤ Y'],
        ['X = Y', 'X = Y, X ≥ Y, X ≤ Y', 'X > Y, X < Y'],
        ['X ≤ Y', 'X ≤ Y only', 'X < Y, X = Y, X > Y, X ≥ Y'],
        ['X < Y', 'X < Y, X ≤ Y', 'X = Y, X > Y, X ≥ Y'],
        ['no relation (peak or valley)', 'none', 'every conclusion'],
      ],
      note: 'A strict conclusion (> or <) needs a strict chain. A ≥ or ≤ conclusion is weaker, so a strict or an equal chain also satisfies it.',
    },
    {
      t: 'bullets',
      title: 'Broken statements: splice before you read',
      items: [
        'The clauses share one linking letter each (N in "L ≤ M < N; O ≥ P = N"). Start from the first clause and, at each shared letter, attach the next clause **reversed with every symbol flipped** if the shared letter is at its end.',
        'Example: "O ≥ P = N" is read from N as "N = P ≤ O". Then "L ≤ M < N; O ≥ P = N" becomes L ≤ M < N = P ≤ O.',
        'Flip rule: > becomes <, ≥ becomes ≤, < becomes >, ≤ becomes ≥, and = stays =. Write the full chain once; do not try to hold two clauses in your head.',
        'If the shared letter is at the start of the next clause, attach the clause as written. In this game each clause after the first ends with the letter the chain so far ends with, so you reverse and flip each one and add it on at the end.',
      ],
    },
    {
      t: 'bullets',
      title: 'The "either I or II" answer',
      items: [
        'Choose it only when **neither conclusion follows on its own** and the two conclusions are about the **same two letters**.',
        'Between them the two conclusions must cover every case the chain still allows. The classic pairs are **> and =** when the chain gives ≥, and **< and =** when it gives ≤.',
        'When the chain gives nothing about the pair (peak or valley), pairs such as **≥ with <**, or **≤ with >**, also cover every case, because X > Y, X = Y or X < Y is always true.',
        'If the conclusions are about different pairs of letters, "either" is never the answer.',
      ],
    },
    {
      t: 'bullets',
      title: 'A 20-second routine',
      items: [
        'Write the whole chain on paper (splice broken statements first).',
        'For conclusion I: mark the two letters, look only at the links between them. One way? Name the combined symbol. Both ways? It fails.',
        'Compare with the table: does the conclusion\'s symbol follow from the combined one? Repeat for II.',
        'Only if both fail, and they speak of the same pair, test whether they together cover all cases: then it is "either".',
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Exam note: coded symbols',
      text: 'In the real exam the symbols are often replaced by codes (for example "A # B" meaning "A is greater than B"). Decode every code into > , ≥ , = , ≤ , < first, then apply exactly the rules above; this game uses the plain symbols so you can practise the rules.',
    },
    {
      t: 'callout',
      kind: 'trap',
      title: 'Three traps',
      text: '(1) A peak or valley between the two letters: A ≥ B < C tells you nothing about A and C. (2) Strictness: from X ≥ Y you cannot say X > Y or X = Y, only X ≥ Y. (3) Forgetting to flip the symbols when you reverse a clause of a broken statement.',
    },

    { t: 'heading', text: 'Worked examples' },
    {
      t: 'examples',
      items: [
        {
          q: 'Statement: P > Q ≥ R = S > T. Conclusions: I. P > T  II. Q ≥ T.',
          steps:
            'P to T: every link is "bigger on the left" (> ≥ = >) and there is a strict link, so P > T: I follows. Q to T: ≥ = > gives Q > T, which satisfies Q ≥ T: II follows.',
          a: '(e) Both conclusions I and II follow',
        },
        {
          q: 'Statement: D ≤ E < F = G. Conclusions: I. D < G  II. D = G.',
          steps:
            'All links point one way (≤ < =) and E < F is strict, so D < G: I follows. A strict result rules out equality: II does not follow.',
          a: '(a) Only conclusion I follows',
        },
        {
          q: 'Statement: P > Q ≥ R = S > T. Conclusions: I. Q > S  II. Q ≥ T.',
          steps:
            'Q to S: ≥ then = gives only Q ≥ S, not strict, so Q > S does not follow: I fails. Q to T: ≥ = > gives Q > T, so Q ≥ T follows: II follows.',
          a: '(b) Only conclusion II follows',
        },
        {
          q: 'Statement: A ≥ B < C. Conclusions: I. A ≥ C  II. A < C.',
          steps:
            'Between A and C the links are ≥ and <, which point opposite ways (a valley at B): A and C are not related for certain, so neither follows alone. But A ≥ C and A < C between them cover every possibility (A is either at least C or less than C).',
          a: '(c) Either conclusion I or II follows',
        },
        {
          q: 'Statement: M ≥ N = O. Conclusions: I. M > O  II. M = O.',
          steps:
            'The chain gives M ≥ O. Neither M > O nor M = O is certain on its own, but the two together split ≥ into its only two cases.',
          a: '(c) Either conclusion I or II follows',
        },
        {
          q: 'Statement: H > J ≥ K ≤ W = X > Y. Conclusions: I. J ≥ X  II. K < Y.',
          steps:
            'J to X passes J ≥ K (down) and K ≤ W (up): a valley at K, so no relation. K to Y passes K ≤ W = X (up) and X > Y (down): a peak at X, so no relation. Neither is certain, and the two conclusions are about different pairs, so it is not "either".',
          a: '(d) Neither conclusion I nor II follows',
        },
        {
          q: 'Broken statement: L ≤ M < N; O ≥ P = N; Q > R ≥ O. Conclusions: I. L < Q  II. M ≥ P.',
          steps:
            'Splice at the shared letters. Clause 2 from N: N = P ≤ O, so L ≤ M < N = P ≤ O. Clause 3 from O: "Q > R ≥ O" reversed and flipped is O ≤ R < Q. Full chain: L ≤ M < N = P ≤ O ≤ R < Q. L to Q: all links point up with strict links, so L < Q: I follows. M to P: M < N = P gives M < P, so M ≥ P is the opposite: II does not follow.',
          a: '(a) Only conclusion I follows',
        },
      ],
    },
  ],
}

export default doc
