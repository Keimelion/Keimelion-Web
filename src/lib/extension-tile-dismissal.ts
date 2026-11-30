import { notifyStorageSubscribers } from '@/lib/subscribe-to-storage'

const EXTENSION_TILE_DISMISSED_KEY = 'keimelion_extension_tile_dismissed'
const DISMISSED_VALUE = 'true'

let isDismissedInMemory = false

export function isExtensionTileDismissed(): boolean {
  if (isDismissedInMemory) return true
  try {
    return localStorage.getItem(EXTENSION_TILE_DISMISSED_KEY) === DISMISSED_VALUE
  } catch {
    return true
  }
}

export function dismissExtensionTile(): void {
  try {
    localStorage.setItem(EXTENSION_TILE_DISMISSED_KEY, DISMISSED_VALUE)
  } catch (error) {
    if (!(error instanceof DOMException)) throw error
    isDismissedInMemory = true
  }
  notifyStorageSubscribers()
}
