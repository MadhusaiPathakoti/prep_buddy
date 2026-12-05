// Permutation & Combination and Probability. The Quant mock generators (src/lib/mocks/quant/arith3.ts, pp-*) supply nine templates;
// ./probabilityRules.ts gives each of their wordings a 20-second shortcut, and ./probabilityPc.ts and ./probabilityPr.ts add
// templates of their own (pc2-* and pr2-*) that carry their shortcut with them.
import type { ChapterGroup } from '../chapters'
import { PC_TEMPLATES } from './probabilityPc'
import { PR_TEMPLATES } from './probabilityPr'
import { PP_RULES } from './probabilityRules'

export const GROUP: ChapterGroup = {
  chapters: [
    {
      id: 'permutation-combination',
      title: 'Permutation & Combination',
      blurb: 'nCr and nPr, arranging letters and digits, vowels together, circular tables, committees and teams, handshakes, diagonals and shapes.',
      icon: '🔢',
      topic: 'probability-pnc',
      levels: {
        easy: ['pc2-nprncr', 'pc2-principle', 'pp-counting', 'pp-digits', 'pp-letters', 'pc2-lettersrep', 'pc2-geometry'],
        medium: ['pc2-nprncr', 'pc2-principle', 'pp-letters', 'pp-counting', 'pp-digits', 'pp-committee', 'pc2-lettersrep', 'pc2-vowels', 'pc2-circular', 'pc2-committee', 'pc2-numbers', 'pc2-geometry', 'pc2-teams'],
        hard: ['pp-letters', 'pp-committee', 'pp-digits', 'pc2-lettersrep', 'pc2-vowels', 'pc2-circular', 'pc2-committee', 'pc2-teams', 'pc2-numbers', 'pc2-geometry'],
      },
    },
    {
      id: 'probability',
      title: 'Probability',
      blurb: 'Coins, dice and cards, balls and bags, at least one, independent events, odds, and picking numbers or letters.',
      icon: '🎲',
      topic: 'probability-pnc',
      levels: {
        easy: ['pp-balls', 'pp-dice', 'pp-cards', 'pp-multiples', 'pr2-coins', 'pr2-wordpick', 'pr2-numberpick', 'pr2-calendar'],
        medium: ['pp-balls', 'pp-dice', 'pp-cards', 'pp-multiples', 'pp-replacement', 'pr2-coins', 'pr2-twocards', 'pr2-dicesum', 'pr2-independent', 'pr2-union', 'pr2-twobags', 'pr2-wordpick', 'pr2-numberpick', 'pr2-calendar'],
        hard: ['pp-balls', 'pp-dice', 'pp-cards', 'pp-replacement', 'pr2-coins', 'pr2-twocards', 'pr2-dicesum', 'pr2-independent', 'pr2-union', 'pr2-twobags', 'pr2-seqdraw', 'pr2-odds', 'pr2-wordpick'],
      },
    },
  ],
  templates: [...PC_TEMPLATES, ...PR_TEMPLATES],
  rules: PP_RULES,
}
