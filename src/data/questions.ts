import type { Question } from '../types'

/**
 * The 30 quiz questions. Their text is in the language files in `src/locales`.
 *
 * Each option gives 2 points to its `primary` color and 1 to its `secondary`.
 *
 * Two rules keep the quiz fair, and the tests check both:
 *   1. The four options of a question use all 8 colors exactly once.
 *   2. Across the quiz, every color is primary equally often (15 times).
 *
 * The chapters follow a Jedi's life, from the Gathering on Ilum to the end of the war.
 * Keep the ids stable once people have saved progress, because saved answers
 * refer to them.
 */
export const questions: Question[] = [
  {
    id: 'q01',
    chapter: 'gathering',
    options: [
      { id: 'a', primary: 'blue', secondary: 'yellow' },
      { id: 'b', primary: 'green', secondary: 'white' },
      { id: 'c', primary: 'purple', secondary: 'black' },
      { id: 'd', primary: 'red', secondary: 'orange' },
    ],
  },
  {
    id: 'q02',
    chapter: 'gathering',
    options: [
      { id: 'a', primary: 'black', secondary: 'purple' },
      { id: 'b', primary: 'yellow', secondary: 'blue' },
      { id: 'c', primary: 'orange', secondary: 'red' },
      { id: 'd', primary: 'white', secondary: 'green' },
    ],
  },
  {
    id: 'q03',
    chapter: 'gathering',
    options: [
      { id: 'a', primary: 'green', secondary: 'yellow' },
      { id: 'b', primary: 'purple', secondary: 'white' },
      { id: 'c', primary: 'blue', secondary: 'orange' },
      { id: 'd', primary: 'red', secondary: 'black' },
    ],
  },
  {
    id: 'q04',
    chapter: 'gathering',
    options: [
      { id: 'a', primary: 'white', secondary: 'purple' },
      { id: 'b', primary: 'black', secondary: 'red' },
      { id: 'c', primary: 'yellow', secondary: 'green' },
      { id: 'd', primary: 'orange', secondary: 'blue' },
    ],
  },
  {
    id: 'q05',
    chapter: 'gathering',
    options: [
      { id: 'a', primary: 'green', secondary: 'orange' },
      { id: 'b', primary: 'blue', secondary: 'white' },
      { id: 'c', primary: 'black', secondary: 'yellow' },
      { id: 'd', primary: 'red', secondary: 'purple' },
    ],
  },
  {
    id: 'q06',
    chapter: 'temple',
    options: [
      { id: 'a', primary: 'white', secondary: 'blue' },
      { id: 'b', primary: 'orange', secondary: 'green' },
      { id: 'c', primary: 'purple', secondary: 'red' },
      { id: 'd', primary: 'yellow', secondary: 'black' },
    ],
  },
  {
    id: 'q07',
    chapter: 'temple',
    options: [
      { id: 'a', primary: 'orange', secondary: 'yellow' },
      { id: 'b', primary: 'blue', secondary: 'black' },
      { id: 'c', primary: 'purple', secondary: 'red' },
      { id: 'd', primary: 'green', secondary: 'white' },
    ],
  },
  {
    id: 'q08',
    chapter: 'temple',
    options: [
      { id: 'a', primary: 'white', secondary: 'green' },
      { id: 'b', primary: 'red', secondary: 'purple' },
      { id: 'c', primary: 'black', secondary: 'blue' },
      { id: 'd', primary: 'yellow', secondary: 'orange' },
    ],
  },
  {
    id: 'q09',
    chapter: 'temple',
    options: [
      { id: 'a', primary: 'white', secondary: 'yellow' },
      { id: 'b', primary: 'red', secondary: 'black' },
      { id: 'c', primary: 'green', secondary: 'purple' },
      { id: 'd', primary: 'blue', secondary: 'orange' },
    ],
  },
  {
    id: 'q10',
    chapter: 'temple',
    options: [
      { id: 'a', primary: 'purple', secondary: 'green' },
      { id: 'b', primary: 'orange', secondary: 'blue' },
      { id: 'c', primary: 'yellow', secondary: 'white' },
      { id: 'd', primary: 'black', secondary: 'red' },
    ],
  },
  {
    id: 'q11',
    chapter: 'cloneWars',
    options: [
      { id: 'a', primary: 'blue', secondary: 'yellow' },
      { id: 'b', primary: 'green', secondary: 'white' },
      { id: 'c', primary: 'purple', secondary: 'black' },
      { id: 'd', primary: 'red', secondary: 'orange' },
    ],
  },
  {
    id: 'q12',
    chapter: 'cloneWars',
    options: [
      { id: 'a', primary: 'black', secondary: 'purple' },
      { id: 'b', primary: 'yellow', secondary: 'blue' },
      { id: 'c', primary: 'orange', secondary: 'red' },
      { id: 'd', primary: 'white', secondary: 'green' },
    ],
  },
  {
    id: 'q13',
    chapter: 'cloneWars',
    options: [
      { id: 'a', primary: 'green', secondary: 'yellow' },
      { id: 'b', primary: 'purple', secondary: 'white' },
      { id: 'c', primary: 'blue', secondary: 'orange' },
      { id: 'd', primary: 'red', secondary: 'black' },
    ],
  },
  {
    id: 'q14',
    chapter: 'cloneWars',
    options: [
      { id: 'a', primary: 'white', secondary: 'purple' },
      { id: 'b', primary: 'black', secondary: 'red' },
      { id: 'c', primary: 'yellow', secondary: 'green' },
      { id: 'd', primary: 'orange', secondary: 'blue' },
    ],
  },
  {
    id: 'q15',
    chapter: 'cloneWars',
    options: [
      { id: 'a', primary: 'green', secondary: 'orange' },
      { id: 'b', primary: 'blue', secondary: 'white' },
      { id: 'c', primary: 'black', secondary: 'yellow' },
      { id: 'd', primary: 'red', secondary: 'purple' },
    ],
  },
  {
    id: 'q16',
    chapter: 'fall',
    options: [
      { id: 'a', primary: 'white', secondary: 'blue' },
      { id: 'b', primary: 'orange', secondary: 'green' },
      { id: 'c', primary: 'purple', secondary: 'red' },
      { id: 'd', primary: 'yellow', secondary: 'black' },
    ],
  },
  {
    id: 'q17',
    chapter: 'fall',
    options: [
      { id: 'a', primary: 'orange', secondary: 'yellow' },
      { id: 'b', primary: 'blue', secondary: 'black' },
      { id: 'c', primary: 'purple', secondary: 'red' },
      { id: 'd', primary: 'green', secondary: 'white' },
    ],
  },
  {
    id: 'q18',
    chapter: 'fall',
    options: [
      { id: 'a', primary: 'white', secondary: 'green' },
      { id: 'b', primary: 'red', secondary: 'purple' },
      { id: 'c', primary: 'black', secondary: 'blue' },
      { id: 'd', primary: 'yellow', secondary: 'orange' },
    ],
  },
  {
    id: 'q19',
    chapter: 'fall',
    options: [
      { id: 'a', primary: 'white', secondary: 'yellow' },
      { id: 'b', primary: 'red', secondary: 'black' },
      { id: 'c', primary: 'green', secondary: 'purple' },
      { id: 'd', primary: 'blue', secondary: 'orange' },
    ],
  },
  {
    id: 'q20',
    chapter: 'fall',
    options: [
      { id: 'a', primary: 'purple', secondary: 'green' },
      { id: 'b', primary: 'orange', secondary: 'blue' },
      { id: 'c', primary: 'yellow', secondary: 'white' },
      { id: 'd', primary: 'black', secondary: 'red' },
    ],
  },
  {
    id: 'q21',
    chapter: 'rebellion',
    options: [
      { id: 'a', primary: 'blue', secondary: 'yellow' },
      { id: 'b', primary: 'green', secondary: 'white' },
      { id: 'c', primary: 'purple', secondary: 'black' },
      { id: 'd', primary: 'red', secondary: 'orange' },
    ],
  },
  {
    id: 'q22',
    chapter: 'rebellion',
    options: [
      { id: 'a', primary: 'black', secondary: 'purple' },
      { id: 'b', primary: 'yellow', secondary: 'blue' },
      { id: 'c', primary: 'orange', secondary: 'red' },
      { id: 'd', primary: 'white', secondary: 'green' },
    ],
  },
  {
    id: 'q23',
    chapter: 'rebellion',
    options: [
      { id: 'a', primary: 'green', secondary: 'yellow' },
      { id: 'b', primary: 'purple', secondary: 'white' },
      { id: 'c', primary: 'blue', secondary: 'orange' },
      { id: 'd', primary: 'red', secondary: 'black' },
    ],
  },
  {
    id: 'q24',
    chapter: 'rebellion',
    options: [
      { id: 'a', primary: 'white', secondary: 'purple' },
      { id: 'b', primary: 'black', secondary: 'red' },
      { id: 'c', primary: 'yellow', secondary: 'green' },
      { id: 'd', primary: 'orange', secondary: 'blue' },
    ],
  },
  {
    id: 'q25',
    chapter: 'rebellion',
    options: [
      { id: 'a', primary: 'green', secondary: 'orange' },
      { id: 'b', primary: 'blue', secondary: 'white' },
      { id: 'c', primary: 'black', secondary: 'yellow' },
      { id: 'd', primary: 'red', secondary: 'purple' },
    ],
  },
  {
    id: 'q26',
    chapter: 'destiny',
    options: [
      { id: 'a', primary: 'white', secondary: 'blue' },
      { id: 'b', primary: 'orange', secondary: 'green' },
      { id: 'c', primary: 'purple', secondary: 'red' },
      { id: 'd', primary: 'yellow', secondary: 'black' },
    ],
  },
  {
    id: 'q27',
    chapter: 'destiny',
    options: [
      { id: 'a', primary: 'orange', secondary: 'yellow' },
      { id: 'b', primary: 'blue', secondary: 'black' },
      { id: 'c', primary: 'purple', secondary: 'red' },
      { id: 'd', primary: 'green', secondary: 'white' },
    ],
  },
  {
    id: 'q28',
    chapter: 'destiny',
    options: [
      { id: 'a', primary: 'white', secondary: 'green' },
      { id: 'b', primary: 'red', secondary: 'purple' },
      { id: 'c', primary: 'black', secondary: 'blue' },
      { id: 'd', primary: 'yellow', secondary: 'orange' },
    ],
  },
  {
    id: 'q29',
    chapter: 'destiny',
    options: [
      { id: 'a', primary: 'white', secondary: 'yellow' },
      { id: 'b', primary: 'red', secondary: 'black' },
      { id: 'c', primary: 'green', secondary: 'purple' },
      { id: 'd', primary: 'blue', secondary: 'orange' },
    ],
  },
  {
    id: 'q30',
    chapter: 'destiny',
    options: [
      { id: 'a', primary: 'purple', secondary: 'green' },
      { id: 'b', primary: 'orange', secondary: 'blue' },
      { id: 'c', primary: 'yellow', secondary: 'white' },
      { id: 'd', primary: 'black', secondary: 'red' },
    ],
  },
]
