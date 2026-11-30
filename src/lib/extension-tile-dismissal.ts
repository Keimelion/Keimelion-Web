import { notifyStorageSubscribers } from '@/lib/subscribe-to-storage'

const EXTENSION_TILE_DISMISSED_KEY = 'keimelion_extension_tile_dismissed'
const DISMISSED_VALUE = 'true'

export function isExtensionTileDismissed(): boolean {
  return localStorage.getItem(EXTENSION_TILE_DISMISSED_KEY) === DISMISSED_VALUE
}

export function dismissExtensionTile(): void {
  localStorage.setItem(EXTENSION_TILE_DISMISSED_KEY, DISMISSED_VALUE)
  notifyStorageSubscribers()
}
