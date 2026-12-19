import type { InspirationListSummaryParsed } from '@keimelion/sdk/schemas'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { loadExampleSlugs } from '@/features/seo/load-example-slugs'
import { buildRobots, buildSitemap } from '@/features/seo/seo'

const serverApi = vi.hoisted(() => ({
  fetchInspirationListsOnServer: vi.fn<() => Promise<InspirationListSummaryParsed[]>>(),
}))

vi.mock('@/data-access/public-lists/public-lists.server-api', () => serverApi)

const ORIGIN = 'https://keimelion.example'
const NO_ORIGIN = ''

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
  it('lists the public pages and every example list as absolute URLs', () => {
    const sitemap = buildSitemap(ORIGIN, ['first-year', 'house warming'])

    expect(sitemap.map((entry) => entry.url)).toEqual([
      `${ORIGIN}/`,
      `${ORIGIN}/browse`,
      `${ORIGIN}/extension`,
      `${ORIGIN}/legal`,
      `${ORIGIN}/examples/first-year`,
      `${ORIGIN}/examples/house%20warming`,
    ])
  })

  it('is empty when the public origin is not configured', () => {
    expect(buildSitemap(NO_ORIGIN, ['first-year'])).toEqual([])
  })
})

describe('loadExampleSlugs', () => {
  beforeEach(() => {
    serverApi.fetchInspirationListsOnServer.mockReset()
  })

  it('returns the slug of every example list', async () => {
    serverApi.fetchInspirationListsOnServer.mockResolvedValue([
      { slug: 'first-year' } as InspirationListSummaryParsed,
      { slug: 'wedding' } as InspirationListSummaryParsed,
    ])

    await expect(loadExampleSlugs()).resolves.toEqual(['first-year', 'wedding'])
  })

  it('returns no slug when the API is unavailable', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    serverApi.fetchInspirationListsOnServer.mockRejectedValue(new Error('API down'))

    await expect(loadExampleSlugs()).resolves.toEqual([])
  })
})
