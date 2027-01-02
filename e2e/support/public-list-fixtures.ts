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
const KEIMELION_CREATOR = {
  id: '7f1c2a4e-0b7d-4c35-9e21-3a8f5d6b7c90',
  username: 'keimelion',
  avatar: null,
}
const INES_CREATOR = {
  id: '8f1c2a4e-0b7d-4c35-9e21-3a8f5d6b7c90',
  username: 'ines.a.la.maison',
  avatar: null,
}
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
  > &
    Partial<PublicListFixture>,
): PublicListsGetResponseInput {
  return {
    list: {
      id: '50000000-0000-4000-8000-000000000001',
      owner: { id: OWNER_ID, username: 'Léa', avatar: null },
      tags: [],
      personalNote: 'Thank you for being there with us.',
      language: null,
      creator: null,
      createdAt: FIXTURE_TIMESTAMP,
      updatedAt: FIXTURE_TIMESTAMP,
      ...input,
    },
  }
}

export const WEDDING_LIST_RESPONSE = publicList({
  slug: WEDDING_SLUG,
  title: WEDDING_TITLE,
  description: 'Thank you for being part of it.\nReserve a gift so nobody buys it twice.',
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

export const OCCASION_LIST_RESPONSES: ReadonlyMap<string, PublicListsGetResponseInput> = new Map(
  OCCASION_TYPES_RESPONSE.map(({ id, label }) => [
    buildOccasionListSlug(label),
    {
      list: {
        ...WEDDING_LIST_RESPONSE.list,
        slug: buildOccasionListSlug(label),
        occasionTypeId: id,
      },
    },
  ]),
)

export function buildOccasionListSlug(occasionLabel: string): string {
  return `list-for-${occasionLabel.toLowerCase().replaceAll(' ', '-')}`
}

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
  language: 'en',
  creator: KEIMELION_CREATOR,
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

const TABLE: CategoryFixture = {
  id: '40000000-0000-4000-8000-000000000002',
  parentId: null,
  name: 'Table',
  slug: 'table',
  depth: 0,
}

const FRENCH_GIFTS = [
  { name: 'Cocotte en fonte 24 cm', price: '89.00', note: 'elle passe du four à la table' },
  { name: 'Assiettes en grès, lot de 4', price: '48.00', note: 'assez belles pour recevoir' },
  { name: 'Monstera en pot', price: '34.00', note: null },
  { name: 'Lampe à poser', price: '129.00', note: 'la lumière douce qui manque au salon' },
  { name: 'Carafe et verres', price: '38.00', note: null },
  { name: 'Vase artisanal', price: '45.00', note: null },
  { name: 'Cafetière à piston', price: '29.00', note: 'simple, sans capsule' },
  { name: 'Livre de cuisine de saison', price: '25.00', note: null },
  { name: 'Plaid en laine', price: '75.00', note: null },
  { name: 'Planche en olivier', price: '32.00', note: null },
] as const

export const FRENCH_LIST_SLUG = 'une-cremaillere-qui-a-du-gout'
export const FRENCH_LIST_TITLE = 'Une crémaillère qui a du goût'
export const FRENCH_LIST_NOTE = "Tout ce qui m'a vraiment servi la première année."
export const FRENCH_GIFT_COUNT = FRENCH_GIFTS.length
export const FRENCH_BIRTH_LIST_COUNT = 11
const FRENCH_LIST_ID = '50000000-0000-4000-8000-000000000021'
const FRENCH_UPDATED_AT = '2026-12-02T10:00:00.000Z'
const FRENCH_DESCRIPTION = [
  "Pendre la crémaillère, c'est inviter les gens qu'on aime dans un lieu encore un peu vide. Cette liste part de là : de quoi recevoir dès le premier soir, sans transformer votre entrée en entrepôt.",
  "On a cherché des objets qui servent tous les jours et qui vieillissent bien. Une vraie cocotte plutôt qu'un gadget, des verres solides, un plaid qu'on sort tout l'hiver.",
  'Prenez la liste telle quelle ou gardez seulement ce qui vous ressemble : elle est faite pour être reprise.',
].join('\n\n')

function sequenceId(prefix: string, position: number): string {
  return `${prefix}0000000-0000-4000-8000-${String(position).padStart(12, '0')}`
}

export const FRENCH_LIST_RESPONSE = publicList({
  id: FRENCH_LIST_ID,
  slug: FRENCH_LIST_SLUG,
  title: FRENCH_LIST_TITLE,
  description: FRENCH_DESCRIPTION,
  occasionTypeId: occasionTypeId('first-apartment'),
  eventDate: null,
  isInspiration: true,
  language: 'fr',
  personalNote: FRENCH_LIST_NOTE,
  creator: INES_CREATOR,
  updatedAt: FRENCH_UPDATED_AT,
  items: FRENCH_GIFTS.map(({ name, price, note }, position) =>
    item({
      id: sequenceId('6', position),
      name,
      quantityDesired: 1,
      quantityReservedTotal: 0,
      creatorNote: note,
      sources: [source(sequenceId('7', position), price, 'https://shop.example/cadeau')],
      categories: [position % 2 === 0 ? KITCHEN : TABLE],
    }),
  ),
})

type InspirationSummaryFixture = InspirationListsListResponseInput['lists'][number]

const FRENCH_BIRTH_LISTS: InspirationSummaryFixture[] = Array.from(
  { length: FRENCH_BIRTH_LIST_COUNT },
  (_, position) => ({
    id: sequenceId('8', position),
    slug: `naissance-${String(position + 1)}`,
    title: `Une liste toute douce n° ${String(position + 1)}`,
    description: null,
    personalNote: null,
    language: 'fr',
    creator: KEIMELION_CREATOR,
    occasionType: { id: occasionTypeId('birth') ?? '', slug: 'birth', label: 'Birth', emoji: null },
    itemCount: 12,
    cover: null,
    createdAt: FIXTURE_TIMESTAMP,
    updatedAt: FIXTURE_TIMESTAMP,
  }),
)

export const INSPIRATION_LISTS_RESPONSE: InspirationListsListResponseInput = {
  lists: [
    {
      id: FRENCH_LIST_ID,
      slug: FRENCH_LIST_SLUG,
      title: FRENCH_LIST_TITLE,
      description: FRENCH_DESCRIPTION,
      personalNote: FRENCH_LIST_NOTE,
      language: 'fr',
      creator: INES_CREATOR,
      occasionType: {
        id: occasionTypeId('first-apartment') ?? '',
        slug: 'first-apartment',
        label: 'First apartment',
        emoji: null,
      },
      itemCount: FRENCH_GIFT_COUNT,
      cover: null,
      createdAt: FRENCH_UPDATED_AT,
      updatedAt: FRENCH_UPDATED_AT,
    },
    ...FRENCH_BIRTH_LISTS,
    {
      id: '50000000-0000-4000-8000-000000000001',
      slug: INSPIRATION_SLUG,
      title: INSPIRATION_TITLE,
      description: 'A calm, useful starter list. Take what you like.',
      personalNote: null,
      language: 'en',
      creator: KEIMELION_CREATOR,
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
