import { screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createEnglishServerTranslate } from '@/test/server-translate-mock'
import { renderWithIntl } from '@/test/test-utils'
import { SiteFooter } from './site-footer'

const navigation = vi.hoisted(() => ({ pathname: '/lists' }))

vi.mock('next/navigation', () => ({
  usePathname: () => navigation.pathname,
  useRouter: () => ({ refresh: vi.fn(), replace: vi.fn() }),
}))

vi.mock('@/lib/i18n/server-translate', () => ({
  getServerTranslate: () => Promise.resolve(createEnglishServerTranslate()),
}))

const TEST_APP_VERSION = '1.2.3'

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('SiteFooter', () => {
  it('links once to the legal pages, without a feedback link', async () => {
    renderWithIntl(await SiteFooter({}))

    const nav = screen.getByRole('navigation', { name: 'Legal and feedback' })
    const links = within(nav).getAllByRole('link')
    expect(links.map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
      ['Legal information', '/en/legal'],
    ])
  })

  it('signs off with the current year and the app version', async () => {
    vi.stubEnv('NEXT_PUBLIC_APP_VERSION', TEST_APP_VERSION)
    renderWithIntl(await SiteFooter({}))

    const year = String(new Date().getFullYear())
    expect(screen.getByRole('contentinfo')).toHaveTextContent(
      `© ${year} Keimêlion · v${TEST_APP_VERSION}`,
    )
  })

  it.each(['/en', '/fr/browse', '/fr/inspiration/first-year'])(
    'offers the language picker on %s, whose address carries the language',
    async (pathname) => {
      navigation.pathname = pathname
      renderWithIntl(await SiteFooter({}))

      expect(screen.getByRole('button', { name: /select language/i })).toBeInTheDocument()
    },
  )

  it.each(['/lists', '/l/wedding'])('leaves the language picker out of %s', async (pathname) => {
    navigation.pathname = pathname
    renderWithIntl(await SiteFooter({}))

    expect(screen.queryByRole('button', { name: /select language/i })).not.toBeInTheDocument()
  })
})
