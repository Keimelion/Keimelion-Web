import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { UserDetailParsed } from '@keimelion/sdk/schemas'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { readPendingInviteToken, savePendingInviteToken } from '@/lib/pending-invite'
import { renderWithQueryClient } from '@/test/test-utils'
import { AccountMenu } from './components/account-menu'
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

describe('AccountMenu', () => {
  it('shows the initial of the signed-in user and opens the profile from its menu', async () => {
    const user = userEvent.setup()
    renderWithQueryClient(<AccountMenu />)

    const trigger = screen.getByRole('button', { name: 'Your account' })
    expect(trigger).toHaveTextContent('L')
    await user.click(trigger)
    await user.click(await screen.findByRole('menuitem', { name: 'Profile' }))

    await waitFor(() => {
      expect(router.push).toHaveBeenCalledWith('/profile')
    })
  })

  it('falls back to the email initial when the user has no username', () => {
    authStorage.getStoredUser.mockReturnValue({ username: null, email: 'axel@example.com' })
    renderWithQueryClient(<AccountMenu />)

    expect(screen.getByRole('button', { name: 'Your account' })).toHaveTextContent('A')
  })

  it('logs out from its menu', async () => {
    const user = userEvent.setup()
    renderWithQueryClient(<AccountMenu />)

    await user.click(screen.getByRole('button', { name: 'Your account' }))
    expect(await screen.findByRole('menuitem', { name: 'Send feedback' })).toBeInTheDocument()
    await user.click(screen.getByRole('menuitem', { name: 'Log out' }))

    await waitFor(() => {
      expect(router.replace).toHaveBeenCalledWith('/')
    })
    expect(authStorage.clearSession).toHaveBeenCalled()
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
