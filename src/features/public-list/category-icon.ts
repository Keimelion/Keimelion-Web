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

type LineIcon = React.ComponentType<LineIconProps>

const CATEGORY_ICONS: ReadonlyMap<string, LineIcon> = new Map<string, LineIcon>([
  ['electronics', HeadphonesIcon],
  ['audio', HeadphonesIcon],
  ['home-decor', LampIcon],
  ['small-appliances', CasseroleIcon],
  ['books-media', BookIcon],
  ['sports-leisure', BikeIcon],
  ['beauty-health', CandleIcon],
  ['toys-games', TeddyBearIcon],
  ['board-games', TeddyBearIcon],
  ['food-beverages', TeacupIcon],
  ['travel', GlobeIcon],
])

export function getCategoryIcon(categorySlugs: readonly string[]): LineIcon {
  return (
    categorySlugs.map((slug) => CATEGORY_ICONS.get(slug)).find((icon) => icon !== undefined) ??
    GiftIcon
  )
}
