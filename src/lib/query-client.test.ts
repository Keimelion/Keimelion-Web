import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Mock } from 'vitest'
import type * as QueryClientModule from './query-client'
import { ApiError } from '@keimelion/sdk/client'
import { ErrorCode } from '@keimelion/sdk/enums'
import type * as AuthStorageModule from '@/data-access/_shared/auth-storage'
import type * as NotifyModule from '@/lib/notify'

vi.mock('@/lib/notify', () => ({
  notifyError: vi.fn(),
}))

interface FreshModules {
  createQueryClient: typeof QueryClientModule.createQueryClient
  saveSession: typeof AuthStorageModule.saveSession
  notifyError: typeof NotifyModule.notifyError
}

async function freshQueryClientModule(): Promise<FreshModules> {
  vi.resetModules()
  const queryClientModule = await import('./query-client')
  const storageModule = await import('@/data-access/_shared/auth-storage')
  const notifyModule = await import('@/lib/notify')
  return {
    createQueryClient: queryClientModule.createQueryClient,
    saveSession: storageModule.saveSession,
    notifyError: notifyModule.notifyError,
  }
}

let mockAssign: Mock
let originalLocationDescriptor: PropertyDescriptor | undefined

beforeEach(() => {
  localStorage.clear()
  vi.clearAllMocks()

  originalLocationDescriptor = Object.getOwnPropertyDescriptor(window, 'location')
  mockAssign = vi.fn()
  Object.defineProperty(window, 'location', {
    configurable: true,
    writable: true,
    value: { assign: mockAssign, pathname: '/lists/abc', search: '?tab=guests', hash: '' },
  })
})

afterEach(() => {
  if (originalLocationDescriptor) {
    Object.defineProperty(window, 'location', originalLocationDescriptor)
  }
})

const TEST_USER = {
  id: 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee',
  email: 'admin@keimelion.app',
  username: 'admin',
  firstName: null,
  lastName: null,
  authProvider: 'email' as const,
  role: 'admin' as const,
  avatarImageId: null,
  avatar: null,
  isCgvAccepted: true,
  cgvAcceptedAt: null,
  isMarketingOptedIn: false,
  defaultCurrency: 'EUR' as const,
  emailPreferences: { news: false, giftReserved: true },
  locale: 'en' as const,
  emailVerifiedAt: null,
  emailVerificationDeadlineAt: null,
  lastActiveAt: null,
  createdAt: new Date('2024-01-01T00:00:00.000Z'),
  updatedAt: new Date('2024-01-01T00:00:00.000Z'),
}

describe('QueryClient MutationCache onError', () => {
  it('calls notifyError with a non-401 error', async () => {
    const { createQueryClient, notifyError } = await freshQueryClientModule()
    const client = createQueryClient()

    await client
      .getMutationCache()
      .build(client, { mutationFn: () => Promise.reject(new Error('Server exploded')) })
      .execute(undefined)
      .catch(() => undefined)

    expect(notifyError).toHaveBeenCalledWith(new Error('Server exploded'))
  })

  it('falls back to a generic title when the thrown value is not an Error', async () => {
    const { createQueryClient, notifyError } = await freshQueryClientModule()
    const client = createQueryClient()

    await client
      .getMutationCache()
      .build(client, {
        mutationFn: () =>
          // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors
          Promise.reject('not an error object'),
      })
      .execute(undefined)
      .catch(() => undefined)

    expect(notifyError).toHaveBeenCalledWith({ title: 'Something went wrong' })
  })

  it('does not call notifyError when meta.silent is true', async () => {
    const { createQueryClient, notifyError } = await freshQueryClientModule()
    const client = createQueryClient()

    await client
      .getMutationCache()
      .build(client, {
        mutationFn: () => Promise.reject(new Error('Silent failure')),
        meta: { silent: true },
      })
      .execute(undefined)
      .catch(() => undefined)

    expect(notifyError).not.toHaveBeenCalled()
  })

  it('redirects to the login page on 401 and clears storage + cache', async () => {
    const { createQueryClient, saveSession } = await freshQueryClientModule()
    const client = createQueryClient()
    saveSession('doomed-token', 'refresh-doomed', TEST_USER)
    client.setQueryData(['some', 'cached', 'data'], { value: 42 })

    await client
      .getMutationCache()
      .build(client, {
        mutationFn: () =>
          Promise.reject(
            new ApiError({
              code: 'UNAUTHORIZED',
              message: 'Unauthorized',
              status: 401,
              metadata: {},
            }),
          ),
      })
      .execute(undefined)
      .catch(() => undefined)

    expect(mockAssign).toHaveBeenCalledWith('/auth/login?next=%2Flists%2Fabc%3Ftab%3Dguests')
    expect(localStorage.getItem('keimelion_access_token')).toBeNull()
    expect(localStorage.getItem('keimelion_user')).toBeNull()
    expect(client.getQueryData(['some', 'cached', 'data'])).toBeUndefined()
  })

  it('does NOT call notifyError when a 401 triggers a redirect', async () => {
    const { createQueryClient, notifyError } = await freshQueryClientModule()
    const client = createQueryClient()

    await client
      .getMutationCache()
      .build(client, {
        mutationFn: () =>
          Promise.reject(
            new ApiError({
              code: 'UNAUTHORIZED',
              message: 'Unauthorized',
              status: 401,
              metadata: {},
            }),
          ),
      })
      .execute(undefined)
      .catch(() => undefined)

    expect(notifyError).not.toHaveBeenCalled()
  })

  it('skips the redirect when meta.skipUnauthorizedRedirect is true and calls notifyError', async () => {
    const { createQueryClient, notifyError } = await freshQueryClientModule()
    const client = createQueryClient()

    await client
      .getMutationCache()
      .build(client, {
        mutationFn: () =>
          Promise.reject(
            new ApiError({
              code: 'INVALID_CREDENTIALS',
              message: 'Invalid credentials',
              status: 401,
              metadata: {},
            }),
          ),
        meta: { skipUnauthorizedRedirect: true },
      })
      .execute(undefined)
      .catch(() => undefined)

    expect(mockAssign).not.toHaveBeenCalled()
    expect(notifyError).toHaveBeenCalledWith(
      new ApiError({
        code: 'INVALID_CREDENTIALS',
        message: 'Invalid credentials',
        status: 401,
        metadata: {},
      }),
    )
  })
})

describe('QueryClient on 403 EMAIL_NOT_VERIFIED', () => {
  function emailNotVerifiedError(): ApiError {
    return new ApiError({
      code: ErrorCode.EMAIL_NOT_VERIFIED,
      message: 'Email address has not been verified',
      status: 403,
      metadata: {},
    })
  }

  it('keeps the session and sends a failed mutation to the check-inbox screen', async () => {
    const { createQueryClient, saveSession, notifyError } = await freshQueryClientModule()
    const client = createQueryClient()
    saveSession('access', 'refresh', TEST_USER)

    await expect(
      client
        .getMutationCache()
        .build(client, { mutationFn: () => Promise.reject(emailNotVerifiedError()) })
        .execute(undefined),
    ).rejects.toMatchObject({ code: ErrorCode.EMAIL_NOT_VERIFIED })

    expect(mockAssign).toHaveBeenCalledWith('/auth/check-inbox')
    expect(localStorage.getItem('keimelion_refresh_token')).toBe('refresh')
    expect(notifyError).not.toHaveBeenCalled()
  })

  it('keeps the session and sends a failed query to the check-inbox screen', async () => {
    const { createQueryClient, saveSession } = await freshQueryClientModule()
    const client = createQueryClient()
    saveSession('access', 'refresh', TEST_USER)

    await expect(
      client.query({
        queryKey: ['profile'],
        queryFn: () => Promise.reject(emailNotVerifiedError()),
      }),
    ).rejects.toMatchObject({ code: ErrorCode.EMAIL_NOT_VERIFIED })

    expect(mockAssign).toHaveBeenCalledWith('/auth/check-inbox')
    expect(localStorage.getItem('keimelion_refresh_token')).toBe('refresh')
  })

  it('lets a mutation handle the error itself when meta.skipEmailNotVerifiedRedirect is true', async () => {
    const { createQueryClient, notifyError } = await freshQueryClientModule()
    const client = createQueryClient()

    await client
      .getMutationCache()
      .build(client, {
        mutationFn: () => Promise.reject(emailNotVerifiedError()),
        meta: { silent: true, skipEmailNotVerifiedRedirect: true },
      })
      .execute(undefined)
      .catch(() => undefined)

    expect(mockAssign).not.toHaveBeenCalled()
    expect(notifyError).not.toHaveBeenCalled()
  })

  it('stays put when the user is already on an email verification screen', async () => {
    const { createQueryClient } = await freshQueryClientModule()
    const client = createQueryClient()
    window.location.pathname = '/auth/check-inbox'

    await client
      .getMutationCache()
      .build(client, { mutationFn: () => Promise.reject(emailNotVerifiedError()) })
      .execute(undefined)
      .catch(() => undefined)

    expect(mockAssign).not.toHaveBeenCalled()
  })
})

describe('QueryClient on 403 ACCOUNT_BANNED', () => {
  function accountBannedError(): ApiError {
    return new ApiError({
      code: ErrorCode.ACCOUNT_BANNED,
      message: 'This account has been suspended',
      status: 403,
      metadata: {},
    })
  }

  it('drops the cached data of the banned user without redirecting', async () => {
    const { createQueryClient } = await freshQueryClientModule()
    const client = createQueryClient()
    client.setQueryData(['lists', 'abc'], { title: 'Birthday' })

    await expect(
      client.query({
        queryKey: ['profile'],
        queryFn: () => Promise.reject(accountBannedError()),
      }),
    ).rejects.toMatchObject({ code: ErrorCode.ACCOUNT_BANNED })

    expect(client.getQueryData(['lists', 'abc'])).toBeUndefined()
    expect(mockAssign).not.toHaveBeenCalled()
  })

  it('drops the cached data and surfaces the error of a failed mutation', async () => {
    const { createQueryClient, notifyError } = await freshQueryClientModule()
    const client = createQueryClient()
    client.setQueryData(['lists', 'abc'], { title: 'Birthday' })

    await expect(
      client
        .getMutationCache()
        .build(client, { mutationFn: () => Promise.reject(accountBannedError()) })
        .execute(undefined),
    ).rejects.toMatchObject({ code: ErrorCode.ACCOUNT_BANNED })

    expect(client.getQueryData(['lists', 'abc'])).toBeUndefined()
    expect(notifyError).toHaveBeenCalledWith(accountBannedError())
    expect(mockAssign).not.toHaveBeenCalled()
  })

  it('drops the cached data again when another user is banned after a successful login', async () => {
    const { createQueryClient } = await freshQueryClientModule()
    const client = createQueryClient()
    const failWithBan = (): Promise<never> => Promise.reject(accountBannedError())

    await expect(
      client.query({ queryKey: ['profile', 'first'], queryFn: failWithBan }),
    ).rejects.toMatchObject({ code: ErrorCode.ACCOUNT_BANNED })
    await client
      .getMutationCache()
      .build(client, { mutationFn: () => Promise.resolve('logged in') })
      .execute(undefined)
    client.setQueryData(['lists', 'abc'], { title: 'Birthday' })

    await expect(
      client.query({ queryKey: ['profile', 'second'], queryFn: failWithBan }),
    ).rejects.toMatchObject({ code: ErrorCode.ACCOUNT_BANNED })

    expect(client.getQueryData(['lists', 'abc'])).toBeUndefined()
  })
})
