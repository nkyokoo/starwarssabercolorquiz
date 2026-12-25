import { computed, readonly, ref, watch } from 'vue'
import type {
  Answers,
  ColorId,
  Question,
  QuizColor,
  QuizProgress,
  QuizResult,
  QuizStatus,
} from '../types'
import { colors as defaultColors } from '../data/colors'
import { questions as defaultQuestions } from '../data/questions'
import { scoreQuiz, validateQuiz } from '../engine/scoring'
import { createSeed, shuffleQuestions } from '../engine/shuffle'

export interface LightsaberQuizOptions<Id extends string = ColorId> {
  /**
   * Randomize the order on each start: `true` for questions and options,
   * `'options'` to keep the questions in story order. Default: false.
   */
  shuffle?: boolean | 'options'
  /** Save progress in localStorage under this key. */
  storageKey?: string
  /** Replace the built-in questions. */
  questions?: readonly Question<Id>[]
  /** Replace the built-in colors. */
  colors?: readonly QuizColor<Id>[]
}

interface SavedState {
  status: QuizStatus
  currentIndex: number
  answers: Answers
  seed: number | null
}

/**
 * The whole quiz as reactive state plus actions. It renders nothing.
 * Every call creates an independent quiz.
 */
export function useLightsaberQuiz<Id extends string = ColorId>(
  options: LightsaberQuizOptions<Id> = {},
) {
  const { shuffle = false, storageKey } = options
  // The built-in content uses ColorId. validateQuiz catches a mix of custom
  // questions and built-in colors (or the reverse) that do not fit together.
  const questions = options.questions ??
    (defaultQuestions as readonly Question<string>[] as readonly Question<Id>[])
  const colors = options.colors ??
    (defaultColors as readonly QuizColor<string>[] as readonly QuizColor<Id>[])
  validateQuiz(questions, colors)

  const status = ref<QuizStatus>('idle')
  const currentIndex = ref(0)
  const answers = ref<Answers>({})
  const seed = ref<number | null>(null)

  const inOrder = (seed: number | null) =>
    seed === null ? questions : shuffleQuestions(questions, seed, shuffle === 'options')
  const orderedQuestions = computed(() => inOrder(seed.value))
  const total = questions.length

  const currentQuestion = computed<Question<Id> | null>(() =>
    status.value === 'active' ? (orderedQuestions.value[currentIndex.value] ?? null) : null,
  )
  const selectedOptionId = computed<string | null>(() => {
    const question = currentQuestion.value
    return question ? (answers.value[question.id] ?? null) : null
  })
  const answeredCount = computed(() => Object.keys(answers.value).length)
  const progress = computed<QuizProgress>(() => ({
    current: currentIndex.value + 1,
    answered: answeredCount.value,
    total,
    percent: Math.round((answeredCount.value / total) * 100),
  }))
  const isLastQuestion = computed(() => currentIndex.value === total - 1)
  const canGoBack = computed(() => status.value === 'active' && currentIndex.value > 0)
  const canGoNext = computed(() => status.value === 'active' && selectedOptionId.value !== null)

  const result = computed<QuizResult<Id> | null>(() =>
    status.value === 'complete' ? scoreQuiz(answers.value, questions, colors) : null,
  )

  /** Starts from the first question and clears any earlier answers. */
  function start(): void {
    answers.value = {}
    currentIndex.value = 0
    seed.value = shuffle ? createSeed() : null
    status.value = 'active'
  }

  /** Records or changes the answer to the current question. Returns false if it is not valid. */
  function answer(optionId: string): boolean {
    const question = currentQuestion.value
    if (!question?.options.some((o) => o.id === optionId)) return false
    answers.value = { ...answers.value, [question.id]: optionId }
    return true
  }

  /** Moves on, or completes the quiz after the last question. Returns false if unanswered. */
  function next(): boolean {
    if (!canGoNext.value) return false
    if (isLastQuestion.value) status.value = 'complete'
    else currentIndex.value++
    return true
  }

  function back(): boolean {
    if (!canGoBack.value) return false
    currentIndex.value--
    return true
  }

  /** Clears everything and returns to the idle state. */
  function reset(): void {
    answers.value = {}
    currentIndex.value = 0
    seed.value = null
    status.value = 'idle'
  }

  if (storageKey) {
    const saved = load(storageKey, questions)
    if (saved) {
      answers.value = saved.answers
      // The questions may have changed since the save, so never resume past an unanswered one.
      const firstUnanswered = inOrder(saved.seed).findIndex((q) => !(q.id in saved.answers))
      currentIndex.value =
        firstUnanswered < 0 ? saved.currentIndex : Math.min(saved.currentIndex, firstUnanswered)
      seed.value = saved.seed
      status.value = saved.status
    }
    watch(
      [status, currentIndex, answers, seed],
      () =>
        save(storageKey, {
          status: status.value,
          currentIndex: currentIndex.value,
          answers: answers.value,
          seed: seed.value,
        }),
      { flush: 'sync' },
    )
  }

  return {
    // state
    status: readonly(status),
    currentQuestion,
    selectedOptionId,
    answers: readonly(answers),
    progress,
    isLastQuestion,
    canGoBack,
    canGoNext,
    result,
    // actions
    start,
    answer,
    next,
    back,
    reset,
  }
}

// Storage can be missing (server rendering) or blocked (private mode).
// The quiz still works then, it just does not remember progress.
function save(key: string, state: SavedState): void {
  try {
    if (state.status === 'idle') localStorage.removeItem(key)
    else localStorage.setItem(key, JSON.stringify(state))
  } catch {
    // Not saved.
  }
}

/** Reads saved progress, or returns null if it is absent or no longer fits the questions. */
function load(key: string, questions: readonly Question<string>[]): SavedState | null {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return null
    // The shape is a guess until the checks below pass.
    const { status, currentIndex, answers, seed } = JSON.parse(raw) as SavedState
    const byId = new Map(questions.map((q) => [q.id, q]))
    const answersFit = Object.entries(answers).every(([questionId, optionId]) =>
      byId.get(questionId)?.options.some((o) => o.id === optionId),
    )
    const count = Object.keys(answers).length
    const positionFits =
      Number.isInteger(currentIndex) &&
      currentIndex >= 0 &&
      currentIndex < questions.length
    const statusFits =
      status === 'active' || (status === 'complete' && count === questions.length)
    const seedFits = seed === null || Number.isInteger(seed)
    return answersFit && positionFits && statusFits && seedFits
      ? { status, currentIndex, answers, seed }
      : null
  } catch {
    return null
  }
}
