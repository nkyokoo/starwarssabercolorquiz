import type { QuizColor } from '../types'

/**
 * The 8 possible results. Their names and texts are in the language files in
 * `src/locales`.
 *
 * `hex` is a suggested blade color for the UI. `lore` in the language files is
 * background from Star Wars, and each wielder here is marked as canon or Legends.
 * The personality text (`traits`, `description`, `strength`, `challenge`) is this
 * quiz's own reading of that lore.
 */
export const colors: QuizColor[] = [
  {
    id: 'blue',
    hex: '#2E9BFF',
    wielders: [
      { id: 'obiWanKenobi', continuity: 'canon' },
      { id: 'anakinSkywalker', continuity: 'canon' },
    ],
  },
  {
    id: 'green',
    hex: '#3DDC5B',
    wielders: [
      { id: 'yoda', continuity: 'canon' },
      { id: 'quiGonJinn', continuity: 'canon' },
      { id: 'lukeSkywalker', continuity: 'canon' },
    ],
  },
  {
    id: 'purple',
    hex: '#A24BFF',
    wielders: [
      { id: 'maceWindu', continuity: 'canon' },
    ],
  },
  {
    id: 'yellow',
    hex: '#FFD92E',
    wielders: [
      { id: 'jediTempleGuards', continuity: 'canon' },
      { id: 'rey', continuity: 'canon' },
    ],
  },
  {
    id: 'orange',
    hex: '#FF8A1F',
    wielders: [
      { id: 'yaddle', continuity: 'legends' },
      { id: 'ploKoon', continuity: 'legends' },
    ],
  },
  {
    id: 'red',
    hex: '#FF2A2A',
    wielders: [
      { id: 'darthVader', continuity: 'canon' },
      { id: 'darthMaul', continuity: 'canon' },
    ],
  },
  {
    id: 'white',
    hex: '#F4F8FF',
    wielders: [
      { id: 'ahsokaTano', continuity: 'canon' },
    ],
  },
  {
    id: 'black',
    hex: '#15151C',
    wielders: [
      { id: 'tarreVizsla', continuity: 'canon' },
      { id: 'boKatanKryze', continuity: 'canon' },
      { id: 'dinDjarin', continuity: 'canon' },
    ],
  },
]
