import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createExpiringCache } from './expiring-cache'

const TTL_MS = 1000

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('createExpiringCache', () => {
  it('loads once per key, even for simultaneous readers, until the entry expires', async () => {
    const cache = createExpiringCache<string>(TTL_MS)
    const load = vi.fn(() => Promise.resolve('lists'))

    await Promise.all([cache.resolve('fr', load), cache.resolve('fr', load)])
    await cache.resolve('fr', load)
    expect(load).toHaveBeenCalledTimes(1)

    vi.advanceTimersByTime(TTL_MS)
    await cache.resolve('fr', load)
    expect(load).toHaveBeenCalledTimes(2)
  })

  it('keeps the keys apart', async () => {
    const cache = createExpiringCache<string>(TTL_MS)

    await cache.resolve('fr', () => Promise.resolve('Naissance'))

    await expect(cache.resolve('en', () => Promise.resolve('Birth'))).resolves.toBe('Birth')
  })

  it('does not keep a failure', async () => {
    const cache = createExpiringCache<string>(TTL_MS)

    await expect(cache.resolve('fr', () => Promise.reject(new Error('429')))).rejects.toThrow('429')

    await expect(cache.resolve('fr', () => Promise.resolve('lists'))).resolves.toBe('lists')
  })
})
