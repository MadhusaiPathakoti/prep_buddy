import type { StudyDoc } from '../types'
import tables from './parts/tables'
import squaresCubes from './parts/squaresCubes'
import fractions from './parts/fractions'
import numberFacts from './parts/numberFacts'
import factorials from './parts/factorials'
import vedic from './parts/vedic'
import pythagorean from './parts/pythagorean'
import exponents from './chapters/exponents'
import surds from './chapters/surds'
import quadraticEquations from './chapters/quadratic-equations'
import numberSystem from './chapters/number-system'
import numberSeries from './chapters/number-series'
import timeSpeedDistance from './chapters/time-speed-distance'
import timeAndWork from './chapters/time-and-work'
import mixtureAlligation from './chapters/mixture-alligation'
import averages from './chapters/averages'
import partnership from './chapters/partnership'
import boatsStreams from './chapters/boats-streams'
import interest from './chapters/interest'
import permutationsCombinations from './chapters/permutations-combinations'
import probability from './chapters/probability'
import mensuration from './chapters/mensuration'
import clock from './chapters/clock'
import profitLoss from './chapters/profit-loss'

export interface MathSection {
  id: string
  title: string
  blurb: string
  icon: string
  docs: StudyDoc[]
}

/** The Quant Formulae Book, in reading order, with the Pythagorean triplets added. */
export const MATH_SECTIONS: MathSection[] = [
  {
    id: 'memorise',
    title: 'Tables & numbers to memorise',
    blurb: 'Multiplication tables to 30, squares and cubes, fractions as percentages, primes, powers, consecutive products and factorials to 10.',
    icon: '🧠',
    docs: [tables, squaresCubes, fractions, numberFacts, factorials],
  },
  {
    id: 'techniques',
    title: 'Speed techniques',
    blurb: 'Eleven Vedic maths tricks with worked examples, and the Pythagorean triplets with the formulas that generate them.',
    icon: '⚡',
    docs: [vedic, pythagorean],
  },
  {
    id: 'formulae',
    title: 'Formulae & shortcuts by topic',
    blurb: 'Every quant topic from exponents to profit and loss: the formulas, the shortcuts and worked examples.',
    icon: '📐',
    docs: [
      exponents,
      surds,
      quadraticEquations,
      numberSystem,
      numberSeries,
      timeSpeedDistance,
      timeAndWork,
      mixtureAlligation,
      averages,
      partnership,
      boatsStreams,
      interest,
      permutationsCombinations,
      probability,
      mensuration,
      clock,
      profitLoss,
    ],
  },
]

export const ALL_MATH_DOCS: StudyDoc[] = MATH_SECTIONS.flatMap((s) => s.docs)

export const mathDocById = (id: string): StudyDoc | undefined => ALL_MATH_DOCS.find((d) => d.id === id)
