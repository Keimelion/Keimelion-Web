import { OccasionPapers } from '@/lib/occasions/occasion-paper'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'

export const OG_PAPER_COLORS: Readonly<Record<OccasionPaper, string>> = {
  [OccasionPapers.LILAC]: 'rgb(205, 184, 245)',
  [OccasionPapers.ROSE]: 'rgb(247, 184, 200)',
  [OccasionPapers.SKY]: 'rgb(159, 203, 242)',
  [OccasionPapers.MUSTARD]: 'rgb(242, 191, 61)',
  [OccasionPapers.MINT]: 'rgb(168, 224, 192)',
}

export const OG_INK_COLOR = 'rgb(28, 26, 51)'
export const OG_BRAND_COLOR = 'rgb(179, 32, 76)'
export const OG_HAND_COLOR = 'rgb(138, 21, 56)'
export const OG_RIBBON_COLOR = 'rgb(255, 250, 240)'
