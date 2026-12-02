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
  PROFILE_RESERVATIONS: '/profile/reservations',
  PROFILE_INVITATIONS: '/profile/invitations',
  PROFILE_PRIVACY: '/profile/privacy',
  FEEDBACK: '/feedback',
  LEGAL_NOTICE: '/legal/notice',
  TERMS_OF_USE: '/legal/terms',
  PRIVACY: '/legal/privacy',
  AFFILIATE_LINKS: '/legal/affiliate-links',
  COOKIES: '/legal/cookies',
  ACCEPT_LIST_INVITE: '/invites/accept',
  PUBLIC_LIST: '/l',
  MANAGE_RESERVATION: '/r',
  EXTENSION: '/extension',
  DEV_TOKENS: '/dev/tokens',
} as const

export const SIGNED_IN_PATH_PREFIXES: readonly string[] = [AppPaths.LISTS, AppPaths.PROFILE]

export const LOGIN_RETURN_PARAM = 'next'

export const CREATED_LIST_PARAM = 'created'

const RESERVATION_TOKEN_PARAM = 'token'

export const FEEDBACK_BUG_PATH = `${AppPaths.FEEDBACK}?type=bug`

export function buildListPath(listId: string): string {
  return `${AppPaths.LISTS}/${encodeURIComponent(listId)}`
}

export function buildCreatedListPath(listId: string): string {
  const query = new URLSearchParams({ [CREATED_LIST_PARAM]: listId })
  return `${buildListPath(listId)}?${query.toString()}`
}

export function buildPublicListPath(slug: string): string {
  return `${AppPaths.PUBLIC_LIST}/${encodeURIComponent(slug)}`
}

export function buildManageReservationPath(
  reservationId: string,
  reservationToken: string,
): string {
  const fragment = new URLSearchParams({ [RESERVATION_TOKEN_PARAM]: reservationToken })
  return `${AppPaths.MANAGE_RESERVATION}/${encodeURIComponent(reservationId)}#${fragment.toString()}`
}

export function isPathWithin(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`)
}
