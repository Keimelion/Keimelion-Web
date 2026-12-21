import { NextRequest } from 'next/server'
import { describe, expect, it } from 'vitest'
import { LOCALE_COOKIE_NAME, PATH_LOCALE_HEADER } from '@/lib/i18n/locale'
import { forwardPathLocale, redirectToLocalizedUrl } from './localize-url'

const ORIGIN = 'http://localhost:3002'
const HTTP_TEMPORARY_REDIRECT = 307
const FORWARDED_HEADER = `x-middleware-request-${PATH_LOCALE_HEADER}`

interface RequestInput {
  cookie?: string
  acceptLanguage?: string
  pathLocaleHeader?: string
}

function buildRequest(
  path: string,
  { cookie, acceptLanguage, pathLocaleHeader }: RequestInput = {},
): NextRequest {
  const request = new NextRequest(new URL(path, ORIGIN))
  if (cookie !== undefined) request.cookies.set(LOCALE_COOKIE_NAME, cookie)
  if (acceptLanguage !== undefined) request.headers.set('accept-language', acceptLanguage)
  if (pathLocaleHeader !== undefined) request.headers.set(PATH_LOCALE_HEADER, pathLocaleHeader)
  return request
}

function redirectTarget(path: string, input?: RequestInput): string | null {
  return redirectToLocalizedUrl(buildRequest(path, input))?.headers.get('location') ?? null
}

describe('redirectToLocalizedUrl', () => {
  it('redirects temporarily and keeps the query string', () => {
    const response = redirectToLocalizedUrl(
      buildRequest('/inspiration/first-year?add=42&gifts=1%2C2', { acceptLanguage: 'fr-FR' }),
    )

    expect(response?.status).toBe(HTTP_TEMPORARY_REDIRECT)
    expect(response?.headers.get('location')).toBe(
      `${ORIGIN}/fr/inspiration/first-year?add=42&gifts=1%2C2`,
    )
  })

  it('follows the cookie, then Accept-Language, then the default language', () => {
    expect(redirectTarget('/browse', { cookie: 'fr', acceptLanguage: 'en-US' })).toBe(
      `${ORIGIN}/fr/browse`,
    )
    expect(redirectTarget('/', { acceptLanguage: 'fr-FR,fr;q=0.9' })).toBe(`${ORIGIN}/fr`)
    expect(redirectTarget('/legal')).toBe(`${ORIGIN}/en/legal`)
  })

  it.each(['/fr', '/en/browse', '/lists', '/auth/login', '/invites/accept', '/l/a', '/r/42'])(
    'leaves %s alone',
    (path) => {
      expect(redirectTarget(path, { cookie: 'fr' })).toBeNull()
    },
  )
})

describe('forwardPathLocale', () => {
  it('hands the language of the address to the server components', () => {
    const response = forwardPathLocale(buildRequest('/fr/browse', { cookie: 'en' }))

    expect(response.headers.get(FORWARDED_HEADER)).toBe('fr')
  })

  it('drops a language header sent by the client', () => {
    const response = forwardPathLocale(buildRequest('/lists', { pathLocaleHeader: 'fr' }))

    expect(response.headers.get(FORWARDED_HEADER)).toBeNull()
  })
})
