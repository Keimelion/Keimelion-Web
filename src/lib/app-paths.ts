import type { ExternalProvider } from '@keimelion/sdk/enums'
import { appendSearch } from '@/lib/append-search'
import { buildLinkTokenFragment } from '@/lib/url-fragment'

export const AppPaths = {
  HOME: '/',
  BROWSE: '/browse',
  LOGIN: '/auth/login',
  SIGNUP: '/auth/signup',
  FORGOT_PASSWORD: '/auth/forgot-password',
  VERIFY_EMAIL: '/auth/verify-email',
  CHECK_INBOX: '/auth/check-inbox',
  RESET_PASSWORD: '/auth/reset-password',
  CONFIRM_EMAIL_CHANGE: '/auth/confirm-email-change',
  LISTS: '/lists',
  NEW_LIST: '/lists/new',
  PROFILE: '/profile',
  SET_PASSWORD: '/profile?set-password=true',
  GOODBYE: '/goodbye',
  FEEDBACK: '/feedback',
  LEGAL: '/legal',
  LEGAL_NOTICE: '/legal#notice',
  TERMS_OF_USE: '/legal#terms',
  PRIVACY: '/legal#privacy',
  AFFILIATE_LINKS: '/legal#affiliate-links',
  COOKIES: '/legal#cookies',
  ACCEPT_LIST_INVITE: '/invites/accept',
  PUBLIC_LIST: '/l',
  INSPIRATION: '/inspiration',
  INSPIRATION_OCCASION: '/inspiration/occasion',
  MANAGE_RESERVATION: '/r',
  SHARE_IMAGE: '/share-image',
  DEV_TOKENS: '/dev/tokens',
} as const

export const SIGNED_IN_PATH_PREFIXES: readonly string[] = [AppPaths.LISTS, AppPaths.PROFILE]

export const LINKED_ACCOUNTS_FRAGMENT = '#linked-accounts'

export const LOGIN_RETURN_PARAM = 'next'

export const SIGN_IN_PROVIDER_PARAM = 'provider'

export const SIGN_IN_ERROR_PARAM = 'error'

export const SET_PASSWORD_PARAM = 'set-password'

export const CREATED_LIST_PARAM = 'created'

export const NEW_LIST_OCCASION_PARAM = 'occasion'

export const ADD_ITEM_PARAM = 'add'

export const ADD_LINK_PARAM = 'link'

export const START_FROM_LIST_PARAM = 'start'

export const BROWSE_QUERY_PARAM = 'q'

export const BROWSE_CATEGORY_PARAM = 'category'

export const BROWSE_TAG_PARAM = 'tag'

export const BROWSE_BUDGET_PARAM = 'budget'

export const BROWSE_SORT_PARAM = 'sort'

export function buildExternalCallbackPath(provider: ExternalProvider): string {
  return `/auth/${provider}/callback`
}

export function buildLinkedAccountsPath(searchParams: Record<string, string> = {}): string {
  const search = new URLSearchParams(searchParams).toString()
  return `${appendSearch(AppPaths.PROFILE, search)}${LINKED_ACCOUNTS_FRAGMENT}`
}

export function buildListPath(listId: string): string {
  return `${AppPaths.LISTS}/${encodeURIComponent(listId)}`
}

export function buildListAddLinkPath(listId: string, sourceUrl: string): string {
  const query = new URLSearchParams()
  query.set(ADD_LINK_PARAM, sourceUrl)
  return `${buildListPath(listId)}?${query.toString()}`
}

export function buildListPrintPath(listId: string): string {
  return `${buildListPath(listId)}/print`
}

export function buildCreatedListPath(listId: string): string {
  const query = new URLSearchParams({ [CREATED_LIST_PARAM]: listId })
  return `${buildListPath(listId)}?${query.toString()}`
}

export function buildNewListPath(occasionTypeId: string): string {
  const query = new URLSearchParams({ [NEW_LIST_OCCASION_PARAM]: occasionTypeId })
  return `${AppPaths.NEW_LIST}?${query.toString()}`
}

export function buildBrowseAddItemPath(itemId: string): string {
  const query = new URLSearchParams({ [ADD_ITEM_PARAM]: itemId })
  return `${AppPaths.BROWSE}?${query.toString()}`
}

export function buildPublicListPath(slug: string): string {
  return `${AppPaths.PUBLIC_LIST}/${encodeURIComponent(slug)}`
}

export function buildInspirationPath(slug: string): string {
  return `${AppPaths.INSPIRATION}/${encodeURIComponent(slug)}`
}

export function buildInspirationOccasionPath(occasionSlug: string): string {
  return `${AppPaths.INSPIRATION_OCCASION}/${encodeURIComponent(occasionSlug)}`
}

export function buildInspirationAddItemPath(slug: string, listItemId: string): string {
  const query = new URLSearchParams()
  query.set(ADD_ITEM_PARAM, listItemId)
  return `${buildInspirationPath(slug)}?${query.toString()}`
}

export function buildInspirationStartPath(slug: string, listId: string): string {
  const query = new URLSearchParams()
  query.set(START_FROM_LIST_PARAM, listId)
  return `${buildInspirationPath(slug)}?${query.toString()}`
}

export function buildReservationPath(reservationId: string): string {
  return `${AppPaths.MANAGE_RESERVATION}/${encodeURIComponent(reservationId)}`
}

export function buildManageReservationPath(reservationId: string, token: string): string {
  return `${buildReservationPath(reservationId)}${buildLinkTokenFragment(token)}`
}

export function isPathWithin(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`)
}
