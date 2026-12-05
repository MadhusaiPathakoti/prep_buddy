// Four chapters: Surds & Indices, Clocks, Calendars and Data Sufficiency. The templates live in the surdsClocks*.ts files next to this
// one; each carries its own 20-second method, so this group has no rules for the Quant mock generators.
import type { ChapterGroup } from '../chapters'
import { CALENDAR_TEMPLATES } from './surdsClocksCal'
import { CLOCK_TEMPLATES } from './surdsClocksClocks'
import { DS_TEMPLATES } from './surdsClocksDS'
import { SURD_TEMPLATES } from './surdsClocksSurds'

export const GROUP: ChapterGroup = {
  chapters: [
    {
      id: 'surds-indices',
      title: 'Surds & Indices',
      blurb: 'Laws of indices, negative and fractional powers, solving for x, roots, simplifying and rationalising surds, comparing surds, nested roots.',
      icon: '√',
      topic: 'simplification',
      levels: {
        easy: ['su2-laws', 'su2-negpow', 'su2-root', 'su2-fracindex', 'su2-xy', 'su2-simplify'],
        medium: ['su2-solvex', 'su2-xy', 'su2-simplify', 'su2-rationalise', 'su2-compare', 'su2-factor', 'su2-fracindex', 'su2-endless', 'su2-root'],
        hard: ['su2-solvex', 'su2-rationalise', 'su2-compare', 'su2-sqrtform', 'su2-endless', 'su2-factor', 'su2-simplify', 'su2-fracindex', 'su2-negpow'],
      },
    },
    {
      id: 'clocks',
      title: 'Clocks',
      blurb: 'Angle between the hands, how often they meet, the time for a given angle, faulty clocks, mirror images and striking clocks.',
      icon: '🕓',
      topic: 'other',
      levels: {
        easy: ['ck2-angle', 'ck2-moved', 'ck2-count', 'ck2-mirror', 'ck2-strikes', 'ck2-faulty'],
        medium: ['ck2-angle', 'ck2-count', 'ck2-atangle', 'ck2-faulty', 'ck2-gainloss', 'ck2-mirror', 'ck2-strikes'],
        hard: ['ck2-count', 'ck2-atangle', 'ck2-faulty', 'ck2-gainloss', 'ck2-meetevery', 'ck2-mirror', 'ck2-angle'],
      },
    },
    {
      id: 'calendars',
      title: 'Calendars',
      blurb: 'The odd-day method, leap years, the day on a given date, weekdays in a month, centuries and repeating calendars.',
      icon: '📅',
      topic: 'other',
      levels: {
        easy: ['cl2-leap', 'cl2-oddcount', 'cl2-relative', 'cl2-monthcount', 'cl2-century', 'cl2-daygiven'],
        medium: ['cl2-dayofdate', 'cl2-daygiven', 'cl2-monthcount', 'cl2-samecal', 'cl2-relative', 'cl2-oddcount', 'cl2-leap'],
        hard: ['cl2-dayofdate', 'cl2-daygiven', 'cl2-samecal', 'cl2-century', 'cl2-monthcount', 'cl2-leap', 'cl2-oddcount', 'cl2-relative'],
      },
    },
    {
      id: 'data-sufficiency',
      title: 'Data Sufficiency',
      blurb: 'A question and two statements: decide whether I alone, II alone, either, both together, or neither is enough (ages, ratios, profit, work, speed, numbers).',
      icon: '🧩',
      topic: 'other',
      levels: {
        easy: ['ds2-age', 'ds2-number', 'ds2-class', 'ds2-boat', 'ds2-cars', 'ds2-mixture'],
        medium: ['ds2-age', 'ds2-number', 'ds2-class', 'ds2-mixture', 'ds2-profit', 'ds2-work', 'ds2-boat', 'ds2-cars'],
        hard: ['ds2-age', 'ds2-number', 'ds2-class', 'ds2-mixture', 'ds2-profit', 'ds2-work', 'ds2-boat', 'ds2-cars'],
      },
    },
  ],
  templates: [...SURD_TEMPLATES, ...CLOCK_TEMPLATES, ...CALENDAR_TEMPLATES, ...DS_TEMPLATES],
  rules: {},
}
