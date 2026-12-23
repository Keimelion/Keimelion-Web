import type {
  ListDetailParsed,
  ListsGetItemsResponseParsed,
  ListsListResponseParsed,
  PublicListDetailParsed,
} from '@keimelion/sdk/schemas'

type ListsListEntryFixture = ListsListResponseParsed['items'][number]

type PublicListItemFixture = PublicListDetailParsed['items'][number]

type ItemSourceFixture = PublicListItemFixture['item']['sources'][number]

type ItemCategoryFixture = PublicListItemFixture['item']['categories'][number]

export const FIXTURE_DATE = new Date('2026-11-01T00:00:00.000Z')
export const LEA_ID = '6f1c2a4e-0b7d-4c35-9e21-3a8f5d6b7c90'
export const AXEL_ID = '2b3c4d5e-6f70-4812-9a3b-4c5d6e7f8091'
export const WEDDING_TYPE_ID = 'a1a1a1a1-a1a1-4a1a-8a1a-a1a1a1a1a1a1'
export const WEDDING_LIST_ID = 'c3c3c3c3-c3c3-4c3c-8c3c-c3c3c3c3c3c3'
export const WEDDING_SLUG = 'lea-axel-wedding'

export function buildPerson(id: string, username: string): NonNullable<ListDetailParsed['owner']> {
  return { id, email: `${username.toLowerCase()}@example.com`, username, avatar: null }
}

export function buildMyList(overrides: Partial<ListsListEntryFixture> = {}): ListsListEntryFixture {
  return { ...buildEditorList(overrides), itemCount: overrides.itemCount ?? 0 }
}

export function buildEditorList(overrides: Partial<ListDetailParsed> = {}): ListDetailParsed {
  return {
    id: WEDDING_LIST_ID,
    title: "Léa & Axel's wedding",
    slug: WEDDING_SLUG,
    description: null,
    visibility: 'private',
    occasionTypeId: WEDDING_TYPE_ID,
    eventDate: '2027-06-14',
    owner: buildPerson(LEA_ID, 'Léa'),
    collaborators: [
      {
        inviteId: null,
        user: buildPerson(AXEL_ID, 'Axel'),
        invitedEmail: null,
        status: 'accepted',
        role: 'editor',
        expiresAt: null,
      },
    ],
    tags: [],
    personalNote: null,
    isInspiration: false,
    coverImage: null,
    language: null,
    createdAt: FIXTURE_DATE,
    updatedAt: FIXTURE_DATE,
    ...overrides,
  }
}

export function buildSource(price: string | null, currency = 'EUR'): ItemSourceFixture {
  return {
    id: crypto.randomUUID(),
    itemId: crypto.randomUUID(),
    shopId: null,
    shop: null,
    sourceUrl: null,
    price,
    currency,
    createdAt: FIXTURE_DATE,
    updatedAt: FIXTURE_DATE,
  }
}

export function buildShopSource(price: string | null): ItemSourceFixture {
  return { ...buildSource(price), sourceUrl: 'https://shop.example/product?ref=raw' }
}

export function buildCategory(id: string, name: string): ItemCategoryFixture {
  return { id, parentId: null, name, slug: name.toLowerCase(), depth: 0 }
}

interface ListItemFixtureInput {
  id: string
  name: string
  sortOrder?: number | null
  quantityDesired?: number
  quantityReservedTotal?: number
  itemStatus?: PublicListItemFixture['itemStatus']
  creatorNote?: string | null
  sources?: ItemSourceFixture[]
  categories?: ItemCategoryFixture[]
}

export function buildListItem(input: ListItemFixtureInput): PublicListItemFixture {
  return {
    id: input.id,
    listId: WEDDING_LIST_ID,
    itemId: input.id,
    quantityDesired: input.quantityDesired ?? 1,
    quantityReservedTotal: input.quantityReservedTotal ?? 0,
    itemStatus: input.itemStatus ?? 'available',
    sortOrder: input.sortOrder ?? null,
    creatorNote: input.creatorNote ?? null,
    customName: null,
    customUrl: null,
    name: input.name,
    item: {
      id: input.id,
      name: input.name,
      description: null,
      imageId: null,
      image: null,
      sources: input.sources ?? [],
      categories: input.categories ?? [],
      tags: [],
      createdAt: FIXTURE_DATE,
      updatedAt: FIXTURE_DATE,
    },
    createdAt: FIXTURE_DATE,
    updatedAt: FIXTURE_DATE,
  }
}

export function buildPublicList(items: PublicListItemFixture[]): PublicListDetailParsed {
  const list = buildEditorList()
  return {
    id: list.id,
    title: list.title,
    slug: list.slug,
    description: list.description,
    occasionTypeId: list.occasionTypeId,
    eventDate: list.eventDate,
    personalNote: null,
    isInspiration: false,
    language: null,
    creator: null,
    owner: { id: LEA_ID, username: 'Léa', avatar: null },
    tags: [],
    items,
    createdAt: FIXTURE_DATE,
    updatedAt: FIXTURE_DATE,
  }
}

export function buildEditorItems(items: PublicListItemFixture[]): ListsGetItemsResponseParsed {
  return { items: items.map((listItem) => ({ ...listItem, addedBy: null })) }
}
