import type { ShapeProps } from '@/components/icons/shape-props'
import {
  CookingPot,
  DressForm,
  GiftBox,
  HotAirBalloon,
  Lamp,
  Lipstick,
  PaperBag,
  RetroTv,
  Robot,
  RollerSkate,
  StandingBooks,
} from './components/category-objects'

export interface CategoryLook {
  object: React.ComponentType<ShapeProps>
  colorClassName: string
  stageClassName: string
}

const KITCHEN_LOOK: CategoryLook = {
  object: CookingPot,
  colorClassName: 'bg-category-kitchen',
  stageClassName: 'bg-category-kitchen-stage',
}

const ELECTRONICS_LOOK: CategoryLook = {
  object: RetroTv,
  colorClassName: 'bg-category-electronics',
  stageClassName: 'bg-category-electronics-stage',
}

const GAMES_LOOK: CategoryLook = {
  object: Robot,
  colorClassName: 'bg-category-games',
  stageClassName: 'bg-category-games-stage',
}

const CATEGORY_LOOKS: ReadonlyMap<string, CategoryLook> = new Map([
  ['electronics', ELECTRONICS_LOOK],
  ['audio', ELECTRONICS_LOOK],
  [
    'fashion-accessories',
    {
      object: DressForm,
      colorClassName: 'bg-category-fashion',
      stageClassName: 'bg-category-fashion-stage',
    },
  ],
  [
    'home-decor',
    {
      object: Lamp,
      colorClassName: 'bg-category-home',
      stageClassName: 'bg-category-home-stage',
    },
  ],
  ['small-appliances', KITCHEN_LOOK],
  ['food-beverages', KITCHEN_LOOK],
  [
    'books-media',
    {
      object: StandingBooks,
      colorClassName: 'bg-category-books',
      stageClassName: 'bg-category-books-stage',
    },
  ],
  [
    'sports-leisure',
    {
      object: RollerSkate,
      colorClassName: 'bg-category-sport',
      stageClassName: 'bg-category-sport-stage',
    },
  ],
  [
    'beauty-health',
    {
      object: Lipstick,
      colorClassName: 'bg-category-beauty',
      stageClassName: 'bg-category-beauty-stage',
    },
  ],
  ['toys-games', GAMES_LOOK],
  ['board-games', GAMES_LOOK],
  [
    'travel',
    {
      object: HotAirBalloon,
      colorClassName: 'bg-category-travel',
      stageClassName: 'bg-category-travel-stage',
    },
  ],
])

export const ALL_CATEGORIES_LOOK: CategoryLook = {
  object: GiftBox,
  colorClassName: 'bg-category-all',
  stageClassName: 'bg-category-all-stage',
}

export const NEUTRAL_LOOK: CategoryLook = {
  object: PaperBag,
  colorClassName: 'bg-category-neutral',
  stageClassName: 'bg-category-neutral-stage',
}

export function getCategoryLook(categorySlugs: readonly string[]): CategoryLook {
  return (
    categorySlugs.map((slug) => CATEGORY_LOOKS.get(slug)).find((look) => look !== undefined) ??
    NEUTRAL_LOOK
  )
}

export function getStageLook(categorySlug: string | null): CategoryLook {
  return categorySlug === null ? ALL_CATEGORIES_LOOK : getCategoryLook([categorySlug])
}
