import {
  BikeIcon,
  BookIcon,
  CandleIcon,
  CasseroleIcon,
  GiftIcon,
  GlobeIcon,
  HeadphonesIcon,
  LampIcon,
  TeacupIcon,
  TeddyBearIcon,
} from '@/components/icons'
import type { LineIconProps } from '@/components/icons'
import { OccasionPapers } from '@/lib/occasions/occasion-paper'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'

export interface GiftThumbStyle {
  paper: OccasionPaper
  icon: React.ComponentType<LineIconProps>
}

const CATEGORY_THUMB_STYLES: ReadonlyMap<string, GiftThumbStyle> = new Map([
  ['electronics', { paper: OccasionPapers.SKY, icon: HeadphonesIcon }],
  ['audio', { paper: OccasionPapers.SKY, icon: HeadphonesIcon }],
  ['travel', { paper: OccasionPapers.SKY, icon: GlobeIcon }],
  ['home-decor', { paper: OccasionPapers.LILAC, icon: LampIcon }],
  ['small-appliances', { paper: OccasionPapers.MUSTARD, icon: CasseroleIcon }],
  ['food-beverages', { paper: OccasionPapers.MUSTARD, icon: TeacupIcon }],
  ['books-media', { paper: OccasionPapers.ROSE, icon: BookIcon }],
  ['beauty-health', { paper: OccasionPapers.ROSE, icon: CandleIcon }],
  ['sports-leisure', { paper: OccasionPapers.MINT, icon: BikeIcon }],
  ['toys-games', { paper: OccasionPapers.MINT, icon: TeddyBearIcon }],
  ['board-games', { paper: OccasionPapers.MINT, icon: TeddyBearIcon }],
])

const UNCATEGORISED_THUMB_STYLE: GiftThumbStyle = { paper: OccasionPapers.LILAC, icon: GiftIcon }

export function getGiftThumbStyle(categorySlugs: readonly string[]): GiftThumbStyle {
  return (
    categorySlugs
      .map((slug) => CATEGORY_THUMB_STYLES.get(slug))
      .find((style) => style !== undefined) ?? UNCATEGORISED_THUMB_STYLE
  )
}
