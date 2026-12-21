import { afterEach, describe, expect, it, vi } from 'vitest'
import { getExtensionStoreUrl } from './extension-store'

const EXTENSION_ID = 'abcdefghijklmnopabcdefghijklmnop'

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('getExtensionStoreUrl', () => {
  it('is the store listing of the configured extension', () => {
    vi.stubEnv('NEXT_PUBLIC_EXTENSION_ID', EXTENSION_ID)

    expect(getExtensionStoreUrl()).toBe(`https://chromewebstore.google.com/detail/${EXTENSION_ID}`)
  })

  it('is null when no extension is configured', () => {
    vi.stubEnv('NEXT_PUBLIC_EXTENSION_ID', '')

    expect(getExtensionStoreUrl()).toBeNull()
  })
})
