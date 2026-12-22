import Link from 'next/link'
import { screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createEnglishServerTranslate } from '@/test/server-translate-mock'
import { renderWithIntl } from '@/test/test-utils'
import { TopNav } from './top-nav'

const navigation = vi.hoisted(() => ({ pathname: '/' }))

vi.mock('next/navigation', () => ({
  usePathname: () => navigation.pathname,
  useRouter: () => ({ refresh: vi.fn() }),
}))

vi.mock('next-themes', () => ({
  useTheme: () => ({ theme: 'system', setTheme: vi.fn() }),
}))

vi.mock('@/lib/i18n/server-translate', () => ({
  getServerTranslate: () => Promise.resolve(createEnglishServerTranslate()),
}))

beforeEach(() => {
  navigation.pathname = '/'
})

async function renderTopNav(isSignedIn: boolean): Promise<void> {
  renderWithIntl(
    await TopNav({ isSignedIn, accountLink: <Link href="/profile">Your profile</Link> }),
  )
}

function navLinkNames(): string[] {
  const nav = screen.getByRole('navigation', { name: 'Main navigation' })
  return within(nav)
    .getAllByRole('link')
    .map((link) => link.textContent)
}

describe('TopNav', () => {
  it('shows My lists, Browse, Inspiration and the profile link when signed in, without a New list button', async () => {
    await renderTopNav(true)

    expect(navLinkNames()).toEqual(['My lists', 'Browse', 'Inspiration'])
    expect(screen.queryByRole('link', { name: 'New list' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Your profile' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Log in' })).not.toBeInTheDocument()
  })

  it.each(['/en/inspiration', '/en/inspiration/occasion/birth', '/en/inspiration/first-year'])(
    'marks Inspiration as the current entry on %s',
    async (pathname) => {
      navigation.pathname = pathname
      await renderTopNav(true)

      expect(screen.getByRole('link', { name: 'Inspiration' })).toHaveAttribute(
        'aria-current',
        'page',
      )
      expect(screen.getByRole('link', { name: 'Browse' })).not.toHaveAttribute('aria-current')
    },
  )

  it('leaves the language and theme pickers to the profile when signed in', async () => {
    await renderTopNav(true)

    expect(screen.queryByRole('button', { name: /select language/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /theme/i })).not.toBeInTheDocument()
  })

  it('shows only the logo and Log in to a guest', async () => {
    await renderTopNav(false)

    expect(screen.queryByRole('navigation', { name: 'Main navigation' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Log in' })).toHaveAttribute(
      'href',
      '/auth/login?next=%2F',
    )
    expect(screen.queryByRole('link', { name: 'Create my list' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /select language/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /theme/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Your profile' })).not.toBeInTheDocument()
  })

  it('marks Browse as the current page under its localized address', async () => {
    navigation.pathname = '/fr/browse'
    await renderTopNav(true)

    expect(screen.getByRole('link', { name: 'Browse' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'My lists' })).not.toHaveAttribute('aria-current')
  })

  it('links the logo home', async () => {
    await renderTopNav(false)

    expect(screen.getByRole('link', { name: /home/ })).toHaveAttribute('href', '/en')
  })

  it('underlines the link of the current section in brand', async () => {
    navigation.pathname = '/lists/lea-axel'
    await renderTopNav(true)

    const activeLink = screen.getByRole('link', { name: 'My lists' })
    expect(activeLink).toHaveAttribute('aria-current', 'page')
    expect(activeLink).toHaveClass('shadow-[inset_0_-2px_0_var(--brand)]')
    expect(screen.getByRole('link', { name: 'Browse' })).not.toHaveAttribute('aria-current')
  })
})
