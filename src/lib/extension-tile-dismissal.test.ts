import { afterEach, describe, expect, it, vi } from 'vitest'
import { isExtensionTileDismissed } from './extension-tile-dismissal'

const EXTENSION_TILE_DISMISSED_KEY = 'keimelion_extension_tile_dismissed'

describe('isExtensionTileDismissed', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    localStorage.clear()
  })

  it('remembers visitors who closed the former extension tile', () => {
    expect(isExtensionTileDismissed()).toBe(false)

    localStorage.setItem(EXTENSION_TILE_DISMISSED_KEY, 'true')

    expect(isExtensionTileDismissed()).toBe(true)
  })

  it('counts as dismissed when the browser blocks storage', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError')
    })

    expect(isExtensionTileDismissed()).toBe(true)
  })
})
