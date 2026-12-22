// Questions for the Revise Roots game, built from the roots the player chose. Wrong options come from other roots and
// words, preferring the same root's family where that makes the choice a real test (telling "inspect" from "spectator").
import { blankOut, type Blanked } from './myWords/questions'
import { rootLabel, type Root, type RootWord } from './rootWords'

export type RootQuestionType = 'root-meaning' | 'word-root' | 'meaning' | 'fill' | 'odd-one' | 'synonym'

export const ROOT_QUESTION_TYPES: { id: RootQuestionType; label: string }[] = [
  { id: 'root-meaning', label: 'Root → meaning' },
  { id: 'word-root', label: 'Word → its root' },
  { id: 'meaning', label: 'Word → meaning' },
  { id: 'fill', label: 'Fill the blank' },
  { id: 'odd-one', label: 'Odd one out' },
  { id: 'synonym', label: 'Synonym' },
]

export const ASK: Record<RootQuestionType, string> = {
  'root-meaning': 'What does this root mean?',
  'word-root': 'Which root is this word built from?',
  meaning: 'What does this word mean?',
  fill: 'Which word from the same root fits the blank?',
  'odd-one': 'Which word does NOT come from this root?',
  synonym: 'Pick the word closest in meaning to',
}

export interface RootQuestion {
  id: string
  type: RootQuestionType
  root: Root
  /** The word the question is about (none for root → meaning). */
  word?: RootWord
  prompt: string
  /** Under the prompt, e.g. the root's meaning for odd-one-out. */
  sub?: string
  blank?: Blanked
  options: string[]
  answer: string
}

export function shuffle<T>(items: readonly T[]): T[] {
  const a = [...items]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** `n` distinct values from `candidates` that are not `answer` (case-insensitive) or in `avoid`. */
function distractors(answer: string, candidates: readonly string[], n: number, avoid: readonly string[] = []): string[] {
  const seen = new Set([answer, ...avoid].map((s) => s.toLowerCase()))
  const out: string[] = []
  for (const c of candidates) {
    const k = c.toLowerCase()
    if (seen.has(k)) continue
    seen.add(k)
    out.push(c)
    if (out.length === n) break
  }
  return out
}

function make(q: Omit<RootQuestion, 'options'>, wrong: string[]): RootQuestion | null {
  if (wrong.length < 3) return null
  return { ...q, options: shuffle([q.answer, ...wrong.slice(0, 3)]) }
}

/** Roots that `word` is filed under (a word can come from two). */
const rootsOfWord = (word: RootWord, all: readonly Root[]) => all.filter((r) => r.words.some((w) => w.key === word.key))

export function buildQuestion(type: RootQuestionType, root: Root, word: RootWord | undefined, all: readonly Root[]): RootQuestion | null {
  const others = shuffle(all.filter((r) => r.id !== root.id))
  // root-level questions are asked once per root in a round; word-level ones once per word
  const id = type === 'root-meaning' || type === 'odd-one' ? `${type}:${root.id}` : `${type}:${root.id}:${word?.key ?? ''}`
  switch (type) {
    case 'root-meaning':
      return make({ id, type, root, prompt: rootLabel(root), sub: `${root.origin} · as in ${root.words.slice(0, 3).map((w) => w.word).join(', ')}`, answer: root.meaning }, distractors(root.meaning, others.map((r) => r.meaning), 3))
    case 'word-root': {
      if (!word) return null
      const own = rootsOfWord(word, all).map((r) => rootLabel(r))
      const wrong = distractors(
        rootLabel(root),
        others.map((r) => `${rootLabel(r)} (${r.meaning})`),
        3,
        own.map((o) => o),
      ).filter((o) => !own.some((x) => o.startsWith(x)))
      return make({ id, type, root, word, prompt: word.word, sub: word.meaning, answer: `${rootLabel(root)} (${root.meaning})` }, wrong)
    }
    case 'meaning': {
      if (!word) return null
      const family = shuffle(root.words.filter((w) => w.key !== word.key).map((w) => w.meaning))
      const rest = shuffle(others.flatMap((r) => r.words.slice(0, 2)).map((w) => w.meaning))
      // one from the same family (the trap), the rest from elsewhere
      return make({ id, type, root, word, prompt: word.word, sub: word.pos, answer: word.meaning }, distractors(word.meaning, [...family.slice(0, 1), ...rest], 3))
    }
    case 'fill': {
      if (!word) return null
      const sentence = shuffle(word.examples).find((s) => blankOut(s, word.word))
      if (!sentence) return null
      const blank = blankOut(sentence, word.word)!
      // the family first: telling apart words of the same root is the point
      const family = shuffle(root.words.filter((w) => w.key !== word.key && w.pos === word.pos).map((w) => w.word))
      const kin = shuffle(root.words.filter((w) => w.key !== word.key).map((w) => w.word))
      const rest = shuffle(others.flatMap((r) => r.words).filter((w) => w.pos === word.pos).map((w) => w.word))
      return make({ id, type, root, word, prompt: sentence, blank, sub: `Root: ${rootLabel(root)} (${root.meaning})`, answer: word.word }, distractors(word.word, [...family, ...kin, ...rest], 3))
    }
    case 'odd-one': {
      if (root.words.length < 3) return null
      const family = new Set(root.words.map((w) => w.key))
      // an outsider that does not even contain the root's letters, so it cannot be an unlisted member of the family
      const outsider = shuffle(others.flatMap((r) => r.words)).find((w) => !family.has(w.key) && !root.forms.some((f) => w.key.includes(f)))
      if (!outsider) return null
      const members = shuffle(root.words).slice(0, 3).map((w) => w.word)
      return make({ id, type, root, word: outsider, prompt: rootLabel(root), sub: `“${root.meaning}”`, answer: outsider.word }, members)
    }
    case 'synonym': {
      if (!word || word.synonyms.length === 0) return null
      const answer = shuffle(word.synonyms)[0]
      const avoid = [...word.synonyms, ...word.antonyms, word.word]
      const rest = shuffle(all.flatMap((r) => r.words).filter((w) => w.key !== word.key && w.pos === word.pos).flatMap((w) => w.synonyms))
      return make({ id, type, root, word, prompt: word.word, sub: `Root: ${rootLabel(root)} (${root.meaning})`, answer }, distractors(answer, rest, 3, avoid))
    }
  }
}

/**
 * `count` questions over the chosen roots: roots taken in turn so each gets its share, the words of each root in turn, and
 * the question types rotated (only the types the player picked). A question that cannot be made from a word is skipped.
 */
export function buildRootQuiz(chosen: readonly Root[], all: readonly Root[], count: number, types: readonly RootQuestionType[]): RootQuestion[] {
  if (chosen.length === 0 || types.length === 0) return []
  const roots = shuffle(chosen)
  const wordQueues = new Map(roots.map((r) => [r.id, shuffle(r.words)]))
  const out: RootQuestion[] = []
  const used = new Set<string>()
  let typeTurn = Math.floor(Math.random() * types.length)
  let misses = 0
  for (let i = 0; out.length < count && misses < count * 12; i++) {
    const root = roots[i % roots.length]
    const queue = wordQueues.get(root.id)!
    const word = queue[Math.floor(i / roots.length) % queue.length]
    const type = types[typeTurn++ % types.length]
    const q = buildQuestion(type, root, word, all)
    if (!q || used.has(q.id)) {
      misses++
      continue
    }
    used.add(q.id)
    out.push(q)
  }
  return out
}
