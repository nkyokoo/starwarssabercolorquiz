/** The ids of the 8 built-in colors. */
export type ColorId =
  | 'blue'
  | 'green'
  | 'purple'
  | 'yellow'
  | 'orange'
  | 'red'
  | 'white'
  | 'black'

export interface Wielder {
  /** Key in `wielders` in the language files. */
  id: string
  continuity: 'canon' | 'legends'
}

/** One possible result. `Id` is the set of color ids the quiz uses. */
export interface QuizColor<Id extends string = ColorId> {
  id: Id
  /** Suggested blade color for the UI. */
  hex: string
  wielders: Wielder[]
}

export interface QuestionOption<Id extends string = ColorId> {
  id: string
  /** This color gets 2 points. */
  primary: Id
  /** This color gets 1 point. */
  secondary?: Id
}

export interface Question<Id extends string = ColorId> {
  id: string
  /** Key in `chapters` in the language files. */
  chapter: string
  options: QuestionOption<Id>[]
}

/** Question id to the id of the chosen option. */
export type Answers = Record<string, string>

export interface RankingEntry<Id extends string = ColorId> {
  color: QuizColor<Id>
  points: number
  /** Points as a share of the most this color could get, from 0 to 1. */
  match: number
  /** `match` as a whole percentage. */
  percent: number
}

export interface QuizResult<Id extends string = ColorId> {
  color: QuizColor<Id>
  runnerUp: QuizColor<Id>
  /** True when first and second place are within 5 percentage points. */
  isClose: boolean
  /** All colors, best match first. */
  ranking: RankingEntry<Id>[]
}

export type QuizStatus = 'idle' | 'active' | 'complete'

export interface QuizProgress {
  /** Position of the current question, starting at 1. */
  current: number
  answered: number
  total: number
  percent: number
}
