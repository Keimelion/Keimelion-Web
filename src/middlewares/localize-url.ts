import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { LOCALE_COOKIE_NAME, PATH_LOCALE_HEADER } from '@/lib/i18n/locale'
import { isLocalizedPath, localizePath, readPathLocale } from '@/lib/i18n/localized-path'
import { resolveRequestLocale } from '@/lib/i18n/resolve-locale'

const ACCEPT_LANGUAGE_HEADER = 'accept-language'

export function redirectToLocalizedUrl(request: NextRequest): NextResponse | null {
  const { pathname, search } = request.nextUrl
  if (readPathLocale(pathname) !== null || !isLocalizedPath(pathname)) return null
  const locale = resolveRequestLocale(
    request.cookies.get(LOCALE_COOKIE_NAME)?.value ?? null,
    request.headers.get(ACCEPT_LANGUAGE_HEADER),
  )
  return NextResponse.redirect(new URL(localizePath(`${pathname}${search}`, locale), request.url))
}

export function forwardPathLocale(request: NextRequest): NextResponse {
  const headers = new Headers(request.headers)
  headers.delete(PATH_LOCALE_HEADER)
  const pathLocale = readPathLocale(request.nextUrl.pathname)
  if (pathLocale !== null) headers.set(PATH_LOCALE_HEADER, pathLocale)
  return NextResponse.next({ request: { headers } })
}
