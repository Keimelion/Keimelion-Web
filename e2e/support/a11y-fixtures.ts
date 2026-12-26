import type {
  ListsGetItemsResponseInput,
  ListsGetResponseInput,
  ListsListResponseInput,
  ReservationsGetResponseInput,
} from '@keimelion/sdk/schemas'
import { CURRENT_USER_ID, CURRENT_USER_RESPONSE } from './api-fixtures'
import {
  TEA_SET_ID,
  WEDDING_LIST_RESPONSE,
  WEDDING_SLUG,
  WEDDING_TITLE,
} from './public-list-fixtures'

const FIXTURE_TIMESTAMP = '2026-11-01T00:00:00.000Z'
const WEDDING = WEDDING_LIST_RESPONSE.list

export const OWNER_LIST_ID = WEDDING.id
export const OWNER_LIST_ROUTE = `GET /v1/lists/${OWNER_LIST_ID}`
export const OWNER_LIST_ITEMS_ROUTE = `GET /v1/lists/${OWNER_LIST_ID}/items`
export const GUEST_RESERVATION_ID = '60000000-0000-4000-8000-000000000009'
export const GUEST_RESERVATION_ROUTE = `GET /v1/reservations/${GUEST_RESERVATION_ID}`

export const OWNER_LIST: ListsGetResponseInput['list'] = {
  id: OWNER_LIST_ID,
  title: WEDDING_TITLE,
  slug: WEDDING_SLUG,
  description: WEDDING.description,
  visibility: 'public',
  occasionTypeId: WEDDING.occasionTypeId,
  eventDate: WEDDING.eventDate,
  coverImage: null,
  owner: { id: CURRENT_USER_ID, email: 'lea@example.com', username: 'Léa', avatar: null },
  collaborators: [],
  tags: [],
  personalNote: 'Everything we dream of for our home.',
  isInspiration: false,
  language: null,
  createdAt: FIXTURE_TIMESTAMP,
  updatedAt: FIXTURE_TIMESTAMP,
}

export const OWNER_LISTS_RESPONSE: ListsListResponseInput = {
  items: [{ ...OWNER_LIST, itemCount: 0 }],
  pagination: { page: 1, limit: 20, total: 1, totalPages: 1 },
}

export const OWNER_LIST_ITEMS_RESPONSE: ListsGetItemsResponseInput = {
  items: WEDDING.items.map((listItem) => ({ ...listItem, addedBy: null })),
}

export const GUEST_RESERVATION_RESPONSE: ReservationsGetResponseInput = {
  reservation: {
    id: GUEST_RESERVATION_ID,
    reserverName: 'Camille',
    reserverEmail: null,
    quantityBooked: 1,
    createdAt: FIXTURE_TIMESTAMP,
    listItem: {
      id: TEA_SET_ID,
      quantityDesired: 1,
      item: {
        id: TEA_SET_ID,
        name: 'Stoneware tea set for six',
        description: null,
        gtin: null,
        imageId: null,
        image: null,
        createdByUserId: null,
        createdAt: FIXTURE_TIMESTAMP,
        updatedAt: FIXTURE_TIMESTAMP,
      },
    },
    list: {
      id: OWNER_LIST_ID,
      slug: WEDDING_SLUG,
      title: WEDDING_TITLE,
      owner: CURRENT_USER_RESPONSE.user,
    },
  },
}
