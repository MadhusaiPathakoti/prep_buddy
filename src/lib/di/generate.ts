import { genCaselet } from '../mocks/quant/caselet'
import { genDiBar, genDiLine, genDiMissing, genDiMixed, genDiPie, genDiRadar, genDiTable } from '../mocks/quant/di'
import { MAINS_DI_BY_TAG } from '../mocks/quant/mains/di'
import type { DiLevel } from '../mocks/quant/di'
import { createRng, randomSeed } from '../mocks/rng'
import type { Group } from '../mocks/types'
import { genComparisonDi, genProbabilityDi } from '../dataAnalysis/diSets'
import { shortcutFor } from './shortcuts'
import { DI_EXAM_LABEL, GENERATABLE_TAGS, type DiDifficulty, type DiExam, type DiQuestion, type DiRecipe, type DiSet, type DiTag } from './types'

/**
 * Fresh DI sets from the Mocks engine (every question is a small expression over the cells the person sees, checked three
 * times, so the key always matches the picture). The engine is seeded: a set is fully described by its recipe
 * (tag, level, questions per set, seed), which is how a saved set can be rebuilt on another device.
 */

/** Version stamped on every newly generated set (see DiRecipe.v). */
export const ENGINE_VERSION = 4

export const MAX_PER_SET = 8
export const MIN_PER_SET = 3

/** Engine level for a practice level. v2 is one step tougher at every level; v1 (no version) is how the first sets were built. */
const ENGINE_V2: Record<DiDifficulty, DiLevel> = { easy: 'medium', medium: 'hard', hard: 'tough' }

function build(tag: DiTag, level: DiDifficulty, perSet: number, seed: number, v: number, exam: DiExam): Group | null {
  const rng = createRng(seed)
  // Data Analysis types (maths/dataAnalysis): one Prelims and one Mains level each, whatever the practice level says
  if (tag === 'probability') return genProbabilityDi(rng, exam, perSet)
  if (tag === 'comparison') return genComparisonDi(rng, exam, perSet)
  // Mains: one level (the SBI PO Mains engine), whatever the practice level says
  if (exam === 'mains') return MAINS_DI_BY_TAG[tag](rng, 'hard', perSet, perSet)[0] ?? null
  const d: DiLevel = v >= 2 ? ENGINE_V2[level] : level
  const caseletLevel = (v >= 2 ? level !== 'easy' : level === 'hard') ? 'hard' : 'medium'
  const groups =
    tag === 'pie'
      ? genDiPie(rng, d, perSet, perSet)
      : tag === 'bar'
        ? genDiBar(rng, d, perSet, perSet)
        : tag === 'line'
          ? genDiLine(rng, d, perSet, perSet)
          : tag === 'table'
            ? genDiTable(rng, d, perSet, perSet)
            : tag === 'missing'
              ? genDiMissing(rng, d, perSet, perSet)
              : tag === 'radar'
                ? genDiRadar(rng, d, perSet, perSet)
                : tag === 'mixed'
                  ? genDiMixed(rng, d, perSet, perSet)
              : tag === 'venn'
                ? genCaselet(rng, caseletLevel, perSet, perSet, 'venn')
                : genCaselet(rng, caseletLevel, perSet, perSet, v >= 3 ? 'caselet' : 'all')
  return groups[0] ?? null
}

/** Rebuilds the exact set a recipe describes; null when the engine cannot produce it (it never should for a recipe it made). */
export function generateSet(recipe: DiRecipe): DiSet | null {
  let group: Group | null = null
  try {
    group = build(recipe.tag, recipe.difficulty, recipe.perSet, recipe.seed, recipe.v ?? 1, recipe.exam ?? 'pre')
  } catch {
    return null
  }
  if (!group || !group.stimulus || group.questions.length === 0) return null
  const exam: DiExam = recipe.exam ?? 'pre'
  const id = `gen${(recipe.v ?? 1) >= 2 ? (recipe.v ?? 1) : ''}-${exam === 'mains' ? 'mains-' : ''}${recipe.tag}-${recipe.difficulty[0]}${recipe.perSet}-${recipe.seed.toString(36)}`
  const questions: DiQuestion[] = group.questions.map((q, i) => ({
    id: `${id}-q${i + 1}`,
    stem: q.stem,
    options: q.options,
    answer: q.answer,
    solution: q.explanation,
    shortcut: shortcutFor(q.stem),
    trust: 'key',
  }))
  return {
    id,
    origin: 'generated',
    title: exam === 'mains' ? 'Generated set (Mains)' : 'Generated set (Prelims)',
    sourceLabel: `Generated · ${DI_EXAM_LABEL[exam]}`,
    tags: [recipe.tag],
    difficulty: recipe.difficulty,
    exam,
    stimulus: group.stimulus,
    questions,
    recipe,
  }
}

export interface GenerateOptions {
  /** Empty = every type the engine can generate, mixed. */
  tags: DiTag[]
  /** Prelims sets use `difficulty`; Mains sets are one level. 'both' alternates. */
  exam: DiExam | 'both'
  difficulty: DiDifficulty | 'mixed'
  sets: number
  perSet: number
}

/** `sets` new sets, cycling through the chosen types so a mixed round gets a bit of everything. */
export function generateSets(o: GenerateOptions): DiSet[] {
  const pool = (o.tags.length ? o.tags.filter((t) => GENERATABLE_TAGS.includes(t)) : GENERATABLE_TAGS).slice()
  const tags = pool.length ? pool : GENERATABLE_TAGS
  // shuffle the order of types once so the first set is not always the same
  for (let i = tags.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[tags[i], tags[j]] = [tags[j], tags[i]]
  }
  const levels: DiDifficulty[] = ['easy', 'medium', 'hard']
  const out: DiSet[] = []
  for (let i = 0; i < o.sets; i++) {
    const tag = tags[i % tags.length]
    const exam: DiExam = o.exam === 'both' ? (Math.random() < 0.5 ? 'pre' : 'mains') : o.exam
    const level: DiDifficulty = exam === 'mains' ? 'hard' : o.difficulty === 'mixed' ? levels[Math.floor(Math.random() * 3)] : o.difficulty
    let set: DiSet | null = null
    // a seed the engine cannot finish is skipped; if the wanted size keeps failing, a smaller set is better than none
    for (let size = o.perSet; size >= MIN_PER_SET && !set; size--) {
      for (let tries = 0; tries < 8 && !set; tries++) set = generateSet({ tag, difficulty: level, perSet: size, seed: randomSeed(), v: ENGINE_VERSION, ...(exam === 'mains' ? { exam } : {}) })
    }
    if (set) out.push(set)
  }
  return out
}
