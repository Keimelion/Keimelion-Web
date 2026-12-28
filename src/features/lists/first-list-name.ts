import type { MessageId } from '@/lib/i18n/messages'
import { OccasionSlugs } from '@/lib/occasions/occasion-paper'
import type { OccasionSlug } from '@/lib/occasions/occasion-paper'

export const FIRST_LIST_NAME_IDS: Readonly<Record<OccasionSlug, MessageId>> = {
  [OccasionSlugs.WEDDING]: 'lists.first_visit.name_wedding',
  [OccasionSlugs.BIRTH]: 'lists.first_visit.name_birth',
  [OccasionSlugs.FIRST_HOME]: 'lists.first_visit.name_first_home',
  [OccasionSlugs.BIRTHDAY]: 'lists.first_visit.name_birthday',
  [OccasionSlugs.OTHER]: 'lists.first_visit.name_other',
}
