import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { UserDetailParsed } from '@keimelion/sdk/schemas'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { readPendingInviteToken, savePendingInviteToken } from '@/lib/pending-invite'
import { renderWithQueryClient } from '@/test/test-utils'
import { AccountLink } from './components/account-link'
import { LogOutButton } from './components/log-out-button'

const router = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }))
const authStorage = vi.hoisted(() => ({
  getStoredUser: vi.fn<() => Pick<UserDetailParsed, 'username' | 'email'> | null>(),
  getRefreshToken: vi.fn<() => string | null>(),
  clearSession: vi.fn(),
}))
const authApi = vi.hoisted(() => ({
  logout: vi.fn<(refreshToken: string | null) => Promise<void>>(),
}))

const navigation = vi.hoisted(() => ({ pathname: '/' }))

vi.mock('next/navigation', () => ({
  useRouter: () => router,
  usePathname: () => navigation.pathname,
}))
vi.mock('@/data-access/_shared/auth-storage', () => authStorage)
vi.mock('@/data-access/auth/auth.api', () => authApi)

beforeEach(() => {
  vi.clearAllMocks()
  authStorage.getStoredUser.mockReturnValue({ username: 'léa', email: 'lea@example.com' })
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
  it('shows the initial of the signed-in user and opens the profile', () => {
    renderWithQueryClient(<AccountLink />)

    const link = screen.getByRole('link', { name: 'Your profile' })
    expect(link).toHaveTextContent('L')
    expect(link).toHaveAttribute('href', '/profile')
    expect(link).not.toHaveAttribute('aria-current')
  })

  it('falls back to the email initial when the user has no username', () => {
    authStorage.getStoredUser.mockReturnValue({ username: null, email: 'axel@example.com' })
    renderWithQueryClient(<AccountLink />)

    expect(screen.getByRole('link', { name: 'Your profile' })).toHaveTextContent('A')
  })

  it('marks itself as the current page on the profile', () => {
    navigation.pathname = '/profile/info'
    renderWithQueryClient(<AccountLink />)

    expect(screen.getByRole('link', { name: 'Your profile' })).toHaveAttribute(
      'aria-current',
      'page',
    )
  })
})

describe('LogOutButton', () => {
  it('logs out: revokes the session, forgets it locally and goes home', async () => {
    savePendingInviteToken('b'.repeat(64), null)
    await logOut()

    await waitFor(() => {
      expect(router.replace).toHaveBeenCalledWith('/')
    })
    expect(authApi.logout).toHaveBeenCalledWith('refresh-token')
    expect(authStorage.clearSession).toHaveBeenCalledTimes(1)
    expect(readPendingInviteToken(null)).toBeNull()
    expect(router.refresh).toHaveBeenCalledTimes(1)
  })

  it('still logs out locally when the API cannot be reached', async () => {
    authApi.logout.mockRejectedValue(new Error('offline'))
    await logOut()

    await waitFor(() => {
      expect(authStorage.clearSession).toHaveBeenCalledTimes(1)
    })
    expect(router.replace).toHaveBeenCalledWith('/')
  })
})
