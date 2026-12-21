import type { APIRequestContext } from '@playwright/test'
import {
  INSPIRATION_SLUG,
  INSPIRATION_TITLE,
  STROLLER_NAME,
  WEDDING_SLUG,
} from './support/public-list-fixtures'
import { expect, expectNoAccessibilityViolations, test } from './support/test'

const HTTP_TEMPORARY_REDIRECT = 307
const HTTP_PERMANENT_REDIRECT = 308
const HTTP_NOT_FOUND = 404
const LOCALE_COOKIE_NAME = 'keimelion_locale'
const LOCALES = ['fr', 'en'] as const
const JSON_LD_PATTERN = /<script type="application\/ld\+json">(.*?)<\/script>/

const PAGES = [
  {
    path: '',
    titles: {
      fr: 'Keimelion : votre liste de cadeaux gratuite à partager',
      en: 'Keimelion: free gift lists to share with your loved ones',
    },
  },
  { path: '/browse', titles: { fr: 'Explorer · Keimelion', en: 'Browse · Keimelion' } },
  { path: '/legal', titles: { fr: 'Informations légales · Keimelion', en: 'Legal · Keimelion' } },
]

async function fetchHtml(
  request: APIRequestContext,
  path: string,
  headers: Record<string, string> = {},
): Promise<string> {
  const response = await request.get(path, { headers })
  return response.text()
}

function readLinks(html: string, relation: 'canonical' | 'alternate'): string[] {
  return (html.match(/<link [^>]*>/g) ?? [])
    .filter((link) => link.includes(`rel="${relation}"`))
    .map((link) => {
      const language = /hreflang="([^"]+)"/i.exec(link)?.[1]
      const path = new URL(/href="([^"]+)"/.exec(link)?.[1] ?? '').pathname
      return language === undefined ? path : `${language} ${path}`
    })
}

function readStructuredDataTypes(html: string): string[] {
  const data = JSON.parse(JSON_LD_PATTERN.exec(html)?.[1] ?? '{}') as {
    '@graph'?: { '@type': string }[]
  }
  return (data['@graph'] ?? []).map((node) => node['@type'])
}

for (const { path, titles } of PAGES) {
  for (const locale of LOCALES) {
    test(`/${locale}${path} is served in its language, whatever the visitor prefers`, async ({
      request,
    }) => {
      const otherLocale = locale === 'fr' ? 'en' : 'fr'
      const html = await fetchHtml(request, `/${locale}${path}?utm_source=mail`, {
        'accept-language': otherLocale,
        cookie: `${LOCALE_COOKIE_NAME}=${otherLocale}`,
      })

      expect(html).toContain(`<html lang="${locale}"`)
      expect(html).toContain(`<title>${titles[locale]}</title>`)
      expect(readLinks(html, 'canonical')).toEqual([`/${locale}${path}`])
      expect(readLinks(html, 'alternate')).toEqual([
        `fr /fr${path}`,
        `en /en${path}`,
        `x-default /en${path}`,
      ])
    })
  }
}

test('a page without a language redirects temporarily, query string kept', async ({ request }) => {
  const response = await request.get('/browse?q=lamp&category=tech', {
    headers: { 'accept-language': 'fr-FR,fr;q=0.9' },
    maxRedirects: 0,
  })

  expect(response.status()).toBe(HTTP_TEMPORARY_REDIRECT)
  expect(response.headers().location).toContain('/fr/browse?q=lamp&category=tech')
})

test('the former address of an inspiration list redirects permanently, query string kept', async ({
  request,
}) => {
  const response = await request.get(`/examples/${INSPIRATION_SLUG}?add=1&start=2&gifts=3`, {
    maxRedirects: 0,
  })

  expect(response.status()).toBe(HTTP_PERMANENT_REDIRECT)
  expect(response.headers().location).toContain(
    `/inspiration/${INSPIRATION_SLUG}?add=1&start=2&gifts=3`,
  )
})

for (const locale of LOCALES) {
  test(`an inspiration list under /${locale} keeps its French canonical, without hreflang`, async ({
    request,
  }) => {
    const html = await fetchHtml(request, `/${locale}/inspiration/${INSPIRATION_SLUG}`)

    expect(html).toContain(`<html lang="${locale}"`)
    expect(html).toContain(INSPIRATION_TITLE)
    expect(readLinks(html, 'canonical')).toEqual([`/fr/inspiration/${INSPIRATION_SLUG}`])
    expect(readLinks(html, 'alternate')).toEqual([])
    expect(readStructuredDataTypes(html)).toEqual(['ItemList', 'BreadcrumbList'])
    expect(JSON_LD_PATTERN.exec(html)?.[1]).toContain(STROLLER_NAME)
  })
}

test('the home page describes the organization and the site', async ({ request }) => {
  const html = await fetchHtml(request, '/fr')

  expect(readStructuredDataTypes(html)).toEqual(['Organization', 'WebSite'])
})

test('the sitemap only lists canonical addresses', async ({ request }) => {
  const sitemap = await fetchHtml(request, '/sitemap.xml')
  const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    ([, url]) => new URL(url ?? '').pathname,
  )

  expect(paths).toEqual([
    '/fr',
    '/en',
    '/fr/browse',
    '/en/browse',
    '/fr/legal',
    '/en/legal',
    `/fr/inspiration/${INSPIRATION_SLUG}`,
  ])
  expect(sitemap.match(/<lastmod>/g)).toHaveLength(1)
})

test('a shared list keeps its address and stays out of search results', async ({ request }) => {
  const response = await request.get(`/l/${WEDDING_SLUG}`, { maxRedirects: 0 })

  expect(await response.text()).toContain('<meta name="robots" content="noindex, nofollow"/>')
})

test('an unknown language is a 404', async ({ request }) => {
  for (const path of ['/de', '/de/browse', '/de/legal', `/de/inspiration/${INSPIRATION_SLUG}`]) {
    expect((await request.get(path)).status()).toBe(HTTP_NOT_FOUND)
  }
})

test('the footer picker opens the same page in the other language and remembers it', async ({
  page,
}) => {
  await page.goto('/en/legal?utm_source=mail')
  await expectNoAccessibilityViolations(page)

  await page.getByRole('contentinfo').getByRole('button', { name: 'Select language' }).click()
  await page.getByRole('menuitem', { name: 'Français' }).click()

  await expect(page).toHaveURL('/fr/legal?utm_source=mail')
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Informations légales')
  await expect(page.getByRole('contentinfo').getByRole('navigation')).toHaveText(
    'Informations légales',
  )
  await page.goto('/browse')
  await expect(page).toHaveURL('/fr/browse')
})

test('leaving a French address with an English preference switches the whole page back', async ({
  page,
  context,
  baseURL,
}) => {
  await context.addCookies([{ name: LOCALE_COOKIE_NAME, value: 'en', url: baseURL ?? '' }])
  await page.goto('/fr')
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr')

  await page
    .getByRole('banner')
    .getByRole('link', { name: /connect|connexion/i })
    .click()

  await expect(page.getByRole('heading', { level: 1, name: 'Log in' })).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page).toHaveTitle('Log in · Keimelion')
})
