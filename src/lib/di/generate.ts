import { genCaselet } from '../mocks/quant/caselet'
import { genDiBar, genDiLine, genDiPie, genDiTable } from '../mocks/quant/di'
import type { DiLevel } from '../mocks/quant/di'
import { createRng, randomSeed } from '../mocks/rng'
import type { Group } from '../mocks/types'
import { shortcutFor } from './shortcuts'
import { GENERATABLE_TAGS, type DiDifficulty, type DiQuestion, type DiRecipe, type DiSet, type DiTag } from './types'

/**
 * Fresh DI sets from the Mocks engine (every question is a small expression over the cells the person sees, checked three
 * times, so the key always matches the picture). The engine is seeded: a set is fully described by its recipe
 * (tag, level, questions per set, seed), which is how a saved set can be rebuilt on another device.
 */

export const MAX_PER_SET = 8
export const MIN_PER_SET = 3

function build(tag: DiTag, level: DiDifficulty, perSet: number, seed: number): Group | null {
  const rng = createRng(seed)
  const d: DiLevel = level
  const groups =
    tag === 'pie'
      ? genDiPie(rng, d, perSet, perSet)
      : tag === 'bar'
        ? genDiBar(rng, d, perSet, perSet)
        : tag === 'line'
          ? genDiLine(rng, d, perSet, perSet)
          : tag === 'table'
            ? genDiTable(rng, d, perSet, perSet)
            : genCaselet(rng, level === 'hard' ? 'hard' : 'medium', perSet, perSet)
  return groups[0] ?? null
}

/** Rebuilds the exact set a recipe describes; null when the engine cannot produce it (it never should for a recipe it made). */
export function generateSet(recipe: DiRecipe): DiSet | null {
  let group: Group | null = null
  try {
    group = build(recipe.tag, recipe.difficulty, recipe.perSet, recipe.seed)
  } catch {
    return null
  }
  if (!group || !group.stimulus || group.questions.length === 0) return null
  const id = `gen-${recipe.tag}-${recipe.difficulty[0]}${recipe.perSet}-${recipe.seed.toString(36)}`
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
    title: 'Generated set',
    sourceLabel: 'Generated',
    tags: [recipe.tag],
    difficulty: recipe.difficulty,
    stimulus: group.stimulus,
    questions,
    recipe,
  }
}

export interface GenerateOptions {
  /** Empty = every type the engine can generate, mixed. */
  tags: DiTag[]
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
    const level = o.difficulty === 'mixed' ? levels[Math.floor(Math.random() * 3)] : o.difficulty
    let set: DiSet | null = null
    // a seed the engine cannot finish is skipped; if the wanted size keeps failing, a smaller set is better than none
    for (let size = o.perSet; size >= MIN_PER_SET && !set; size--) {
      for (let tries = 0; tries < 8 && !set; tries++) set = generateSet({ tag, difficulty: level, perSet: size, seed: randomSeed() })
    }
    if (set) out.push(set)
  }
  return out
}
