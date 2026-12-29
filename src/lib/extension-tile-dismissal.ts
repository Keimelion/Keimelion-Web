const EXTENSION_TILE_DISMISSED_KEY = 'keimelion_extension_tile_dismissed'
const DISMISSED_VALUE = 'true'

export function isExtensionTileDismissed(): boolean {
  try {
    return localStorage.getItem(EXTENSION_TILE_DISMISSED_KEY) === DISMISSED_VALUE
  } catch {
    return true
  }
}
