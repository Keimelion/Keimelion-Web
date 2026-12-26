import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '@keimelion/sdk/client'
import { createQueryClient } from './query-client'
import { isLeavingPage, replaceWithFullReload } from './full-page-navigation'

const HTTP_UNAUTHORIZED = 401
const assign = vi.fn()
const replace = vi.fn()

beforeEach(() => {
  vi.stubGlobal('location', { assign, replace, pathname: '/profile', search: '', hash: '' })
})

afterEach(() => {
  window.dispatchEvent(new Event('pageshow'))
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

describe('replaceWithFullReload', () => {
  it('is not overridden by the login redirect of a late 401', async () => {
    replaceWithFullReload('/')

    await createQueryClient()
      .query({
        queryKey: ['users', 'me'],
        queryFn: () =>
          Promise.reject(
            new ApiError({
              status: HTTP_UNAUTHORIZED,
              code: 'UNAUTHORIZED',
              message: 'signed out',
              metadata: {},
            }),
          ),
      })
      .catch(() => undefined)

    expect(replace).toHaveBeenCalledWith('/')
    expect(assign).not.toHaveBeenCalled()
  })

  it('stops holding back redirects when the page is shown again', () => {
    replaceWithFullReload('/')
    expect(isLeavingPage()).toBe(true)

    window.dispatchEvent(new Event('pageshow'))

    expect(isLeavingPage()).toBe(false)
  })
})
