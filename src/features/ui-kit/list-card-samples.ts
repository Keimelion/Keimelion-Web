import type { EditorItem } from '@/features/list-editor/list-editor'
import type { MyList } from '@/features/lists/my-lists'
import type { MessageId } from '@/lib/i18n/messages'
import { OccasionSlugs } from '@/lib/occasions/occasion-paper'
import type { OccasionSlug } from '@/lib/occasions/occasion-paper'

interface ListCardSample {
  occasionSlug: OccasionSlug
  occasionLabelId: MessageId
  titleId: MessageId
  visibility: MyList['visibility']
  eventDate: string | null
  isShared: boolean
  giftCategorySlugs: readonly string[] | null
}

const SAMPLE_DATE = new Date('2026-11-01T00:00:00.000Z')
const SAMPLE_OWNER: NonNullable<MyList['owner']> = {
  id: 'lea',
  email: 'lea@example.com',
  username: 'Léa',
  avatar: null,
}

export const LIST_CARD_SAMPLES: readonly ListCardSample[] = [
  {
    occasionSlug: OccasionSlugs.WEDDING,
    occasionLabelId: 'dev.kit.occasions.wedding',
    titleId: 'dev.kit.countdown.wedding_title',
    visibility: 'public',
    eventDate: '2027-06-14',
    isShared: false,
    giftCategorySlugs: ['small-appliances', 'electronics', 'books-media', 'home-decor'],
  },
  {
    occasionSlug: OccasionSlugs.BIRTHDAY,
    occasionLabelId: 'dev.kit.occasions.birthday',
    titleId: 'dev.kit.occasions.birthday',
    visibility: 'private',
    eventDate: null,
    isShared: false,
    giftCategorySlugs: [],
  },
  {
    occasionSlug: OccasionSlugs.BIRTH,
    occasionLabelId: 'dev.kit.occasions.birth',
    titleId: 'dev.kit.occasions.birth',
    visibility: 'private',
    eventDate: '2027-05-20',
    isShared: true,
    giftCategorySlugs: ['toys-games'],
  },
  {
    occasionSlug: OccasionSlugs.FIRST_HOME,
    occasionLabelId: 'dev.kit.occasions.first_home',
    titleId: 'dev.kit.occasions.first_home',
    visibility: 'public',
    eventDate: null,
    isShared: false,
    giftCategorySlugs: null,
  },
  {
    occasionSlug: OccasionSlugs.OTHER,
    occasionLabelId: 'dev.kit.occasions.any_moment',
    titleId: 'dev.kit.occasions.any_moment',
    visibility: 'private',
    eventDate: '2027-09-04',
    isShared: false,
    giftCategorySlugs: ['sports-leisure', 'beauty-health'],
  },
]

const NO_GIFT = 0

export function buildSampleList(sample: ListCardSample, title: string): MyList {
  return {
    id: sample.occasionSlug,
    title,
    slug: sample.occasionSlug,
    description: null,
    visibility: sample.visibility,
    occasionTypeId: sample.occasionSlug,
    eventDate: sample.eventDate,
    owner: SAMPLE_OWNER,
    collaborators: [],
    tags: [],
    personalNote: null,
    isInspiration: false,
    coverImage: null,
    language: null,
    createdAt: SAMPLE_DATE,
    updatedAt: SAMPLE_DATE,
    itemCount: sample.giftCategorySlugs?.length ?? NO_GIFT,
  }
}

export function buildSampleGifts(sample: ListCardSample): EditorItem[] | null {
  if (sample.giftCategorySlugs === null) return null
  return sample.giftCategorySlugs.map((categorySlug) => buildSampleGift(categorySlug))
}

function buildSampleGift(categorySlug: string): EditorItem {
  const timestamps = { createdAt: SAMPLE_DATE, updatedAt: SAMPLE_DATE }
  return {
    id: categorySlug,
    listId: categorySlug,
    itemId: categorySlug,
    quantityDesired: 1,
    quantityReservedTotal: 0,
    itemStatus: 'available',
    sortOrder: null,
    creatorNote: null,
    customName: null,
    customUrl: null,
    name: categorySlug,
    addedBy: null,
    item: {
      id: categorySlug,
      name: categorySlug,
      description: null,
      imageId: null,
      image: null,
      sources: [],
      categories: [
        { id: categorySlug, parentId: null, name: categorySlug, slug: categorySlug, depth: 0 },
      ],
      tags: [],
      ...timestamps,
    },
    ...timestamps,
  }
}
