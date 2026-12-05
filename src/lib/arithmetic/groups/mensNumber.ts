// Mensuration, Number System and HCF & LCM chapters.
import type { ChapterGroup } from '../chapters'
import { MENS_RULES } from './mensNumberMensRules'
import { MENS_TEMPLATES } from './mensNumberMensTemplates'
import { NUM_RULES } from './mensNumberNumRules'
import { HCF_TEMPLATES, NUM_TEMPLATES } from './mensNumberNumTemplates'

export const GROUP: ChapterGroup = {
  chapters: [
    {
      id: 'mensuration',
      title: 'Mensuration',
      blurb: 'Areas and perimeters, circles with π = 22/7, cylinders, cones, spheres, paths, recasting and rooms.',
      icon: '📐',
      topic: 'mensuration',
      levels: {
        easy: ['me-rectsquare', 'me-circle', 'me-triangle', 'me-trapezium', 'me-cuboid', 'mn2-cube', 'mn2-room'],
        medium: ['me-circle', 'me-cylinder', 'me-cone', 'me-sphere', 'me-path', 'me-trapezium', 'me-track', 'mn2-wheel', 'mn2-heron', 'mn2-diagonals', 'mn2-percentchange'],
        hard: ['me-rectsquare', 'me-circle', 'me-cylinder', 'me-cone', 'me-sphere', 'me-path', 'me-recast', 'me-triangle', 'me-cuboid', 'me-trapezium', 'me-track', 'mn2-cube', 'mn2-room', 'mn2-wheel', 'mn2-percentchange', 'mn2-heron', 'mn2-diagonals', 'mn2-circlemore'],
      },
    },
    {
      id: 'number-system',
      title: 'Number System',
      blurb: 'Digits, divisibility, remainders, factors, squares, unit digits, trailing zeros and consecutive numbers.',
      icon: '🔢',
      topic: 'number-system',
      levels: {
        easy: ['ns-consecutive', 'ns-digits', 'ns-perfectsquare', 'ns-count', 'ns-sumdiffsq', 'mn2-sumseries', 'mn2-divalgo', 'mn2-missingdigit'],
        medium: ['ns-consecutive', 'ns-digits', 'ns-remainders', 'ns-count', 'ns-perfectsquare', 'ns-factors', 'ns-sumdiffsq', 'mn2-sumseries', 'mn2-divalgo', 'mn2-missingdigit', 'mn2-unitproduct'],
        hard: ['ns-consecutive', 'ns-digits', 'ns-remainders', 'ns-count', 'ns-perfectsquare', 'ns-factors', 'ns-unitdigit', 'ns-trailingzeros', 'ns-sumdiffsq', 'mn2-sumseries', 'mn2-divalgo', 'mn2-missingdigit', 'mn2-unitproduct', 'mn2-powerfact'],
      },
    },
    {
      id: 'hcf-lcm',
      title: 'HCF & LCM',
      blurb: 'HCF and LCM relations, remainder problems, bells and the smallest or largest numbers with a given property.',
      icon: '🔗',
      topic: 'number-system',
      levels: {
        easy: ['ns-hcflcm', 'ns-bells', 'mn2-hcflcmfind', 'mn2-ratiohcf'],
        medium: ['ns-hcflcm', 'ns-bells', 'ns-lcmremainder', 'ns-hcfremainder', 'mn2-hcflcmfind', 'mn2-pieces', 'mn2-hcffrac', 'mn2-ratiohcf'],
        hard: ['ns-hcflcm', 'ns-bells', 'ns-lcmremainder', 'ns-hcfremainder', 'mn2-hcflcmfind', 'mn2-hcffrac', 'mn2-pieces', 'mn2-circletrack', 'mn2-ratiohcf'],
      },
    },
  ],
  templates: [...MENS_TEMPLATES, ...NUM_TEMPLATES, ...HCF_TEMPLATES],
  rules: { ...MENS_RULES, ...NUM_RULES },
}
