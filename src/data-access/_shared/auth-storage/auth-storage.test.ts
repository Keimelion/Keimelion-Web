import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  SESSION_COOKIE_NAME,
  SessionStates,
  clearSession,
  getAccessToken,
  getRefreshToken,
  getSessionState,
  getStoredUser,
  isKnownRole,
  markAccountBanned,
  markEmailNotVerified,
  rotateTokens,
  saveSession,
  saveStoredUser,
} from '@/data-access/_shared/auth-storage'
import type { StoredUser } from '@/data-access/_shared/auth-storage'
import type { UserDetailParsed } from '@keimelion/sdk/schemas'
import { dismissGraceBanner, isGraceBannerDismissed } from '@/lib/grace-banner-dismissal'
import { subscribeToStorage } from '@/lib/subscribe-to-storage'

const STORED_USER_KEY = 'keimelion_user'
const REFRESH_TOKEN_KEY = 'keimelion_refresh_token'

function readSessionCookie(): string | null {
  const match = document.cookie
    .split('; ')
    .find((entry) => entry.startsWith(`${SESSION_COOKIE_NAME}=`))
  if (!match) return null
  const value = match.split('=')[1] ?? ''
  return value === '' ? null : value
}

function forceClearSessionCookie(): void {
  document.cookie = `${SESSION_COOKIE_NAME}=; path=/; max-age=0`
}

const OWNER_USER: UserDetailParsed = {
  id: 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee',
  email: 'owner@example.com',
  username: 'owner',
  firstName: null,
  lastName: null,
  authProvider: 'email' as const,
  role: 'user' as const,
  avatarImageId: null,
  avatar: null,
  isCgvAccepted: true,
  cgvAcceptedAt: null,
  isMarketingOptedIn: false,
  defaultCurrency: 'EUR' as const,
  emailPreferences: { news: false, giftReserved: true },
  locale: 'en' as const,
  emailVerifiedAt: null,
  emailVerificationDeadlineAt: new Date('2024-01-08T00:00:00.000Z'),
  lastActiveAt: null,
  createdAt: new Date('2024-01-01T00:00:00.000Z'),
  updatedAt: new Date('2024-01-01T00:00:00.000Z'),
}

function toStoredUser(user: UserDetailParsed): StoredUser {
  return {
    id: user.id,
    email: user.email,
    username: user.username,
    firstName: user.firstName,
    lastName: user.lastName,
    role: user.role,
    emailVerificationDeadlineAt: user.emailVerificationDeadlineAt,
  }
}

const STORED_OWNER_USER = toStoredUser(OWNER_USER)

beforeEach(() => {
  localStorage.clear()
  forceClearSessionCookie()
})

afterEach(() => {
  localStorage.clear()
  forceClearSessionCookie()
})

describe('isKnownRole', () => {
  it('accepts every role of the SDK', () => {
    expect(isKnownRole('user')).toBe(true)
    expect(isKnownRole('moderator')).toBe(true)
    expect(isKnownRole('admin')).toBe(true)
  })

  it('rejects unknown role strings', () => {
    expect(isKnownRole('superadmin')).toBe(false)
    expect(isKnownRole('')).toBe(false)
  })
})

describe('saveSession / clearSession', () => {
  it('writes token, refresh token, user, and role cookie atomically', () => {
    saveSession('tok-abc', 'refresh-abc', OWNER_USER)
    expect(getAccessToken()).toBe('tok-abc')
    expect(getRefreshToken()).toBe('refresh-abc')
    expect(getStoredUser()).toEqual(STORED_OWNER_USER)
    expect(readSessionCookie()).toBe('user')
  })

  it('clears token, refresh token, user, and cookie atomically', () => {
    saveSession('tok', 'refresh-tok', OWNER_USER)
    clearSession()
    expect(getAccessToken()).toBeNull()
    expect(getRefreshToken()).toBeNull()
    expect(getStoredUser()).toBeNull()
    expect(readSessionCookie()).toBeNull()
  })
})

describe('grace banner dismissal', () => {
  it('lasts until the next sign-in or sign-out in this tab', () => {
    dismissGraceBanner()
    expect(isGraceBannerDismissed()).toBe(true)
    saveSession('access', 'refresh', OWNER_USER)
    expect(isGraceBannerDismissed()).toBe(false)

    dismissGraceBanner()
    clearSession()
    expect(isGraceBannerDismissed()).toBe(false)
  })
})

describe('saveStoredUser', () => {
  it('replaces the stored user without touching the tokens', () => {
    const verifiedUser = { ...OWNER_USER, emailVerificationDeadlineAt: null }
    saveSession('access', 'refresh', OWNER_USER)
    saveStoredUser(verifiedUser)
    expect(getStoredUser()).toEqual(toStoredUser(verifiedUser))
    expect(getAccessToken()).toBe('access')
    expect(getRefreshToken()).toBe('refresh')
    expect(readSessionCookie()).toBe('user')
  })

  it('keeps the session cookie in step with a role change', () => {
    saveSession('access', 'refresh', OWNER_USER)
    saveStoredUser({ ...OWNER_USER, role: 'moderator' })
    expect(readSessionCookie()).toBe('moderator')
  })

  it('writes no cookie without a session', () => {
    saveStoredUser(OWNER_USER)
    expect(readSessionCookie()).toBeNull()
  })
})

describe('same-tab notification', () => {
  it('tells the subscribers of this tab, after the call returns, when the session changes', async () => {
    const onChange = vi.fn()
    const unsubscribe = subscribeToStorage(onChange)

    saveSession('access', 'refresh', OWNER_USER)
    expect(onChange).not.toHaveBeenCalled()
    await Promise.resolve()
    expect(onChange).toHaveBeenCalledOnce()

    clearSession()
    await Promise.resolve()
    expect(onChange).toHaveBeenCalledTimes(2)
    unsubscribe()
  })
})

describe('rotateTokens', () => {
  it('updates both tokens without touching the stored user or cookie', () => {
    saveSession('old-access', 'old-refresh', OWNER_USER)
    rotateTokens('new-access', 'new-refresh')
    expect(getAccessToken()).toBe('new-access')
    expect(getRefreshToken()).toBe('new-refresh')
    expect(getStoredUser()).toEqual(STORED_OWNER_USER)
    expect(readSessionCookie()).toBe('user')
  })
})

describe('getRefreshToken', () => {
  it('returns null when no refresh token is stored', () => {
    expect(getRefreshToken()).toBeNull()
  })

  it('returns the stored refresh token', () => {
    localStorage.setItem(REFRESH_TOKEN_KEY, 'rf-token')
    expect(getRefreshToken()).toBe('rf-token')
  })
})

describe('getSessionState', () => {
  it('is none without a refresh token', () => {
    expect(getSessionState()).toBe(SessionStates.NONE)
  })

  it('is active once a session is saved', () => {
    saveSession('access', 'refresh', OWNER_USER)
    expect(getSessionState()).toBe(SessionStates.ACTIVE)
  })

  it('is email_not_verified after markEmailNotVerified, keeping the refresh token and cookie', () => {
    saveSession('access', 'refresh', OWNER_USER)
    markEmailNotVerified()
    expect(getSessionState()).toBe(SessionStates.EMAIL_NOT_VERIFIED)
    expect(getAccessToken()).toBeNull()
    expect(getRefreshToken()).toBe('refresh')
    expect(getStoredUser()).toEqual(STORED_OWNER_USER)
    expect(readSessionCookie()).toBe('user')
  })

  it('goes back to active when the tokens rotate', () => {
    saveSession('access', 'refresh', OWNER_USER)
    markEmailNotVerified()
    rotateTokens('new-access', 'new-refresh')
    expect(getSessionState()).toBe(SessionStates.ACTIVE)
    expect(readSessionCookie()).toBe('user')
  })

  it('is account_banned after markAccountBanned, with the session cleared', () => {
    saveSession('access', 'refresh', OWNER_USER)
    markAccountBanned()
    expect(getSessionState()).toBe(SessionStates.ACCOUNT_BANNED)
    expect(getAccessToken()).toBeNull()
    expect(getRefreshToken()).toBeNull()
    expect(readSessionCookie()).toBeNull()
  })

  it('goes back to active when a new session is saved after a ban', () => {
    markAccountBanned()
    saveSession('access', 'refresh', OWNER_USER)
    expect(getSessionState()).toBe(SessionStates.ACTIVE)
  })

  it('goes back to none when the session is cleared', () => {
    saveSession('access', 'refresh', OWNER_USER)
    markEmailNotVerified()
    clearSession()
    expect(getSessionState()).toBe(SessionStates.NONE)
    saveSession('access', 'refresh', OWNER_USER)
    expect(getSessionState()).toBe(SessionStates.ACTIVE)
  })
})

describe('getStoredUser', () => {
  it('returns null when no user is stored', () => {
    expect(getStoredUser()).toBeNull()
  })

  it('still reads a user stored before the SDK added fields to it', () => {
    const legacyUser: Record<string, unknown> = { ...OWNER_USER }
    delete legacyUser.emailPreferences
    delete legacyUser.locale
    saveSession('tok', 'refresh-tok', OWNER_USER)
    localStorage.setItem(STORED_USER_KEY, JSON.stringify(legacyUser))
    expect(getStoredUser()).toEqual(STORED_OWNER_USER)
  })

  it('reads a user stored before the first and last name existed as having none', () => {
    const legacyUser: Record<string, unknown> = { ...OWNER_USER }
    delete legacyUser.firstName
    delete legacyUser.lastName
    saveSession('tok', 'refresh-tok', { ...OWNER_USER, firstName: 'Léa', lastName: 'Martin' })
    localStorage.setItem(STORED_USER_KEY, JSON.stringify(legacyUser))
    expect(getStoredUser()).toEqual(STORED_OWNER_USER)
  })

  it('keeps the first and last name of the stored user', () => {
    const namedUser = { ...OWNER_USER, firstName: 'Léa', lastName: 'Martin' }
    saveSession('tok', 'refresh-tok', namedUser)
    expect(getStoredUser()).toEqual(toStoredUser(namedUser))
  })

  it.each([
    ['is tampered', '{not valid json at all!!!}'],
    ['has the wrong shape', JSON.stringify({ foo: 'bar' })],
  ])('returns null without touching the session when stored JSON %s', (_case, storedUser) => {
    saveSession('tok', 'refresh-tok', OWNER_USER)
    localStorage.setItem(STORED_USER_KEY, storedUser)
    expect(getStoredUser()).toBeNull()
    expect(localStorage.getItem(STORED_USER_KEY)).toBe(storedUser)
    expect(getAccessToken()).toBe('tok')
    expect(getRefreshToken()).toBe('refresh-tok')
    expect(readSessionCookie()).toBe('user')
  })
})
