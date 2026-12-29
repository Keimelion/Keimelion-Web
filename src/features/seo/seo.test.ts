import type { InspirationListSummaryParsed } from '@keimelion/sdk/schemas'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { buildLocalizedAlternates, buildSingleLanguageAlternates } from '@/features/seo/alternates'
import { loadInspirationEntries } from '@/features/seo/load-inspiration-entries'
import { buildListingMetadata } from '@/features/seo/listing-metadata'
import { buildRobots, buildSitemap } from '@/features/seo/seo'
import type { InspirationEntry } from '@/features/seo/seo'
import {
  buildFrequentQuestionsStructuredData,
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
const EARLIER = new Date('2026-11-01T10:00:00.000Z')
const FRENCH_BIRTH: InspirationEntry = {
  slug: 'premiers mois',
  language: 'fr',
  occasionSlug: 'birth',
  updatedAt: UPDATED_AT,
}
const ENGLISH_BIRTH: InspirationEntry = {
  slug: 'first-year',
  language: 'en',
  occasionSlug: 'birth',
  updatedAt: EARLIER,
}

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
  it('lists each inspiration list once, and the listings only in languages that have lists', () => {
    const sitemap = buildSitemap(ORIGIN, [
      FRENCH_BIRTH,
      { ...FRENCH_BIRTH, slug: 'cremaillere', occasionSlug: 'first-apartment', updatedAt: EARLIER },
    ])

    expect(sitemap.map((entry) => entry.url)).toEqual([
      `${ORIGIN}/fr`,
      `${ORIGIN}/en`,
      `${ORIGIN}/fr/browse`,
      `${ORIGIN}/en/browse`,
      `${ORIGIN}/fr/legal`,
      `${ORIGIN}/en/legal`,
      `${ORIGIN}/fr/inspiration`,
      `${ORIGIN}/fr/inspiration/occasion/birth`,
      `${ORIGIN}/fr/inspiration/occasion/first-apartment`,
      `${ORIGIN}/fr/inspiration/premiers%20mois`,
      `${ORIGIN}/fr/inspiration/cremaillere`,
    ])
    expect(sitemap.slice(6)).toEqual([
      { url: `${ORIGIN}/fr/inspiration`, lastModified: UPDATED_AT },
      { url: `${ORIGIN}/fr/inspiration/occasion/birth`, lastModified: UPDATED_AT },
      { url: `${ORIGIN}/fr/inspiration/occasion/first-apartment`, lastModified: EARLIER },
      { url: `${ORIGIN}/fr/inspiration/premiers%20mois`, lastModified: UPDATED_AT },
      { url: `${ORIGIN}/fr/inspiration/cremaillere`, lastModified: EARLIER },
    ])
  })

  it('declares both languages of a listing once both have lists, each with its own date', () => {
    const sitemap = buildSitemap(ORIGIN, [FRENCH_BIRTH, ENGLISH_BIRTH])
    const languages = {
      fr: `${ORIGIN}/fr/inspiration/occasion/birth`,
      en: `${ORIGIN}/en/inspiration/occasion/birth`,
      'x-default': `${ORIGIN}/en/inspiration/occasion/birth`,
    }

    expect(sitemap.filter(({ url }) => url.includes('/occasion/'))).toEqual([
      { url: languages.fr, lastModified: UPDATED_AT, alternates: { languages } },
      { url: languages.en, lastModified: EARLIER, alternates: { languages } },
    ])
  })

  it('gives language alternates to translated pages', () => {
    expect(
      buildSitemap(ORIGIN, []).find((entry) => entry.url === `${ORIGIN}/fr/browse`)?.alternates,
    ).toEqual({
      languages: {
        fr: `${ORIGIN}/fr/browse`,
        en: `${ORIGIN}/en/browse`,
        'x-default': `${ORIGIN}/en/browse`,
      },
    })
  })

  it('is empty when the public origin is not configured', () => {
    expect(buildSitemap(NO_ORIGIN, [FRENCH_BIRTH])).toEqual([])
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

describe('buildSingleLanguageAlternates', () => {
  it('declares only the address in the language of the list', () => {
    expect(buildSingleLanguageAlternates('/inspiration/premiers-mois', 'fr')).toEqual({
      canonical: '/fr/inspiration/premiers-mois',
      languages: {
        fr: '/fr/inspiration/premiers-mois',
        'x-default': '/fr/inspiration/premiers-mois',
      },
    })
  })
})

describe('buildListingMetadata', () => {
  const LISTING = { path: '/inspiration', title: 'Ideas', description: 'Lists' }

  it('declares both languages when both have lists', () => {
    const metadata = buildListingMetadata({
      ...LISTING,
      locale: 'fr',
      availableLocales: ['fr', 'en'],
    })

    expect(metadata.robots).toBeUndefined()
    expect(metadata.alternates?.languages).toMatchObject({
      fr: '/fr/inspiration',
      en: '/en/inspiration',
    })
    expect(metadata.openGraph).toMatchObject({
      url: '/fr/inspiration',
      images: [{ url: '/fr/share-image' }],
    })
  })

  it('is indexed without hreflang when it is the only language with lists', () => {
    const metadata = buildListingMetadata({ ...LISTING, locale: 'fr', availableLocales: ['fr'] })

    expect(metadata.robots).toBeUndefined()
    expect(metadata.alternates).toEqual({ canonical: '/fr/inspiration' })
  })

  it('is kept out of search results in a language without lists', () => {
    const metadata = buildListingMetadata({ ...LISTING, locale: 'en', availableLocales: ['fr'] })

    expect(metadata.robots).toEqual({ index: false, follow: true })
    expect(metadata.alternates).toEqual({ canonical: '/en/inspiration' })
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
    const listUrl = `${ORIGIN}/en/inspiration/first-year`
    const data = buildInspirationStructuredData({
      origin: ORIGIN,
      locale: 'en',
      breadcrumbLinks: [
        { href: '/inspiration', label: 'Inspiration' },
        { href: '/inspiration/occasion/birth', label: 'New baby' },
      ],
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
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Inspiration',
            item: `${ORIGIN}/en/inspiration`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'New baby',
            item: `${ORIGIN}/en/inspiration/occasion/birth`,
          },
          { '@type': 'ListItem', position: 3, name: 'First year', item: listUrl },
        ],
      },
    ])
  })

  it('describes the frequent questions of an occasion', () => {
    const data = buildFrequentQuestionsStructuredData([{ question: 'When?', answer: 'Early.' }])

    expect(data['@graph']).toEqual([
      {
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'When?',
            acceptedAnswer: { '@type': 'Answer', text: 'Early.' },
          },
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

  it('returns the slug, language, occasion and last change of every inspiration list', async () => {
    serverApi.fetchInspirationListsOnServer.mockResolvedValue([
      { slug: 'first-year', language: 'en', occasionType: null, updatedAt: UPDATED_AT },
    ] as InspirationListSummaryParsed[])

    await expect(loadInspirationEntries()).resolves.toEqual([
      { slug: 'first-year', language: 'en', occasionSlug: 'other', updatedAt: UPDATED_AT },
    ])
  })

  it('returns nothing when the API is unavailable', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    serverApi.fetchInspirationListsOnServer.mockRejectedValue(new Error('API down'))

    await expect(loadInspirationEntries()).resolves.toEqual([])
  })
})
