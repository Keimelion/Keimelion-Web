import type {
  ListsListResponseInput,
  OccasionTypesListResponseInput,
  UsersGetProfileResponseInput,
  UsersListReservationsResponseInput,
} from '@keimelion/sdk/schemas'

export const CURRENT_USER_ROUTE = 'GET /v1/users/me'
export const MY_RESERVATIONS_ROUTE = 'GET /v1/users/me/reservations'
export const LISTS_ROUTE = 'GET /v1/lists'
const OCCASION_TYPES_ROUTE = 'GET /v1/occasion-types'

export const CURRENT_USER_ID = '6f1c2a4e-0b7d-4c35-9e21-3a8f5d6b7c90'

const FIXTURE_TIMESTAMP = '2026-11-01T00:00:00.000Z'

export const CURRENT_USER_RESPONSE: UsersGetProfileResponseInput = {
  user: {
    id: CURRENT_USER_ID,
    email: 'lea@example.com',
    username: 'Léa',
    authProvider: 'email',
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

const NO_LISTS_RESPONSE: ListsListResponseInput = {
  items: [],
  pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
}

const NO_RESERVATIONS_RESPONSE: UsersListReservationsResponseInput = {
  items: [],
  pagination: { page: 1, limit: 1, total: 0, totalPages: 0 },
}

export const DEFAULT_API_RESPONSES: ReadonlyMap<string, unknown> = new Map<string, unknown>([
  [CURRENT_USER_ROUTE, CURRENT_USER_RESPONSE],
  [MY_RESERVATIONS_ROUTE, NO_RESERVATIONS_RESPONSE],
  [LISTS_ROUTE, NO_LISTS_RESPONSE],
  [OCCASION_TYPES_ROUTE, OCCASION_TYPES_RESPONSE],
])
