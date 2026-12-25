import type { Answers, Question, QuestionOption, QuizColor, QuizResult } from '../types'

export const PRIMARY_POINTS = 2
export const SECONDARY_POINTS = 1

/** Points that one option gives to one color. */
function pointsFor<Id extends string>(option: QuestionOption<Id>, colorId: Id): number {
  if (option.primary === colorId) return PRIMARY_POINTS
  if (option.secondary === colorId) return SECONDARY_POINTS
  return 0
}

/**
 * Throws if the quiz data has a mistake that would break scoring,
 * such as a misspelled color or a duplicate id.
 */
export function validateQuiz<Id extends string>(
  questions: readonly Question<Id>[],
  colors: readonly QuizColor<Id>[],
): void {
  if (!questions.length) throw new Error('The quiz needs at least one question.')
  if (colors.length < 2) throw new Error('The quiz needs at least two colors.')

  const colorIds = new Set(colors.map((c) => c.id))
  if (colorIds.size !== colors.length) throw new Error('Two colors share an id.')

  const questionIds = new Set()
  for (const question of questions) {
    if (questionIds.has(question.id)) throw new Error(`Duplicate question id "${question.id}".`)
    questionIds.add(question.id)
    if (!question.options.length) throw new Error(`Question "${question.id}" has no options.`)

    const optionIds = new Set()
    for (const option of question.options) {
      const where = `Option "${option.id}" of question "${question.id}"`
      if (optionIds.has(option.id)) throw new Error(`${where} is a duplicate id.`)
      optionIds.add(option.id)
      if (!colorIds.has(option.primary)) {
        throw new Error(`${where} has an unknown primary color "${option.primary}".`)
      }
      if (option.secondary != null && !colorIds.has(option.secondary)) {
        throw new Error(`${where} has an unknown secondary color "${option.secondary}".`)
      }
      if (option.primary === option.secondary) {
        throw new Error(`${where} uses the same color twice.`)
      }
    }
  }
}

/**
 * Turns a full set of answers into a result.
 *
 * Colors are ranked by `match`: the points a color got, as a share of the most
 * it could have got. A tie goes to the color with more primary picks, then to
 * the one favored by the latest question that tells them apart.
 * Throws if a question has no valid answer.
 */
export function scoreQuiz<Id extends string>(
  answers: Answers,
  questions: readonly Question<Id>[],
  colors: readonly QuizColor<Id>[],
): QuizResult<Id> {
  const picks = questions.map((question) => {
    const option = question.options.find((o) => o.id === answers[question.id])
    if (!option) throw new Error(`Question "${question.id}" has no valid answer.`)
    return option
  })

  const entries = colors.map((color) => {
    const points = picks.reduce((sum, option) => sum + pointsFor(option, color.id), 0)
    const maxPoints = questions.reduce(
      (sum, q) => sum + Math.max(...q.options.map((o) => pointsFor(o, color.id))),
      0,
    )
    const match = maxPoints ? points / maxPoints : 0
    return {
      color,
      points,
      match,
      percent: Math.round(match * 100),
      primaryPicks: picks.filter((option) => option.primary === color.id).length,
    }
  })

  entries.sort((a, b) => {
    if (a.match !== b.match) return b.match - a.match
    if (a.primaryPicks !== b.primaryPicks) return b.primaryPicks - a.primaryPicks
    for (let i = picks.length - 1; i >= 0; i--) {
      const diff = pointsFor(picks[i]!, b.color.id) - pointsFor(picks[i]!, a.color.id)
      if (diff) return diff
    }
    return 0
  })

  const ranking = entries.map(({ primaryPicks, ...entry }) => entry)
  const [first, second] = ranking
  if (!first || !second) throw new Error('The quiz needs at least two colors.')
  return {
    color: first.color,
    runnerUp: second.color,
    isClose: first.match - second.match <= 0.05,
    ranking,
  }
}
