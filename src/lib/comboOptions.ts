// Answer options for "which of these three are right?" questions (cloze statements I/II/III, word usage a/b/c).

/** Which of the three items are right, for every possible answer in the order exams print them. */
const COMBOS = [[0], [1], [2], [0, 1], [0, 2], [1, 2], [0, 1, 2], []]

export function shuffle<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** "Only a", "Both a and c", "All a, b and c", "None of the above". */
export function comboLabel(combo: readonly number[], names: readonly string[]): string {
  const [x, y, z] = combo.map((i) => names[i])
  if (combo.length === 0) return 'None of the above'
  if (combo.length === 1) return `Only ${x}`
  if (combo.length === 2) return `Both ${x} and ${y}`
  return `All ${x}, ${y} and ${z}`
}

/** Five options in exam order: the key, "All", "None", and others picked at random. */
export function comboOptions(right: readonly boolean[], names: readonly string[], random: () => number = Math.random): { options: string[]; correctIndex: number } {
  const key = COMBOS.find((c) => right.every((r, i) => r === c.includes(i)))!
  const chosen = new Set<readonly number[]>([key, COMBOS[6], COMBOS[7]])
  for (const c of shuffle(COMBOS, random)) {
    if (chosen.size >= 5) break
    chosen.add(c)
  }
  const shown = COMBOS.filter((c) => chosen.has(c))
  return { options: shown.map((c) => comboLabel(c, names)), correctIndex: shown.indexOf(key) }
}
