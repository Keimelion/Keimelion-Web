import type {
  InspirationListsListResponseInput,
  PublicListsGetResponseInput,
} from '@keimelion/sdk/schemas'
import { OCCASION_TYPES_RESPONSE } from './api-fixtures'

type PublicListFixture = PublicListsGetResponseInput['list']
type PublicItemFixture = PublicListFixture['items'][number]
type ItemSourceFixture = PublicItemFixture['item']['sources'][number]
type CategoryFixture = PublicItemFixture['item']['categories'][number]

export const WEDDING_SLUG = 'lea-axel-wedding'
export const EMPTY_LIST_SLUG = 'our-first-flat'
export const BROKEN_LIST_SLUG = 'broken-list'
export const WEDDING_TITLE = "Léa & Axel's wedding"
export const TEA_SET_ID = '10000000-0000-4000-8000-000000000001'
export const CASSEROLE_ID = '10000000-0000-4000-8000-000000000002'
export const LAMP_ID = '10000000-0000-4000-8000-000000000003'
export const MONSTERA_ID = '10000000-0000-4000-8000-000000000004'
export const TEA_SET_SHOP_SOURCE_ID = '20000000-0000-4000-8000-000000000001'
export const TEA_SET_RAW_SHOP_URL = 'https://shop.example/tea-set?ref=raw'
export const INSPIRATION_SLUG = 'first-year-essentials'
export const INSPIRATION_TITLE = 'The first-year essentials'
export const STROLLER_ID = '10000000-0000-4000-8000-000000000011'
export const STROLLER_NAME = 'Convertible stroller'
export const STROLLER_CUSTOM_URL = 'https://shop.example/stroller'

const FIXTURE_TIMESTAMP = '2026-11-01T00:00:00.000Z'
const MS_PER_DAY = 24 * 60 * 60 * 1000
const CALENDAR_DATE_LENGTH = 10
const WEDDING_IN_DAYS = 200
const OWNER_ID = '6f1c2a4e-0b7d-4c35-9e21-3a8f5d6b7c90'
const KITCHEN: CategoryFixture = {
  id: '40000000-0000-4000-8000-000000000001',
  parentId: null,
  name: 'Kitchen',
  slug: 'kitchen',
  depth: 0,
}

interface ItemInput {
  id: string
  name: string
  quantityDesired: number
  quantityReservedTotal: number
  creatorNote: string | null
  sources: ItemSourceFixture[]
  categories: CategoryFixture[]
}

function occasionTypeId(slug: string): string | null {
  return OCCASION_TYPES_RESPONSE.find((occasionType) => occasionType.slug === slug)?.id ?? null
}

function calendarDateIn(days: number): string {
  return new Date(Date.now() + days * MS_PER_DAY).toISOString().slice(0, CALENDAR_DATE_LENGTH)
}

function source(id: string, price: string, sourceUrl: string | null): ItemSourceFixture {
  return {
    id,
    itemId: TEA_SET_ID,
    shopId: null,
    shop: null,
    sourceUrl,
    price,
    currency: 'EUR',
    createdAt: FIXTURE_TIMESTAMP,
    updatedAt: FIXTURE_TIMESTAMP,
  }
}

function item(input: ItemInput): PublicItemFixture {
  return {
    id: input.id,
    listId: '50000000-0000-4000-8000-000000000001',
    itemId: input.id,
    quantityDesired: input.quantityDesired,
    quantityReservedTotal: input.quantityReservedTotal,
    itemStatus: input.quantityReservedTotal >= input.quantityDesired ? 'reserved' : 'available',
    sortOrder: null,
    creatorNote: input.creatorNote,
    customName: null,
    customUrl: null,
    name: input.name,
    item: {
      id: input.id,
      name: input.name,
      description: null,
      imageId: null,
      image: null,
      sources: input.sources,
      categories: input.categories,
      tags: [],
      createdAt: FIXTURE_TIMESTAMP,
      updatedAt: FIXTURE_TIMESTAMP,
    },
    createdAt: FIXTURE_TIMESTAMP,
    updatedAt: FIXTURE_TIMESTAMP,
  }
}

function publicList(
  input: Pick<
    PublicListFixture,
    'slug' | 'title' | 'description' | 'occasionTypeId' | 'eventDate' | 'isInspiration' | 'items'
  >,
): PublicListsGetResponseInput {
  return {
    list: {
      id: '50000000-0000-4000-8000-000000000001',
      listStatus: 'active',
      owner: { id: OWNER_ID, username: 'Léa', avatar: null },
      tags: [],
      createdAt: FIXTURE_TIMESTAMP,
      updatedAt: FIXTURE_TIMESTAMP,
      ...input,
    },
  }
}

export const WEDDING_LIST_RESPONSE = publicList({
  slug: WEDDING_SLUG,
  title: WEDDING_TITLE,
  description: 'Thank you for being part of it. Reserve a gift so nobody buys it twice.',
  occasionTypeId: occasionTypeId('wedding'),
  eventDate: calendarDateIn(WEDDING_IN_DAYS),
  isInspiration: false,
  items: [
    item({
      id: TEA_SET_ID,
      name: 'Stoneware tea set for six',
      quantityDesired: 1,
      quantityReservedTotal: 0,
      creatorNote: 'for Sunday brunch',
      sources: [source(TEA_SET_SHOP_SOURCE_ID, '64.00', TEA_SET_RAW_SHOP_URL)],
      categories: [KITCHEN],
    }),
    item({
      id: CASSEROLE_ID,
      name: 'Cast-iron casserole, 24 cm',
      quantityDesired: 1,
      quantityReservedTotal: 1,
      creatorNote: 'the red one!',
      sources: [source('20000000-0000-4000-8000-000000000002', '89.00', null)],
      categories: [KITCHEN],
    }),
    item({
      id: LAMP_ID,
      name: 'Brass bedside lamp',
      quantityDesired: 6,
      quantityReservedTotal: 2,
      creatorNote: null,
      sources: [source('20000000-0000-4000-8000-000000000003', '120.00', null)],
      categories: [],
    }),
    item({
      id: MONSTERA_ID,
      name: 'Monstera deliciosa',
      quantityDesired: 1,
      quantityReservedTotal: 0,
      creatorNote: null,
      sources: [source('20000000-0000-4000-8000-000000000004', '39.00', null)],
      categories: [],
    }),
  ],
})

export const EMPTY_LIST_RESPONSE = publicList({
  slug: EMPTY_LIST_SLUG,
  title: 'Our first flat',
  description: null,
  occasionTypeId: occasionTypeId('first-apartment'),
  eventDate: null,
  isInspiration: false,
  items: [],
})

export const INSPIRATION_LIST_RESPONSE = publicList({
  slug: INSPIRATION_SLUG,
  title: INSPIRATION_TITLE,
  description: 'A calm, useful starter list. Take what you like.',
  occasionTypeId: occasionTypeId('birth'),
  eventDate: null,
  isInspiration: true,
  items: [
    {
      ...item({
        id: STROLLER_ID,
        name: STROLLER_NAME,
        quantityDesired: 1,
        quantityReservedTotal: 0,
        creatorNote: null,
        sources: [source('20000000-0000-4000-8000-000000000011', '349.00', null)],
        categories: [],
      }),
      customName: STROLLER_NAME,
      customUrl: STROLLER_CUSTOM_URL,
    },
    item({
      id: '10000000-0000-4000-8000-000000000012',
      name: 'Picture books, set of 5',
      quantityDesired: 2,
      quantityReservedTotal: 0,
      creatorNote: 'our favourite bedtime ones',
      sources: [source('20000000-0000-4000-8000-000000000012', '45.00', null)],
      categories: [],
    }),
  ],
})

export const INSPIRATION_LISTS_RESPONSE: InspirationListsListResponseInput = {
  lists: [
    {
      id: '50000000-0000-4000-8000-000000000011',
      slug: INSPIRATION_SLUG,
      title: INSPIRATION_TITLE,
      description: 'A calm, useful starter list. Take what you like.',
      occasionType: {
        id: occasionTypeId('birth') ?? '',
        slug: 'birth',
        label: 'Birth',
        emoji: null,
      },
      itemCount: 2,
      cover: null,
      createdAt: FIXTURE_TIMESTAMP,
      updatedAt: FIXTURE_TIMESTAMP,
    },
  ],
}
