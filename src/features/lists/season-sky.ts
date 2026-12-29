import { Seasons } from '@/features/lists/season'
import type { Season } from '@/features/lists/season'

export const SKY_CLASS_NAMES: Readonly<Record<Season, string>> = {
  [Seasons.WINTER]: 'bg-sky-winter',
  [Seasons.SPRING]: 'bg-sky-spring',
  [Seasons.SUMMER]: 'bg-sky-summer',
  [Seasons.AUTUMN]: 'bg-sky-autumn',
}
