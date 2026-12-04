import type { OccasionTypesListResponseParsed } from '@keimelion/sdk/schemas'
import type { MessageId } from '@/lib/i18n/messages'
import { OccasionSlugs } from '@/lib/occasions/occasion-paper'

type OccasionType = OccasionTypesListResponseParsed[number]

export interface InspirationCard {
  occasion: OccasionType
  titleId: MessageId
}

const INSPIRATION_TITLE_IDS: ReadonlyMap<string, MessageId> = new Map<string, MessageId>([
  [OccasionSlugs.WEDDING, 'home.inspiration.wedding_title'],
  [OccasionSlugs.BIRTH, 'home.inspiration.birth_title'],
  [OccasionSlugs.FIRST_HOME, 'home.inspiration.first_home_title'],
  [OccasionSlugs.BIRTHDAY, 'home.inspiration.birthday_title'],
  [OccasionSlugs.OTHER, 'home.inspiration.other_title'],
])

const INSPIRATION_ORDER: readonly string[] = [...INSPIRATION_TITLE_IDS.keys()]

export function buildInspirationCards(
  occasionTypes: OccasionTypesListResponseParsed,
): InspirationCard[] {
  return INSPIRATION_ORDER.flatMap((slug) => {
    const occasion = occasionTypes.find((occasionType) => occasionType.slug === slug)
    const titleId = INSPIRATION_TITLE_IDS.get(slug)
    if (occasion === undefined || titleId === undefined) return []
    return [{ occasion, titleId }]
  })
}
