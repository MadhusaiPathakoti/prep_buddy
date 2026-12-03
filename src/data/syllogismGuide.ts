/**
 * The worked examples shown in the "Read this before you start" guide of the Syllogism game.
 *
 * Every verdict is checked by `scripts/verify-syllogism-guide.ts`, which runs each statement set and conclusion through the same
 * Venn model check the game uses, so the guide can never teach something the quiz would mark differently.
 *  - 'follows' / 'does not follow': a definite conclusion is true in EVERY picture that fits the statements, or it is not;
 *  - 'possible' / 'not possible': a "can be" / "may not be" conclusion needs only ONE picture.
 */
export type GuideVerdict = 'follows' | 'does not follow' | 'possible' | 'not possible'

export interface GuideConclusion {
  text: string
  verdict: GuideVerdict
  why: string
}

export interface GuideExample {
  /** the statements, as the quiz would print them */
  statements: string[]
  conclusions: GuideConclusion[]
  /** shown above the statements, e.g. what the statement means in plain words */
  note?: string
}

export const FORMS: Record<'A' | 'E' | 'I' | 'O' | 'FEW', GuideExample> = {
  A: {
    statements: ['All pens are books.'],
    conclusions: [
      { text: 'Some pens are books.', verdict: 'follows', why: 'Every group named has members, so the pens that sit inside books really exist.' },
      { text: 'Some books are pens.', verdict: 'follows', why: 'Those same pens are books, so some books are pens.' },
      { text: 'All books are pens.', verdict: 'does not follow', why: 'Books may also include things that are not pens.' },
    ],
  },
  E: {
    statements: ['No pen is a book.'],
    conclusions: [
      { text: 'No book is a pen.', verdict: 'follows', why: 'Two circles that do not touch: nothing stands in both.' },
      { text: 'Some pens are not books.', verdict: 'follows', why: 'Pens exist, and none of them is a book.' },
      { text: 'Some pens are books.', verdict: 'does not follow', why: 'The circles never overlap.' },
    ],
  },
  I: {
    statements: ['Some pens are books.'],
    conclusions: [
      { text: 'Some books are pens.', verdict: 'follows', why: '"Some" works both ways round.' },
      { text: 'Some pens are not books.', verdict: 'does not follow', why: 'The other pens could all be books too, so a pen outside books is not certain.' },
      { text: 'All pens can be books.', verdict: 'possible', why: 'One picture with every pen inside books fits the statement, and a "can be" needs only one picture.' },
    ],
  },
  O: {
    statements: ['Some pens are not books.'],
    conclusions: [
      { text: 'Some pens are not books.', verdict: 'follows', why: 'It is the statement itself.' },
      { text: 'Some books are not pens.', verdict: 'does not follow', why: 'Nothing is said about books that are outside pens: "Some … not" does not turn round.' },
      { text: 'Some pens can be books.', verdict: 'possible', why: 'The pens that are not books are only some of the pens, so the others may be books.' },
    ],
  },
  FEW: {
    statements: ['Only a few pens are books.'],
    note: '"Only a few" means some pens ARE books and some pens are NOT.',
    conclusions: [
      { text: 'Some pens are books.', verdict: 'follows', why: 'The "are" half of "only a few".' },
      { text: 'Some pens are not books.', verdict: 'follows', why: 'The "not" half of "only a few": the rest of the pens are not books.' },
      { text: 'Some books are pens.', verdict: 'follows', why: 'The pens that are books are also books that are pens.' },
      { text: 'All pens are books.', verdict: 'does not follow', why: 'Some pens are outside books.' },
    ],
  },
}

/** "Only A are B" is turned into "All B are A" before drawing, and B is tied to A alone. */
export const ONLY: Record<'plain' | 'locked', GuideExample> = {
  plain: {
    note: '"Only durable items are tables" is read as "All tables are durable items".',
    statements: ['Only durable items are tables.'],
    conclusions: [
      { text: 'All tables are durable items.', verdict: 'follows', why: 'It is the converted statement.' },
      { text: 'Some durable items are tables.', verdict: 'follows', why: 'Tables exist, and every table is a durable item.' },
      { text: 'All durable items are tables.', verdict: 'does not follow', why: '"Only X are Y" never says every X is a Y: there may be durable items that are not tables.' },
      { text: 'All durable items can be tables.', verdict: 'possible', why: 'A picture where the two circles coincide fits, so it is possible.' },
      { text: 'No table is a durable item.', verdict: 'does not follow', why: 'It is the opposite of what the statement says.' },
    ],
  },
  locked: {
    note: 'The tie: "Only durable items are tables" also locks tables to durable items. No other group can be linked to tables unless the statements force it.',
    statements: ['No sofa is a chair.', 'No chair is a durable item.', 'Only durable items are tables.'],
    conclusions: [
      { text: 'No sofa is a table.', verdict: 'follows', why: 'Tables are tied to durable items alone, and nothing in the statements links sofas to durable items, so sofas cannot be tables.' },
      { text: 'Some chairs are durable items.', verdict: 'does not follow', why: '"No chair is a durable item" says the opposite.' },
      { text: 'Some tables can be sofas.', verdict: 'not possible', why: 'The tie rules out any link between tables and sofas, even as a possibility.' },
    ],
  },
}

export const CHAINS: { title: string; rule: string; example: GuideExample }[] = [
  {
    title: 'All + All',
    rule: 'The link carries straight through.',
    example: {
      statements: ['All pens are books.', 'All books are tables.'],
      conclusions: [
        { text: 'All pens are tables.', verdict: 'follows', why: 'Pens are inside books, books are inside tables.' },
        { text: 'Some tables are pens.', verdict: 'follows', why: 'Pens exist and all of them are tables.' },
        { text: 'All tables are pens.', verdict: 'does not follow', why: 'Tables can be bigger than pens.' },
      ],
    },
  },
  {
    title: 'Some + All',
    rule: 'Some of the first group are in the middle group, and the whole middle group is inside the third: so those same ones are in the third.',
    example: {
      statements: ['Some pens are books.', 'All books are tables.'],
      conclusions: [
        { text: 'Some pens are tables.', verdict: 'follows', why: 'The pens that are books are inside tables.' },
        { text: 'All pens are tables.', verdict: 'does not follow', why: 'The pens that are not books may stand outside tables.' },
      ],
    },
  },
  {
    title: 'All + No',
    rule: 'Everything in the first group is in the middle group, and the middle group has no member in the third, so the first group has none either.',
    example: {
      statements: ['All pens are books.', 'No book is a table.'],
      conclusions: [
        { text: 'No pen is a table.', verdict: 'follows', why: 'Pens are inside books, and books never touch tables.' },
        { text: 'Some tables are not pens.', verdict: 'follows', why: 'Tables exist, and no pen is a table.' },
        { text: 'Some pens are tables.', verdict: 'does not follow', why: 'It contradicts "No pen is a table".' },
      ],
    },
  },
  {
    title: 'Some + No',
    rule: 'The "some" part of the first group is in the middle group, which has no table, so that part is not a table.',
    example: {
      statements: ['Some pens are books.', 'No book is a table.'],
      conclusions: [
        { text: 'Some pens are not tables.', verdict: 'follows', why: 'The pens that are books cannot be tables.' },
        { text: 'No pen is a table.', verdict: 'does not follow', why: 'The pens that are not books might be tables.' },
      ],
    },
  },
  {
    title: 'Some + Some',
    rule: 'Nothing definite: two "some" parts need not be the same things.',
    example: {
      statements: ['Some pens are books.', 'Some books are tables.'],
      conclusions: [
        { text: 'Some pens are tables.', verdict: 'does not follow', why: 'The pens that are books and the books that are tables can be different books.' },
        { text: 'Some pens can be tables.', verdict: 'possible', why: 'One picture where those books overlap both fits.' },
      ],
    },
  },
]

/** Neither conclusion follows alone, yet one of them must be true. */
export const EITHER: GuideExample = {
  statements: ['Some pens are books.', 'Some books are tables.'],
  note: 'Conclusions: I. Some pens are tables. II. No pen is a table.',
  conclusions: [
    { text: 'Some pens are tables.', verdict: 'does not follow', why: 'Not certain, as above.' },
    { text: 'No pen is a table.', verdict: 'does not follow', why: 'Not certain either.' },
  ],
}
