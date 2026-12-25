import { describe, expect, it } from 'vitest'
import { colors, questions, scoreQuiz, validateQuiz } from '../src/index'
import type { ColorId, Question, QuestionOption, QuizColor } from '../src/index'

const colorIds = colors.map((c) => c.id)

/** Answers every question with whichever option `choose` returns. */
const answerAll = (choose: (q: Question) => QuestionOption | undefined) => Object.fromEntries(questions.map((q) => [q.id, choose(q)!.id]))

describe('quiz data', () => {
  it('has 30 valid questions with 4 options each', () => {
    expect(questions).toHaveLength(30)
    expect(questions.every((q) => q.options.length === 4)).toBe(true)
    expect(() => validateQuiz(questions, colors)).not.toThrow()
  })

  it.each(questions.map((q) => [q.id, q]))('%s uses every color exactly once', (_, q) => {
    const used = q.options.flatMap((o) => [o.primary, o.secondary])
    expect(used.sort()).toEqual([...colorIds].sort())
  })

  it.each(colorIds)('%s is the primary color of 15 options', (id) => {
    const count = questions.flatMap((q) => q.options).filter((o) => o.primary === id).length
    expect(count).toBe(15)
  })
})

describe('validateQuiz', () => {
  it('rejects a misspelled color', () => {
    const broken: Question[] = structuredClone(questions)
    broken[0]!.options[0]!.primary = 'bleu' as ColorId
    expect(() => validateQuiz(broken, colors)).toThrow('bleu')
  })
})

describe('scoreQuiz', () => {
  it.each(colorIds)('gives %s a 100%% match when every answer favors it', (id) => {
    const answers = answerAll((q) => q.options.find((o) => o.primary === id || o.secondary === id))
    const result = scoreQuiz(answers, questions, colors)
    expect(result.color.id).toBe(id)
    expect(result.ranking[0]!.percent).toBe(100)
  })

  it('ranks all colors from best to worst match', () => {
    const { ranking, color, runnerUp } = scoreQuiz(answerAll((q) => q.options[0]), questions, colors)
    expect(ranking).toHaveLength(8)
    expect(ranking.map((r) => r.match)).toEqual(ranking.map((r) => r.match).sort((a, b) => b - a))
    expect([color, runnerUp]).toEqual([ranking[0]!.color, ranking[1]!.color])
  })

  it('breaks a tie by primary picks, then by the latest question', () => {
    const color = (id: string) => ({ ...colors[0]!, id }) as QuizColor<string>
    const three = ['x', 'y', 'z'].map(color)
    const option = (primary: string, secondary?: string): QuestionOption<string> => ({
      id: 'a',
      primary,
      secondary,
    })
    const quiz = (...options: QuestionOption<string>[]): Question<string>[] =>
      options.map((o, i) => ({ id: `q${i}`, chapter: '', options: [o] }))
    const winner = (qs: Question<string>[]) => {
      const all = Object.fromEntries(qs.map((q) => [q.id, 'a']))
      return scoreQuiz(all, qs, three).color.id
    }
    // Both reach a 100% match. x is favored later, but only y has a primary pick.
    const two = ['x', 'y'].map(color)
    const qs = quiz(option('y'), option('w', 'x'))
    const tied = scoreQuiz({ q0: 'a', q1: 'a' }, qs, two)
    expect(tied.ranking.map((r) => r.match)).toEqual([1, 1])
    expect(tied.color.id).toBe('y')
    // Equal primary picks: the later question decides.
    expect(winner(quiz(option('x'), option('y')))).toBe('y')
    expect(winner(quiz(option('y'), option('x')))).toBe('x')
  })

  it('refuses an incomplete quiz', () => {
    expect(() => scoreQuiz({}, questions, colors)).toThrow('q01')
  })

  it('gives every color a similar chance under random answers', () => {
    // Fixed random sequence, so this test cannot fail by chance.
    let state = 1
    const random = () => (state = (state * 48271) % 2147483647) / 2147483647
    const runs = 8000
    const wins = Object.fromEntries(colorIds.map((id) => [id, 0])) as Record<ColorId, number>
    for (let i = 0; i < runs; i++) {
      const answers = answerAll((q) => q.options[Math.floor(random() * 4)])
      wins[scoreQuiz(answers, questions, colors).color.id]++
    }
    for (const id of colorIds) {
      expect(wins[id] / runs, id).toBeGreaterThan(0.1)
      expect(wins[id] / runs, id).toBeLessThan(0.15)
    }
  })
})
