import { afterEach, describe, expect, it, vi } from 'vitest'
import { dismissExtensionTile, isExtensionTileDismissed } from './extension-tile-dismissal'

describe('dismissExtensionTile', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    localStorage.clear()
  })

  it('keeps the tile dismissed for the session when the browser refuses to store it', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError')
    })

    expect(isExtensionTileDismissed()).toBe(false)
    dismissExtensionTile()

    expect(isExtensionTileDismissed()).toBe(true)
  })
})
