const EXTENSION_TIP_SEEN_KEY = 'keimelion_extension_tip_seen'
const SEEN_VALUE = 'true'

export function hasSeenExtensionTip(): boolean {
  try {
    return localStorage.getItem(EXTENSION_TIP_SEEN_KEY) === SEEN_VALUE
  } catch {
    return true
  }
}

export function rememberExtensionTipSeen(): void {
  try {
    localStorage.setItem(EXTENSION_TIP_SEEN_KEY, SEEN_VALUE)
  } catch (error) {
    if (!(error instanceof DOMException)) throw error
  }
}
