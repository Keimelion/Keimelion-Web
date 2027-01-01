import type {
  CategoriesListResponseInput,
  CollaboratorsListInvitesResponseInput,
  FeedbackCreateResponseInput,
  ItemsListResponseInput,
  ItemsListTagsResponseInput,
  ListsGetItemsResponseInput,
  ListsListResponseInput,
  OccasionTypesListResponseInput,
  UsersGetProfileResponseInput,
  UsersListReservationsResponseInput,
  UsersListViewedListsResponseInput,
} from '@keimelion/sdk/schemas'

export const CURRENT_USER_ROUTE = 'GET /v1/users/me'
export const MY_RESERVATIONS_ROUTE = 'GET /v1/users/me/reservations'
export const VIEWED_LISTS_ROUTE = 'GET /v1/users/me/viewed-lists'
export const LISTS_ROUTE = 'GET /v1/lists'
const OCCASION_TYPES_ROUTE = 'GET /v1/occasion-types'
export const CATALOG_ROUTE = 'GET /v1/items'
export const CATALOG_TAGS_ROUTE = 'GET /v1/items/tags'
export const CATEGORIES_ROUTE = 'GET /v1/categories'
export const MY_INVITES_ROUTE = 'GET /v1/collaborators/invites'
export const SEND_FEEDBACK_ROUTE = 'POST /v1/feedback'

export const CURRENT_USER_ID = '6f1c2a4e-0b7d-4c35-9e21-3a8f5d6b7c90'

const FIXTURE_TIMESTAMP = '2026-11-01T00:00:00.000Z'
const MS_PER_DAY = 24 * 60 * 60 * 1000
const CALENDAR_DATE_LENGTH = 10

export function calendarDateIn(days: number): string {
  return new Date(Date.now() + days * MS_PER_DAY).toISOString().slice(0, CALENDAR_DATE_LENGTH)
}

export const CURRENT_USER_RESPONSE: UsersGetProfileResponseInput = {
  user: {
    id: CURRENT_USER_ID,
    email: 'lea@example.com',
    username: 'Léa',
    authProvider: 'email',
    hasPassword: true,
    linkedProviders: [],
    role: 'user',
    avatarImageId: null,
    avatar: null,
    isCgvAccepted: true,
    cgvAcceptedAt: FIXTURE_TIMESTAMP,
    isMarketingOptedIn: false,
    defaultCurrency: 'EUR',
    emailPreferences: { news: false, giftReserved: false },
    locale: 'en' as const,
    emailVerifiedAt: FIXTURE_TIMESTAMP,
    emailVerificationDeadlineAt: null,
    lastActiveAt: null,
    createdAt: FIXTURE_TIMESTAMP,
    updatedAt: FIXTURE_TIMESTAMP,
  },
}

export const OCCASION_TYPES_RESPONSE: OccasionTypesListResponseInput = [
  { id: '11111111-1111-4111-8111-111111111111', slug: 'wedding', label: 'Wedding', emoji: null },
  { id: '22222222-2222-4222-8222-222222222222', slug: 'birth', label: 'Birth', emoji: null },
  { id: '33333333-3333-4333-8333-333333333333', slug: 'birthday', label: 'Birthday', emoji: null },
  {
    id: '44444444-4444-4444-8444-444444444444',
    slug: 'first-apartment',
    label: 'First apartment',
    emoji: null,
  },
  { id: '55555555-5555-4555-8555-555555555555', slug: 'other', label: 'Other', emoji: null },
]

const NO_INVITES_RESPONSE: CollaboratorsListInvitesResponseInput = {
  items: [],
  pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
}

const NO_LISTS_RESPONSE: ListsListResponseInput = {
  items: [],
  pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
}

const REORDER_LIST_ITEMS_ROUTE_PATTERN = /^PUT \/v1\/lists\/[^/]+\/items\/order$/
const RECORD_VIEWED_LIST_ROUTE_PATTERN = /^PUT \/v1\/users\/me\/viewed-lists\/[^/]+$/
const LIST_ITEMS_ROUTE_PATTERN = /^GET \/v1\/lists\/[^/]+\/items$/

const NO_LIST_ITEMS_RESPONSE: ListsGetItemsResponseInput = { items: [] }

export function hasNoContentResponse(routeKey: string): boolean {
  return (
    RECORD_VIEWED_LIST_ROUTE_PATTERN.test(routeKey) ||
    REORDER_LIST_ITEMS_ROUTE_PATTERN.test(routeKey)
  )
}

export function findDefaultApiResponse(routeKey: string, url: URL): unknown {
  if (LIST_ITEMS_ROUTE_PATTERN.test(routeKey)) return NO_LIST_ITEMS_RESPONSE
  return DYNAMIC_API_RESPONSES.get(routeKey)?.(url) ?? DEFAULT_API_RESPONSES.get(routeKey)
}

const NO_RESERVATIONS_RESPONSE: UsersListReservationsResponseInput = {
  items: [],
  pagination: { page: 1, limit: 1, total: 0, totalPages: 0 },
}

const NO_VIEWED_LISTS_RESPONSE: UsersListViewedListsResponseInput = {
  items: [],
  pagination: { page: 1, limit: 12, total: 0, totalPages: 0 },
}

type CatalogItemFixture = ItemsListResponseInput['items'][number]
type CategoryFixture = CatalogItemFixture['categories'][number]

const TECH_CATEGORY: CategoryFixture = {
  id: '40000000-0000-4000-8000-000000000011',
  parentId: null,
  name: 'Tech',
  slug: 'tech',
  depth: 0,
}

const HOME_CATEGORY: CategoryFixture = {
  id: '40000000-0000-4000-8000-000000000012',
  parentId: null,
  name: 'Home',
  slug: 'home',
  depth: 0,
}

export const OUTDOORS_CATEGORY: CategoryFixture = {
  id: '40000000-0000-4000-8000-000000000013',
  parentId: null,
  name: 'Outdoors',
  slug: 'outdoors',
  depth: 0,
}

export const CATEGORIES_RESPONSE: CategoriesListResponseInput = {
  categories: [TECH_CATEGORY, HOME_CATEGORY, OUTDOORS_CATEGORY].map((category) => ({
    ...category,
    children: [],
  })),
}

type TagFixture = CatalogItemFixture['tags'][number]

export const MUSIC_TAG: TagFixture = {
  id: '2c2c2c2c-2c2c-4c2c-8c2c-2c2c2c2c2c2c',
  name: 'music',
  slug: 'music',
}

const COSY_TAG: TagFixture = {
  id: '2c2c2c2c-2c2c-4c2c-8c2c-2c2c2c2c2c2d',
  name: 'cosy',
  slug: 'cosy',
}

const CATALOG_TAGS_RESPONSE: ItemsListTagsResponseInput = { tags: [MUSIC_TAG, COSY_TAG] }

export const HEADPHONES_ITEM_ID = '7a7a7a7a-7a7a-4a7a-8a7a-7a7a7a7a7a7a'

export const HEADPHONES_ITEM: CatalogItemFixture = {
  id: HEADPHONES_ITEM_ID,
  name: 'Wireless headphones',
  description: 'Over-ear, 30 hours of battery, folds flat.',
  gtin: null,
  imageId: null,
  image: null,
  createdByUserId: null,
  createdAt: FIXTURE_TIMESTAMP,
  updatedAt: FIXTURE_TIMESTAMP,
  sources: [
    {
      id: '1a1a1a1a-1a1a-4a1a-8a1a-1a1a1a1a1a11',
      itemId: HEADPHONES_ITEM_ID,
      shopId: '1a1a1a1a-1a1a-4a1a-8a1a-1a1a1a1a1a10',
      shop: {
        id: '1a1a1a1a-1a1a-4a1a-8a1a-1a1a1a1a1a10',
        slug: 'sonora-audio',
        name: 'Sonora Audio',
        domain: 'sonora-audio.example',
        logoUrl: null,
        isAffiliated: false,
      },
      sourceUrl: 'https://sonora-audio.example/headphones',
      price: '149.00',
      currency: 'EUR',
      createdAt: FIXTURE_TIMESTAMP,
      updatedAt: FIXTURE_TIMESTAMP,
    },
  ],
  categories: [TECH_CATEGORY],
  tags: [MUSIC_TAG],
  inMyListIds: [],
  trendingScore: 0,
}

const CANDLES_ITEM: CatalogItemFixture = {
  ...HEADPHONES_ITEM,
  id: '8b8b8b8b-8b8b-4b8b-8b8b-8b8b8b8b8b8b',
  name: 'Beeswax candles, set of 3',
  description: null,
  sources: [],
  categories: [HOME_CATEGORY],
  tags: [COSY_TAG],
}

const CATALOG_ITEMS: readonly CatalogItemFixture[] = [HEADPHONES_ITEM, CANDLES_ITEM]

function catalogResponse(items: CatalogItemFixture[]): ItemsListResponseInput {
  return {
    items,
    pagination: { page: 1, limit: 12, total: items.length, totalPages: items.length === 0 ? 0 : 1 },
  }
}

export const CATALOG_RESPONSE: ItemsListResponseInput = catalogResponse([...CATALOG_ITEMS])

function searchCatalog(url: URL): ItemsListResponseInput {
  const query = url.searchParams.get('query')?.trim().toLowerCase() ?? ''
  const category = url.searchParams.get('category')?.toLowerCase() ?? null
  const tag = url.searchParams.get('tag')?.toLowerCase() ?? null
  const minPrice = Number(url.searchParams.get('minPrice') ?? 0)
  const maxPrice = Number(url.searchParams.get('maxPrice') ?? Infinity)
  return catalogResponse(
    CATALOG_ITEMS.filter(
      (item) =>
        item.name.toLowerCase().includes(query) &&
        matchesFilter(item.categories, category) &&
        matchesFilter(item.tags, tag) &&
        matchesPrice(item, minPrice, maxPrice),
    ),
  )
}

function matchesPrice(item: CatalogItemFixture, minPrice: number, maxPrice: number): boolean {
  if (minPrice === 0 && maxPrice === Infinity) return true
  return item.sources.some(
    ({ price }) => price !== null && Number(price) >= minPrice && Number(price) <= maxPrice,
  )
}

function matchesFilter(
  entries: readonly { id: string; slug: string }[],
  idOrSlug: string | null,
): boolean {
  return idOrSlug === null || entries.some(({ id, slug }) => id === idOrSlug || slug === idOrSlug)
}

const SENT_FEEDBACK_RESPONSE: FeedbackCreateResponseInput = {
  feedback: {
    id: '7e7e7e7e-7e7e-47e7-87e7-7e7e7e7e7e7e',
    userId: null,
    title: 'Feedback',
    description: 'Feedback',
    context: null,
    status: 'open',
    createdAt: FIXTURE_TIMESTAMP,
    updatedAt: FIXTURE_TIMESTAMP,
  },
}

const DEFAULT_API_RESPONSES: ReadonlyMap<string, unknown> = new Map<string, unknown>([
  [CURRENT_USER_ROUTE, CURRENT_USER_RESPONSE],
  [MY_RESERVATIONS_ROUTE, NO_RESERVATIONS_RESPONSE],
  [VIEWED_LISTS_ROUTE, NO_VIEWED_LISTS_RESPONSE],
  [LISTS_ROUTE, NO_LISTS_RESPONSE],
  [OCCASION_TYPES_ROUTE, OCCASION_TYPES_RESPONSE],
  [CATEGORIES_ROUTE, CATEGORIES_RESPONSE],
  [CATALOG_TAGS_ROUTE, CATALOG_TAGS_RESPONSE],
  [MY_INVITES_ROUTE, NO_INVITES_RESPONSE],
  [SEND_FEEDBACK_ROUTE, SENT_FEEDBACK_RESPONSE],
])

const DYNAMIC_API_RESPONSES: ReadonlyMap<string, (url: URL) => unknown> = new Map([
  [CATALOG_ROUTE, searchCatalog],
])
