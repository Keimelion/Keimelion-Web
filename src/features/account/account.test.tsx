import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { UserDetailParsed } from '@keimelion/sdk/schemas'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { readPendingInviteToken, savePendingInviteToken } from '@/lib/pending-invite'
import { renderWithQueryClient } from '@/test/test-utils'
import { AccountMenu } from './components/account-menu'
import { getUserDisplayName, getUserGivenName, getUserInitial } from './user-identity'

const router = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }))
const authStorage = vi.hoisted(() => ({
  getStoredUser:
    vi.fn<() => Pick<UserDetailParsed, 'firstName' | 'lastName' | 'username' | 'email'> | null>(),
  getRefreshToken: vi.fn<() => string | null>(),
  clearSession: vi.fn(),
}))
const authApi = vi.hoisted(() => ({
  logout: vi.fn<(refreshToken: string | null) => Promise<void>>(),
}))

vi.mock('next/navigation', () => ({ useRouter: () => router }))
vi.mock('@/data-access/_shared/auth-storage', () => authStorage)
vi.mock('@/data-access/auth/auth.api', () => authApi)

beforeEach(() => {
  vi.clearAllMocks()
  authStorage.getStoredUser.mockReturnValue({
    firstName: null,
    lastName: null,
    username: 'léa',
    email: 'lea@example.com',
  })
  authStorage.getRefreshToken.mockReturnValue('refresh-token')
  authApi.logout.mockResolvedValue(undefined)
})

async function openAccountMenu(): Promise<ReturnType<typeof userEvent.setup>> {
  const user = userEvent.setup()
  renderWithQueryClient(<AccountMenu />)
  await user.click(screen.getByRole('button', { name: 'Your account' }))
  return user
}

describe('AccountMenu', () => {
  it('shows the initial of the signed-in user on the avatar', () => {
    renderWithQueryClient(<AccountMenu />)

    expect(screen.getByRole('button', { name: 'Your account' })).toHaveTextContent('L')
  })

  it('shows the initial of the first name over the username', () => {
    authStorage.getStoredUser.mockReturnValue({
      firstName: 'zoé',
      lastName: 'Dupont',
      username: 'léa',
      email: 'lea@example.com',
    })
    renderWithQueryClient(<AccountMenu />)

    expect(screen.getByRole('button', { name: 'Your account' })).toHaveTextContent('Z')
  })

  it('falls back to the email initial when the user has no name', () => {
    authStorage.getStoredUser.mockReturnValue({
      firstName: null,
      lastName: null,
      username: null,
      email: 'axel@example.com',
    })
    renderWithQueryClient(<AccountMenu />)

    expect(screen.getByRole('button', { name: 'Your account' })).toHaveTextContent('A')
  })

  it('opens the profile, the legal pages and the feedback form', async () => {
    const user = await openAccountMenu()

    await user.click(screen.getByRole('menuitem', { name: 'Profile' }))
    expect(router.push).toHaveBeenCalledWith('/profile')

    await user.click(screen.getByRole('button', { name: 'Your account' }))
    await user.click(screen.getByRole('menuitem', { name: 'Legal' }))
    expect(router.push).toHaveBeenCalledWith('/legal')

    await user.click(screen.getByRole('button', { name: 'Your account' }))
    await user.click(screen.getByRole('menuitem', { name: 'Send feedback' }))
    expect(router.push).toHaveBeenCalledWith('/feedback')
  })

  it('logs out: revokes the session, forgets it locally and goes home', async () => {
    savePendingInviteToken('b'.repeat(64), null)
    const user = await openAccountMenu()

    await user.click(screen.getByRole('menuitem', { name: 'Log out' }))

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
    const user = await openAccountMenu()

    await user.click(screen.getByRole('menuitem', { name: 'Log out' }))

    await waitFor(() => {
      expect(authStorage.clearSession).toHaveBeenCalledTimes(1)
    })
    expect(router.replace).toHaveBeenCalledWith('/')
  })
})

describe('user identity', () => {
  const NAMELESS = { firstName: null, lastName: null, username: null, email: 'lea.m@example.com' }

  it.each([
    ['the first and last name', { firstName: 'Léa', lastName: 'Martin' }, 'Léa Martin'],
    ['the first name alone', { firstName: 'Léa', username: 'lea_m' }, 'Léa'],
    ['the last name alone', { lastName: 'Martin', username: 'lea_m' }, 'Martin'],
    ['the username without a name', { username: 'lea_m' }, 'lea_m'],
    ['the email local part without a name or username', {}, 'lea.m'],
  ])('displays %s', (_case, names, expected) => {
    expect(getUserDisplayName({ ...NAMELESS, ...names })).toBe(expected)
  })

  it('greets by first name, then by username, else by no name', () => {
    expect(getUserGivenName({ firstName: 'Léa', username: 'lea_m' })).toBe('Léa')
    expect(getUserGivenName({ firstName: null, username: 'lea_m' })).toBe('lea_m')
    expect(getUserGivenName({ firstName: null, username: null })).toBeNull()
  })

  it('takes the initial from the display name, emoji included', () => {
    expect(getUserInitial({ ...NAMELESS, firstName: 'élodie' })).toBe('É')
    expect(getUserInitial({ ...NAMELESS, firstName: '🎁 Léa' })).toBe('🎁')
    expect(getUserInitial(NAMELESS)).toBe('L')
  })
})
