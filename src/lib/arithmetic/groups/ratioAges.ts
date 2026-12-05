// Ratio & Proportion, Partnership, Averages and Ages.
// Existing generators (rt-*, ag-*) get their 20-second methods from ./ratioAgesRules; the ra2-* templates are new and carry their own.
import type { ChapterGroup } from '../chapters'
import { AGES_NEW } from './ratioAgesAges'
import { AVERAGES_NEW } from './ratioAgesAverages'
import { PARTNERSHIP_NEW } from './ratioAgesPartnership'
import { RATIO_NEW } from './ratioAgesRatio'
import { RULES } from './ratioAgesRules'

export const GROUP: ChapterGroup = {
  chapters: [
    {
      id: 'ratio-proportion',
      title: 'Ratio & Proportion',
      blurb: 'Dividing in a ratio, compounding ratios, adding to both terms, proportionals, percent and ratio, income and expenditure.',
      icon: '⚖️',
      topic: 'ratio-partnership',
      levels: {
        easy: ['rt-divide', 'rt-proportion', 'rt-compound', 'ra2-r-percent', 'ra2-r-expr', 'ra2-r-numbers'],
        medium: ['rt-divide', 'rt-compound', 'rt-proportion', 'rt-addsame', 'rt-coins', 'ra2-r-fractions', 'ra2-r-percent', 'ra2-r-numbers', 'ra2-r-growth', 'ra2-r-expr'],
        hard: ['rt-divide', 'rt-compound', 'rt-addsame', 'rt-coins', 'rt-ratiochange', 'rt-incomeexpense', 'ra2-r-fractions', 'ra2-r-percent', 'ra2-r-numbers', 'ra2-r-growth'],
      },
    },
    {
      id: 'partnership',
      title: 'Partnership',
      blurb: 'Profit sharing by capital and time, partners joining or leaving, sleeping partners, added capital, missing investments.',
      icon: '🤝',
      topic: 'ratio-partnership',
      levels: {
        easy: ['ra2-pt-simple', 'ra2-pt-time', 'rt-partnership', 'ra2-pt-ratios'],
        medium: ['ra2-pt-simple', 'ra2-pt-time', 'rt-partnership', 'ra2-pt-join', 'ra2-pt-leave', 'ra2-pt-sleeping', 'ra2-pt-findinvest', 'ra2-pt-ratios'],
        hard: ['ra2-pt-time', 'rt-partnership', 'ra2-pt-join', 'ra2-pt-leave', 'ra2-pt-increase', 'ra2-pt-sleeping', 'ra2-pt-findinvest', 'ra2-pt-ratios', 'ra2-pt-threejoin'],
      },
    },
    {
      id: 'averages',
      title: 'Averages',
      blurb: 'Adding or replacing one value, weighted averages, wrong readings, series, targets, overlapping groups.',
      icon: '📊',
      topic: 'ages-averages',
      levels: {
        easy: ['ag-teacher', 'ag-addone', 'ag-batsman', 'ag-weighted', 'ag-consecutive', 'ra2-av-series', 'ra2-av-wrong'],
        medium: ['ag-teacher', 'ag-addone', 'ag-batsman', 'ag-weighted', 'ag-consecutive', 'ag-replace', 'ag-subsets', 'ra2-av-series', 'ra2-av-wrong', 'ra2-av-target', 'ra2-av-leave', 'ra2-av-days'],
        hard: ['ag-addone', 'ag-batsman', 'ag-weighted', 'ag-consecutive', 'ag-replace', 'ag-subsets', 'ag-threeavg', 'ra2-av-wrong', 'ra2-av-series', 'ra2-av-target', 'ra2-av-leave', 'ra2-av-split', 'ra2-av-days'],
      },
    },
    {
      id: 'ages',
      title: 'Ages',
      blurb: 'Age gaps and ratios, ages in the past and future, father and son, family averages, ratios now and years ago.',
      icon: '🎂',
      topic: 'ages-averages',
      levels: {
        easy: ['ra2-ag-relative', 'ra2-ag-ratiodiff', 'ra2-ag-fatherson', 'ag-multiple', 'ag-agoratio', 'ag-summult'],
        medium: ['ra2-ag-relative', 'ra2-ag-ratiodiff', 'ra2-ag-fatherson', 'ag-multiple', 'ag-agoratio', 'ag-summult', 'ag-ratioages', 'ra2-ag-three', 'ra2-ag-birth'],
        hard: ['ag-multiple', 'ag-agoratio', 'ag-summult', 'ag-ratioages', 'ra2-ag-fatherson', 'ra2-ag-three', 'ra2-ag-birth', 'ra2-ag-tworatios', 'ra2-ag-ratiodiff'],
      },
    },
  ],
  templates: [...RATIO_NEW, ...PARTNERSHIP_NEW, ...AVERAGES_NEW, ...AGES_NEW],
  rules: RULES,
}
