import type { Question } from '../types'

/** Small seeded random generator (mulberry32), so an order can be rebuilt after a reload. */
function createRandom(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function shuffled<T>(items: readonly T[], random: () => number): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j]!, copy[i]!]
  }
  return copy
}

export const createSeed = (): number => Math.floor(Math.random() * 4294967296)

/**
 * Shuffles the options in each question, and the questions too unless `keepOrder` is set.
 * The same seed gives the same order.
 */
export function shuffleQuestions<Id extends string>(
  questions: readonly Question<Id>[],
  seed: number,
  keepOrder = false,
): Question<Id>[] {
  const random = createRandom(seed)
  const ordered = keepOrder ? questions : shuffled(questions, random)
  return ordered.map((question) => ({
    ...question,
    options: shuffled(question.options, random),
  }))
}
