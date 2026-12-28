import type { APIRequestContext } from '@playwright/test'
import {
  INSPIRATION_LISTS_RESPONSE,
  INSPIRATION_SLUG,
  INSPIRATION_TITLE,
  STROLLER_NAME,
  WEDDING_SLUG,
} from './support/public-list-fixtures'
import { expect, test } from './support/test'

const HTTP_OK = 200
const HTTP_TEMPORARY_REDIRECT = 307
const HTTP_NOT_FOUND = 404
const LOCALE_COOKIE_NAME = 'keimelion_locale'
const INSPIRATION_LISTING_COUNT = 5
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

for (const locale of LOCALES) {
  test(`the ${locale} pages share a picture in their language`, async ({ request, baseURL }) => {
    const imagePath = `/${locale}/share-image`
    for (const path of ['', '/browse', '/legal', '/inspiration', '/inspiration/occasion/birth']) {
      const html = await fetchHtml(request, `/${locale}${path}`)
      const imageUrl = /<meta property="og:image" content="([^"]+)"/.exec(html)?.[1] ?? ''
      expect(new URL(imageUrl, baseURL).pathname).toBe(imagePath)
      expect(html).toContain('<meta name="twitter:card" content="summary_large_image"/>')
    }

    const image = await request.get(imagePath)
    expect(image.status()).toBe(HTTP_OK)
    expect(image.headers()['content-type']).toBe('image/png')
  })
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the title of the Explorer holds one gift idea, without the rotating words', async ({
    page,
  }) => {
    await page.goto('/en/browse')

    await expect(page.locator('h1')).toHaveText('A gift for a housewarming')
  })
})

test('a page without a language redirects temporarily, query string kept', async ({ request }) => {
  const response = await request.get('/browse?q=lamp&category=tech', {
    headers: { 'accept-language': 'fr-FR,fr;q=0.9' },
    maxRedirects: 0,
  })

  expect(response.status()).toBe(HTTP_TEMPORARY_REDIRECT)
  expect(response.headers().location).toContain('/fr/browse?q=lamp&category=tech')
})

test('an inspiration list declares only the address in its own language', async ({ request }) => {
  const path = `/en/inspiration/${INSPIRATION_SLUG}`
  const html = await fetchHtml(request, path)

  expect(html).toContain('<html lang="en"')
  expect(html).toContain(INSPIRATION_TITLE)
  expect(readLinks(html, 'canonical')).toEqual([path])
  expect(readLinks(html, 'alternate')).toEqual([`en ${path}`, `x-default ${path}`])
  expect(readStructuredDataTypes(html)).toEqual(['ItemList', 'BreadcrumbList'])
  expect(JSON_LD_PATTERN.exec(html)?.[1]).toContain(STROLLER_NAME)
})

for (const path of ['/inspiration', '/inspiration/occasion/birth']) {
  test(`${path} declares both languages when both have lists`, async ({ request }) => {
    const html = await fetchHtml(request, `/fr${path}`)

    expect(readLinks(html, 'canonical')).toEqual([`/fr${path}`])
    expect(readLinks(html, 'alternate')).toEqual([
      `fr /fr${path}`,
      `en /en${path}`,
      `x-default /en${path}`,
    ])
    expect(html).not.toContain('noindex')
  })
}

test('an occasion page describes its questions and is indexed only with lists', async ({
  request,
}) => {
  const frenchPage = await fetchHtml(request, '/fr/inspiration/occasion/first-apartment')
  const englishPage = await fetchHtml(request, '/en/inspiration/occasion/first-apartment')

  expect(readStructuredDataTypes(frenchPage)).toEqual(['FAQPage'])
  expect(readLinks(frenchPage, 'alternate')).toEqual([])
  expect(frenchPage).not.toContain('noindex')
  expect(englishPage).toContain('<meta name="robots" content="noindex, follow"/>')
})

test('the home page describes the organization and the site', async ({ request }) => {
  const html = await fetchHtml(request, '/fr')

  expect(readStructuredDataTypes(html)).toEqual(['Organization', 'WebSite'])
})

test('the sitemap lists every indexable page, each inspiration list once', async ({ request }) => {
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
    '/fr/inspiration',
    '/en/inspiration',
    '/fr/inspiration/occasion/first-apartment',
    '/fr/inspiration/occasion/birth',
    '/en/inspiration/occasion/birth',
    ...INSPIRATION_LISTS_RESPONSE.lists.map(
      ({ language, slug }) => `/${language}/inspiration/${slug}`,
    ),
  ])
  expect(sitemap.match(/<lastmod>/g)).toHaveLength(
    INSPIRATION_LISTING_COUNT + INSPIRATION_LISTS_RESPONSE.lists.length,
  )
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
