import { readFileSync } from 'node:fs'
import path from 'node:path'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LOCALES } from '@/lib/i18n/locale'
import type { Locale } from '@/lib/i18n/locale'
import { createEnglishServerTranslate } from '@/test/server-translate-mock'
import { renderWithIntl } from '@/test/test-utils'
import { mockDesktopViewport } from '@/test/viewport-mock'
import { LegalContact } from './components/legal-contact'
import { LegalDocument } from './components/legal-document'
import { LegalDocumentSheet } from './components/legal-document-sheet'
import { LegalNav } from './components/legal-nav'
import { LegalPageChips } from './components/legal-page-chips'
import { LEGAL_PAGES, LegalPages, isLegalPage } from './legal-pages'

const requestLocale = vi.hoisted((): { current: Locale } => ({ current: 'en' }))

vi.mock('@/lib/i18n/server-translate', () => ({
  getServerTranslate: () => Promise.resolve(createEnglishServerTranslate()),
  getRequestLocale: () => Promise.resolve(requestLocale.current),
}))

const CONTENT_DIRECTORY = path.join(process.cwd(), 'src', 'content', 'legal')
const PLACEHOLDER_PATTERN = /\[[A-Z][A-Z_]*\]/g
const UNLINKED_PLACEHOLDER_PATTERN = /\[[A-Z][A-Z_]*\](?!\()/g
const SECTION_HEADING_PATTERN = /^## /gm
const IN_SHORT_PREFIX = '> '

const scrollIntoView = vi.fn()

beforeEach(() => {
  Element.prototype.scrollIntoView = scrollIntoView
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe = vi.fn()
      disconnect = vi.fn()
    },
  )
})

afterEach(() => {
  vi.unstubAllGlobals()
  scrollIntoView.mockClear()
  requestLocale.current = 'en'
})

function readContent(locale: Locale, page: string): string {
  return readFileSync(path.join(CONTENT_DIRECTORY, locale, `${page}.md`), 'utf8')
}

function listPlaceholders(markdown: string): string[] {
  return [...new Set(markdown.match(PLACEHOLDER_PATTERN) ?? [])].sort()
}

describe('legal content', () => {
  it.each(LEGAL_PAGES)('opens %s with an in short box in every locale', (page) => {
    LOCALES.forEach((locale) => {
      expect(readContent(locale, page).startsWith(IN_SHORT_PREFIX)).toBe(true)
    })
  })

  it('leaves no placeholder in any page', () => {
    LOCALES.forEach((locale) => {
      LEGAL_PAGES.forEach((page) => {
        expect(readContent(locale, page).match(UNLINKED_PLACEHOLDER_PATTERN)).toBeNull()
      })
    })
  })

  it.each(LEGAL_PAGES)('keeps %s in step between French and English', (page) => {
    const french = readContent('fr', page)
    const english = readContent('en', page)

    expect(english.match(SECTION_HEADING_PATTERN)?.length).toBe(
      french.match(SECTION_HEADING_PATTERN)?.length,
    )
    expect(listPlaceholders(english)).toEqual(listPlaceholders(french))
  })

  it('documents every storage key on the cookies page', () => {
    const storageKeys = [
      'keimelion_web_session',
      'keimelion_access_token',
      'keimelion_refresh_token',
      'keimelion_user',
      'keimelion_email_not_verified',
      'keimelion_account_banned',
      'keimelion_locale',
      'keimelion.locale',
      '`theme`',
      'keimelion_reservations',
      'keimelion_pending_invite',
      'keimelion_extension_tip_seen',
      'keimelion_extension_tile_dismissed',
      'keimelion_countdown_flip:',
      'keimelion_grace_banner_dismissed',
      'keimelion_countdown_celebrated:',
    ]

    LOCALES.forEach((locale) => {
      const cookies = readContent(locale, LegalPages.COOKIES)
      storageKeys.forEach((key) => {
        expect(cookies).toContain(key)
      })
    })
  })
})

describe('LegalDocument', () => {
  it('renders the in short box and the detail headings of a private publisher and host', async () => {
    renderWithIntl(await LegalDocument({ page: LegalPages.NOTICE }))

    const inShort = screen.getByRole('complementary', { name: 'in short' })
    expect(inShort).toHaveTextContent('published and hosted by a private individual')
    expect(screen.getByRole('heading', { level: 3, name: 'Publisher' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 3, name: 'Hosting' })).toBeInTheDocument()
    expect(screen.queryByText(/RCS|share capital|\[[A-Z_]+\]/)).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'hello@keimelion.app' })).toHaveAttribute(
      'href',
      'mailto:hello@keimelion.app',
    )
  })

  it('opens external links in a new tab so an open form keeps what was typed', async () => {
    renderWithIntl(await LegalDocument({ page: LegalPages.PRIVACY }))

    const authority = screen.getByRole('link', { name: /^CNIL\s*\(opens in a new tab\)$/ })
    expect(authority).toHaveAttribute('target', '_blank')
    expect(authority).toHaveAttribute('rel', 'noopener noreferrer')
    expect(screen.getByRole('link', { name: 'privacy@keimelion.app' })).not.toHaveAttribute(
      'target',
    )
  })

  it('reads the Markdown of the request locale', async () => {
    requestLocale.current = 'fr'

    renderWithIntl(await LegalDocument({ page: LegalPages.PRIVACY }))

    expect(screen.getByRole('heading', { level: 3, name: 'Ce que nous collectons' })).toBeVisible()
  })
})

describe('LegalContact', () => {
  it('dates the legal pages from the code constant, with the version', async () => {
    renderWithIntl(await LegalContact({ className: null }))

    expect(screen.getByText('Updated December 6, 2026 · v1.0')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'hello@keimelion.app' })).toBeInTheDocument()
  })
})

describe('LegalPageChips', () => {
  it('links every legal page and marks the one being read', () => {
    renderWithIntl(<LegalPageChips currentPage={LegalPages.PRIVACY} />)

    const nav = screen.getByRole('navigation', { name: 'Legal pages' })
    const links = within(nav).getAllByRole('link')
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/legal/notice',
      '/legal/terms',
      '/legal/privacy',
      '/legal/affiliate-links',
      '/legal/cookies',
    ])
    expect(within(nav).getByRole('link', { name: 'Privacy' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'nearest', inline: 'center' })
  })
})

describe('LegalNav', () => {
  function renderNavWithSections(): void {
    renderWithIntl(
      <>
        <LegalNav currentPage={LegalPages.COOKIES} trailing={null} />
        {LEGAL_PAGES.map((page) => (
          <section key={page} id={page} />
        ))}
      </>,
    )
  }

  it('scrolls to the page of the link on desktop', async () => {
    mockDesktopViewport(true)

    renderNavWithSections()

    await waitFor(() => {
      expect(screen.getByRole('link', { name: 'Cookies' })).toHaveAttribute(
        'aria-current',
        'location',
      )
    })
    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'start' })
  })

  it('links each entry to the page path so a copied URL opens that page', () => {
    mockDesktopViewport(true)

    renderNavWithSections()

    expect(screen.getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/legal/privacy')
  })

  it('leaves the page where it is on mobile', () => {
    mockDesktopViewport(false)

    renderNavWithSections()

    expect(scrollIntoView).not.toHaveBeenCalled()
  })
})

describe('LegalDocumentSheet', () => {
  it('shows the document under its title and closes', async () => {
    const user = userEvent.setup()
    mockDesktopViewport(true)
    const onClose = vi.fn()
    renderWithIntl(
      <LegalDocumentSheet
        legalDocument={{ page: LegalPages.PRIVACY, content: <p>We collect only what we need.</p> }}
        onClose={onClose}
      />,
    )

    expect(await screen.findByRole('dialog', { name: 'Privacy' })).toHaveTextContent(
      'We collect only what we need.',
    )
    await user.keyboard('{Escape}')

    expect(onClose).toHaveBeenCalled()
  })
})

describe('isLegalPage', () => {
  it('accepts the five legal pages only', () => {
    expect(LEGAL_PAGES.every(isLegalPage)).toBe(true)
    expect(isLegalPage('imprint')).toBe(false)
  })
})
