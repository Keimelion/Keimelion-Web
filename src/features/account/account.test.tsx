import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { UserDetailParsed } from '@keimelion/sdk/schemas'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { readPendingInviteToken, savePendingInviteToken } from '@/lib/pending-invite'
import { renderWithQueryClient } from '@/test/test-utils'
import { AccountLink } from './components/account-link'
import { LogOutButton } from './components/log-out-button'

const fullPageNavigation = vi.hoisted(() => ({ replaceWithFullReload: vi.fn() }))
const authStorage = vi.hoisted(() => ({
  getStoredUser: vi.fn<() => Pick<UserDetailParsed, 'username' | 'email'> | null>(),
  getRefreshToken: vi.fn<() => string | null>(),
  clearSession: vi.fn(),
}))
const authApi = vi.hoisted(() => ({
  logout: vi.fn<(refreshToken: string | null) => Promise<void>>(),
}))

const LEA = { username: 'léa', email: 'lea@example.com' }
const EMAIL_ONLY_USER = { username: null, email: 'axel@example.com' }

const navigation = vi.hoisted(() => ({ pathname: '/' }))

vi.mock('next/navigation', () => ({
  usePathname: () => navigation.pathname,
}))
vi.mock('@/lib/full-page-navigation', () => fullPageNavigation)
vi.mock('@/data-access/_shared/auth-storage', () => authStorage)
vi.mock('@/data-access/auth/auth.api', () => authApi)

beforeEach(() => {
  vi.clearAllMocks()
  authStorage.getStoredUser.mockReturnValue(LEA)
  authStorage.getRefreshToken.mockReturnValue('refresh-token')
  authApi.logout.mockResolvedValue(undefined)
  navigation.pathname = '/'
})

async function logOut(): Promise<void> {
  const user = userEvent.setup()
  renderWithQueryClient(<LogOutButton />)
  await user.click(screen.getByRole('button', { name: 'Log out' }))
}

describe('AccountLink', () => {
  it('shows the initial and the name of the signed-in user and leads straight to the profile', () => {
    renderWithQueryClient(<AccountLink />)

    const link = screen.getByRole('link', { name: 'My profile léa' })
    expect(link).toHaveAttribute('href', '/profile')
    expect(link).toHaveTextContent('L')
    expect(link).not.toHaveAttribute('aria-current')
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('is marked as current on the profile pages', () => {
    navigation.pathname = '/profile/info'
    renderWithQueryClient(<AccountLink />)

    expect(screen.getByRole('link', { name: 'My profile léa' })).toHaveAttribute(
      'aria-current',
      'page',
    )
  })

  it('falls back to the email when the user has no username', () => {
    authStorage.getStoredUser.mockReturnValue(EMAIL_ONLY_USER)
    renderWithQueryClient(<AccountLink />)

    expect(screen.getByRole('link', { name: 'My profile axel@example.com' })).toHaveTextContent('A')
  })

  it('shows its label when the user is not known on this device', () => {
    authStorage.getStoredUser.mockReturnValue(null)
    renderWithQueryClient(<AccountLink />)

    expect(screen.getByRole('link', { name: 'My profile' })).toHaveAttribute('href', '/profile')
  })
})

describe('LogOutButton', () => {
  it('logs out: revokes the session, forgets it locally and goes home', async () => {
    savePendingInviteToken('b'.repeat(64), null)
    await logOut()

    await waitFor(() => {
      expect(fullPageNavigation.replaceWithFullReload).toHaveBeenCalledWith('/')
    })
    expect(authApi.logout).toHaveBeenCalledWith('refresh-token')
    expect(authStorage.clearSession).toHaveBeenCalledTimes(1)
    expect(readPendingInviteToken(null)).toBeNull()
  })

  it('still logs out locally when the API cannot be reached', async () => {
    authApi.logout.mockRejectedValue(new Error('offline'))
    await logOut()

    await waitFor(() => {
      expect(authStorage.clearSession).toHaveBeenCalledTimes(1)
    })
    expect(fullPageNavigation.replaceWithFullReload).toHaveBeenCalledWith('/')
  })
})
