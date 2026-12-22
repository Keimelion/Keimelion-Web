import { screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { renderWithIntl } from '@/test/test-utils'
import { BottomBar } from './bottom-bar'

const navigation = vi.hoisted(() => ({ pathname: '/' }))

vi.mock('next/navigation', () => ({
  usePathname: () => navigation.pathname,
}))

beforeEach(() => {
  navigation.pathname = '/'
})

function tabNames(): string[] {
  const bar = screen.getByRole('navigation', { name: 'Main navigation' })
  return within(bar)
    .getAllByRole('link')
    .map((link) => link.textContent)
}

describe('BottomBar', () => {
  it('offers My lists, Browse, Inspiration and Profile', () => {
    renderWithIntl(<BottomBar />)

    expect(tabNames()).toEqual(['My lists', 'Browse', 'Inspiration', 'Profile'])
    expect(screen.getByRole('link', { name: 'My lists' })).toHaveAttribute('href', '/lists')
    expect(screen.getByRole('link', { name: 'Profile' })).toHaveAttribute('href', '/profile')
  })

  it('marks the tab of the current section in brand pink', () => {
    navigation.pathname = '/lists/lea-axel'
    renderWithIntl(<BottomBar />)

    const activeTab = screen.getByRole('link', { name: 'My lists' })
    expect(activeTab).toHaveAttribute('aria-current', 'page')
    expect(activeTab).toHaveClass('text-brand')
    expect(screen.getByRole('link', { name: 'Browse' })).not.toHaveAttribute('aria-current')
  })
})
