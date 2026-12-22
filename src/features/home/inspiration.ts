import type {
  InspirationListSummaryParsed,
  OccasionTypesListResponseParsed,
} from '@keimelion/sdk/schemas'
import { buildStartListPath } from '@/features/lists/start-list-path'
import { buildInspirationPath } from '@/lib/app-paths'
import type { MessageId } from '@/lib/i18n/messages'
import type { TranslateFn } from '@/lib/i18n/use-translate'
import { OccasionSlugs } from '@/lib/occasions/occasion-paper'

export const HomeInspirationKinds = {
  LISTS: 'lists',
  OCCASIONS: 'occasions',
} as const

interface InspirationListsFound {
  kind: typeof HomeInspirationKinds.LISTS
  lists: InspirationListSummaryParsed[]
}

interface OccasionStartersFallback {
  kind: typeof HomeInspirationKinds.OCCASIONS
  occasionTypes: OccasionTypesListResponseParsed
}

export type HomeInspiration = InspirationListsFound | OccasionStartersFallback

export interface InspirationCard {
  id: string
  occasionSlug: string | null
  label: string
  title: string
  detail: string
  href: string
}

interface InspirationCardsInput {
  inspiration: HomeInspiration
  isSignedIn: boolean
  t: TranslateFn
}

const OCCASION_STARTER_TITLE_IDS: ReadonlyMap<string, MessageId> = new Map<string, MessageId>([
  [OccasionSlugs.WEDDING, 'home.inspiration.wedding_title'],
  [OccasionSlugs.BIRTH, 'home.inspiration.birth_title'],
  [OccasionSlugs.FIRST_HOME, 'home.inspiration.first_home_title'],
  [OccasionSlugs.BIRTHDAY, 'home.inspiration.birthday_title'],
  [OccasionSlugs.OTHER, 'home.inspiration.other_title'],
])

const OCCASION_STARTER_ORDER: readonly string[] = [...OCCASION_STARTER_TITLE_IDS.keys()]

export function buildInspirationCards({
  inspiration,
  isSignedIn,
  t,
}: InspirationCardsInput): InspirationCard[] {
  if (inspiration.kind === HomeInspirationKinds.LISTS) {
    return inspiration.lists.map((list) => toInspirationListCard(list, t))
  }
  return buildOccasionStarterCards({ occasionTypes: inspiration.occasionTypes, isSignedIn, t })
}

function toInspirationListCard(
  list: InspirationListSummaryParsed,
  t: TranslateFn,
): InspirationCard {
  return {
    id: list.id,
    occasionSlug: list.occasionType?.slug ?? null,
    label: list.occasionType?.label ?? t('home.inspiration.list_label'),
    title: list.title,
    detail: t('home.inspiration.gift_count', { count: list.itemCount }),
    href: buildInspirationPath(list.slug),
  }
}

interface OccasionStarterCardsInput {
  occasionTypes: OccasionTypesListResponseParsed
  isSignedIn: boolean
  t: TranslateFn
}

function buildOccasionStarterCards({
  occasionTypes,
  isSignedIn,
  t,
}: OccasionStarterCardsInput): InspirationCard[] {
  return OCCASION_STARTER_ORDER.flatMap((slug) => {
    const occasion = occasionTypes.find((occasionType) => occasionType.slug === slug)
    const titleId = OCCASION_STARTER_TITLE_IDS.get(slug)
    if (occasion === undefined || titleId === undefined) return []
    return [
      {
        id: occasion.id,
        occasionSlug: occasion.slug,
        label: occasion.label,
        title: t(titleId),
        detail: t('home.inspiration.start'),
        href: buildStartListPath({ occasionTypeId: occasion.id, isSignedIn }),
      },
    ]
  })
}
