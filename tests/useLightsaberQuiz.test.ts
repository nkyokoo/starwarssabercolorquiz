import { beforeEach, describe, expect, it, vi } from 'vitest'
import { questions, useLightsaberQuiz } from '../src/index'

type Quiz = ReturnType<typeof useLightsaberQuiz>

const KEY = 'quiz-test'

function answerRemaining(quiz: Quiz) {
  while (quiz.currentQuestion.value) {
    quiz.answer(quiz.currentQuestion.value.options[0]!.id)
    quiz.next()
  }
}

beforeEach(() => {
  const store = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => store.set(k, v),
    removeItem: (k: string) => store.delete(k),
  })
})

describe('useLightsaberQuiz', () => {
  it('runs from start to result', () => {
    const quiz = useLightsaberQuiz()
    expect(quiz.status.value).toBe('idle')
    expect(quiz.currentQuestion.value).toBeNull()

    quiz.start()
    expect(quiz.currentQuestion.value?.id).toBe('q01')
    expect(quiz.result.value).toBeNull()

    answerRemaining(quiz)
    expect(quiz.status.value).toBe('complete')
    expect(quiz.progress.value).toMatchObject({ answered: 30, total: 30, percent: 100 })
    expect(quiz.result.value?.color.id).toBeTruthy()
  })

  it('does not move on without a valid answer', () => {
    const quiz = useLightsaberQuiz()
    expect(quiz.answer('a')).toBe(false)
    quiz.start()
    expect(quiz.next()).toBe(false)
    expect(quiz.answer('nope')).toBe(false)
    expect(quiz.canGoNext.value).toBe(false)
    expect(quiz.answer('a')).toBe(true)
    expect(quiz.next()).toBe(true)
  })

  it('goes back and lets an answer be changed', () => {
    const quiz = useLightsaberQuiz()
    quiz.start()
    expect(quiz.back()).toBe(false)
    quiz.answer('a')
    quiz.next()
    quiz.back()
    expect(quiz.selectedOptionId.value).toBe('a')
    quiz.answer('b')
    expect(quiz.answers.value).toEqual({ q01: 'b' })
    expect(quiz.progress.value.answered).toBe(1)
  })

  it('shuffles without losing questions or options', () => {
    const quiz = useLightsaberQuiz({ shuffle: true })
    quiz.start()
    const seen: string[] = []
    while (quiz.currentQuestion.value) {
      const q = quiz.currentQuestion.value
      seen.push(q.id)
      expect(q.options.map((o) => o.id).sort()).toEqual(['a', 'b', 'c', 'd'])
      quiz.answer('a')
      quiz.next()
    }
    expect(new Set(seen).size).toBe(30)
    expect(seen).not.toEqual([...seen].sort())
  })

  it('can shuffle the options but keep the questions in story order', () => {
    const quiz = useLightsaberQuiz({ shuffle: 'options' })
    quiz.start()
    const seen: string[] = []
    const firstOptions = new Set<string>()
    while (quiz.currentQuestion.value) {
      seen.push(quiz.currentQuestion.value.id)
      firstOptions.add(quiz.currentQuestion.value.options[0]!.id)
      quiz.answer('a')
      quiz.next()
    }
    expect(seen).toEqual(questions.map((q) => q.id))
    expect(firstOptions.size).toBeGreaterThan(1)
  })

  it('resumes at the first unanswered question when the questions have changed', () => {
    const before = useLightsaberQuiz({ storageKey: KEY, questions: questions.slice(1) })
    before.start()
    while (before.answer('a') && !before.isLastQuestion.value) before.next()

    const after = useLightsaberQuiz({ storageKey: KEY })
    expect(after.currentQuestion.value?.id).toBe('q01')
    answerRemaining(after)
    expect(after.result.value).not.toBeNull()
  })

  it('resumes where you were after going back', () => {
    const first = useLightsaberQuiz({ storageKey: KEY })
    first.start()
    for (let i = 0; i < 5; i++) {
      first.answer('a')
      first.next()
    }
    first.back()
    first.back()
    expect(useLightsaberQuiz({ storageKey: KEY }).currentQuestion.value?.id).toBe('q04')
  })

  it('resumes saved progress in the same shuffled order', () => {
    const first = useLightsaberQuiz({ storageKey: KEY, shuffle: true })
    first.start()
    first.answer('c')
    first.next()

    const second = useLightsaberQuiz({ storageKey: KEY, shuffle: true })
    expect(second.status.value).toBe('active')
    expect(second.currentQuestion.value).toEqual(first.currentQuestion.value)
    expect(second.answers.value).toEqual(first.answers.value)

    second.reset()
    expect(localStorage.getItem(KEY)).toBeNull()
  })

  it.each([
    'not json',
    '{}',
    '{"status":"complete","currentIndex":29,"answers":{},"seed":null}',
    '{"status":"active","currentIndex":0,"answers":{"gone":"a"},"seed":null}',
  ])('ignores saved progress that does not fit: %s', (saved) => {
    localStorage.setItem(KEY, saved)
    expect(useLightsaberQuiz({ storageKey: KEY }).status.value).toBe('idle')
  })

  it('works when storage is unavailable', () => {
    vi.stubGlobal('localStorage', undefined)
    const quiz = useLightsaberQuiz({ storageKey: KEY })
    quiz.start()
    answerRemaining(quiz)
    expect(quiz.result.value).not.toBeNull()
  })
})
