import type { InspirationListSummaryParsed } from '@keimelion/sdk/schemas'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { buildInspirationCanonicalPath, buildLocalizedAlternates } from '@/features/seo/alternates'
import { loadInspirationEntries } from '@/features/seo/load-inspiration-entries'
import { buildRobots, buildSitemap } from '@/features/seo/seo'
import {
  buildHomeStructuredData,
  buildInspirationStructuredData,
  serializeStructuredData,
} from '@/features/seo/structured-data'
import { enMessages } from '@/lib/i18n/messages/en'
import { frMessages } from '@/lib/i18n/messages/fr'

const serverApi = vi.hoisted(() => ({
  fetchInspirationListsOnServer: vi.fn<() => Promise<InspirationListSummaryParsed[]>>(),
}))

vi.mock('@/data-access/public-lists/public-lists.server-api', () => serverApi)

const ORIGIN = 'https://keimelion.example'
const NO_ORIGIN = ''
const UPDATED_AT = new Date('2026-12-01T10:00:00.000Z')

describe('buildRobots', () => {
  it('keeps crawlers out of signed-in, account and developer pages', () => {
    const robots = buildRobots(ORIGIN)

    expect(robots.rules).toEqual({
      userAgent: '*',
      allow: '/',
      disallow: ['/lists', '/profile', '/auth', '/invites', '/dev'],
    })
  })

  it('leaves shared lists and reservations crawlable so their noindex tag is read', () => {
    const robots = buildRobots(ORIGIN)
    const rules = Array.isArray(robots.rules) ? robots.rules[0] : robots.rules

    expect(rules?.disallow).not.toContain('/l')
    expect(rules?.disallow).not.toContain('/r')
  })

  it('points to the sitemap on the public origin', () => {
    const robots = buildRobots(ORIGIN)

    expect(robots.sitemap).toBe(`${ORIGIN}/sitemap.xml`)
    expect(robots.host).toBe(ORIGIN)
  })

  it('omits the sitemap when the public origin is not configured', () => {
    const robots = buildRobots(NO_ORIGIN)

    expect(robots.sitemap).toBeUndefined()
    expect(robots.host).toBeUndefined()
  })
})

describe('buildSitemap', () => {
  it('lists both languages of the public pages and the French address of inspiration lists', () => {
    const sitemap = buildSitemap(ORIGIN, [{ slug: 'house warming', updatedAt: UPDATED_AT }])

    expect(sitemap.map((entry) => entry.url)).toEqual([
      `${ORIGIN}/fr`,
      `${ORIGIN}/en`,
      `${ORIGIN}/fr/browse`,
      `${ORIGIN}/en/browse`,
      `${ORIGIN}/fr/legal`,
      `${ORIGIN}/en/legal`,
      `${ORIGIN}/fr/inspiration/house%20warming`,
    ])
  })

  it('gives language alternates to translated pages and a date to inspiration lists', () => {
    const sitemap = buildSitemap(ORIGIN, [{ slug: 'first-year', updatedAt: UPDATED_AT }])

    expect(sitemap.find((entry) => entry.url === `${ORIGIN}/fr/browse`)?.alternates).toEqual({
      languages: {
        fr: `${ORIGIN}/fr/browse`,
        en: `${ORIGIN}/en/browse`,
        'x-default': `${ORIGIN}/en/browse`,
      },
    })
    expect(sitemap.at(-1)).toEqual({
      url: `${ORIGIN}/fr/inspiration/first-year`,
      lastModified: UPDATED_AT,
    })
  })

  it('is empty when the public origin is not configured', () => {
    expect(buildSitemap(NO_ORIGIN, [{ slug: 'first-year', updatedAt: UPDATED_AT }])).toEqual([])
  })
})

describe('buildLocalizedAlternates', () => {
  it('points the canonical to the page itself and declares every language', () => {
    expect(buildLocalizedAlternates('/', 'fr')).toEqual({
      canonical: '/fr',
      languages: { fr: '/fr', en: '/en', 'x-default': '/en' },
    })
  })
})

describe('buildInspirationCanonicalPath', () => {
  it('is always the French address', () => {
    expect(buildInspirationCanonicalPath('first-year')).toBe('/fr/inspiration/first-year')
  })
})

describe('home metadata', () => {
  it('names the product and what it does in each language', () => {
    expect(enMessages['home.metadata.title']).toMatch(/Keimelion.*gift list/)
    expect(enMessages['home.metadata.description']).toMatch(/gift list/)
    expect(frMessages['home.metadata.title']).toMatch(/Keimelion.*liste de cadeaux/)
    expect(frMessages['home.metadata.description']).toMatch(/liste de cadeaux/)
  })
})

describe('structured data', () => {
  it('describes the organization and the site on the home page', () => {
    const data = buildHomeStructuredData({
      origin: ORIGIN,
      locale: 'fr',
      appName: 'Keimelion',
      description: 'Une liste de cadeaux',
    })

    expect(data['@graph']).toEqual([
      expect.objectContaining({
        '@type': 'Organization',
        name: 'Keimelion',
        url: `${ORIGIN}/`,
        logo: `${ORIGIN}/icon-512.png`,
      }),
      expect.objectContaining({
        '@type': 'WebSite',
        url: `${ORIGIN}/fr`,
        inLanguage: 'fr',
        publisher: { '@id': `${ORIGIN}/#organization` },
      }),
    ])
  })

  it('lists the gifts of an inspiration list in order, with its breadcrumb', () => {
    const listUrl = `${ORIGIN}/fr/inspiration/first-year`
    const data = buildInspirationStructuredData({
      origin: ORIGIN,
      locale: 'en',
      homeLabel: 'Home',
      list: { slug: 'first-year', title: 'First year', items: [{ name: 'Pram' }, { name: 'Cot' }] },
    })

    expect(data['@graph']).toEqual([
      {
        '@type': 'ItemList',
        name: 'First year',
        url: listUrl,
        numberOfItems: 2,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Pram' },
          { '@type': 'ListItem', position: 2, name: 'Cot' },
        ],
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${ORIGIN}/en` },
          { '@type': 'ListItem', position: 2, name: 'First year', item: listUrl },
        ],
      },
    ])
  })

  it('cannot be closed early by a gift name holding markup', () => {
    const serialized = serializeStructuredData({ name: '</script><script>alert(1)</script>' })

    expect(serialized).not.toContain('<')
    expect(JSON.parse(serialized)).toEqual({ name: '</script><script>alert(1)</script>' })
  })
})

describe('loadInspirationEntries', () => {
  beforeEach(() => {
    serverApi.fetchInspirationListsOnServer.mockReset()
  })

  it('returns the slug and last change of every inspiration list', async () => {
    serverApi.fetchInspirationListsOnServer.mockResolvedValue([
      { slug: 'first-year', title: 'First year', updatedAt: UPDATED_AT },
    ] as InspirationListSummaryParsed[])

    await expect(loadInspirationEntries()).resolves.toEqual([
      { slug: 'first-year', updatedAt: UPDATED_AT },
    ])
  })

  it('returns nothing when the API is unavailable', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    serverApi.fetchInspirationListsOnServer.mockRejectedValue(new Error('API down'))

    await expect(loadInspirationEntries()).resolves.toEqual([])
  })
})
