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
  LISTS: '/lists',
  NEW_LIST: '/lists/new',
  PROFILE: '/profile',
  PROFILE_INFO: '/profile/info',
  PROFILE_PASSWORD: '/profile/password',
  PROFILE_EMAILS: '/profile/emails',
  PROFILE_PRIVACY: '/profile/privacy',
  GOODBYE: '/goodbye',
  FEEDBACK: '/feedback',
  LEGAL: '/legal',
  LEGAL_NOTICE: '/legal/notice',
  TERMS_OF_USE: '/legal/terms',
  PRIVACY: '/legal/privacy',
  AFFILIATE_LINKS: '/legal/affiliate-links',
  COOKIES: '/legal/cookies',
  ACCEPT_LIST_INVITE: '/invites/accept',
  PUBLIC_LIST: '/l',
  EXAMPLES: '/examples',
  MANAGE_RESERVATION: '/r',
  EXTENSION: '/extension',
  DEV_TOKENS: '/dev/tokens',
} as const

export const SIGNED_IN_PATH_PREFIXES: readonly string[] = [AppPaths.LISTS, AppPaths.PROFILE]

export const LOGIN_RETURN_PARAM = 'next'

export const CREATED_LIST_PARAM = 'created'

export const NEW_LIST_OCCASION_PARAM = 'occasion'

export const ADD_ITEM_PARAM = 'add'

export const ADD_LINK_PARAM = 'link'

export const START_FROM_LIST_PARAM = 'start'

export const SELECTED_GIFTS_PARAM = 'gifts'

export const BROWSE_QUERY_PARAM = 'q'

export const BROWSE_CATEGORY_PARAM = 'category'

export const BROWSE_TAG_PARAM = 'tag'

export const BROWSE_SORT_PARAM = 'sort'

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

export const GUEST_PREVIEW_PARAM = 'preview'

export function buildBrowseAddItemPath(itemId: string): string {
  const query = new URLSearchParams({ [ADD_ITEM_PARAM]: itemId })
  return `${AppPaths.BROWSE}?${query.toString()}`
}

export function buildPublicListPath(slug: string): string {
  return `${AppPaths.PUBLIC_LIST}/${encodeURIComponent(slug)}`
}

export function buildGuestPreviewPath(slug: string): string {
  return `${buildPublicListPath(slug)}?${GUEST_PREVIEW_PARAM}=1`
}

export function buildExamplePath(slug: string): string {
  return `${AppPaths.EXAMPLES}/${encodeURIComponent(slug)}`
}

export function buildExampleAddItemPath(slug: string, listItemId: string): string {
  const query = new URLSearchParams()
  query.set(ADD_ITEM_PARAM, listItemId)
  return `${buildExamplePath(slug)}?${query.toString()}`
}

export function buildExampleStartPath(slug: string, listId: string): string {
  const query = new URLSearchParams()
  query.set(START_FROM_LIST_PARAM, listId)
  return `${buildExamplePath(slug)}?${query.toString()}`
}

export function buildExampleSelectionPath(slug: string, listItemIds: readonly string[]): string {
  const query = new URLSearchParams()
  query.set(SELECTED_GIFTS_PARAM, listItemIds.join(','))
  return `${buildExamplePath(slug)}?${query.toString()}`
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
