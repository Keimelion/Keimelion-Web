import { ListVisibilities } from '@keimelion/sdk/enums'
import type { ListVisibility } from '@keimelion/sdk/enums'
import { buildPublicListPath } from '@/lib/app-paths'
import { translate } from '@/lib/i18n/translate'
import { notifyError } from '@/lib/notify'

const WEB_APP_URL = process.env.NEXT_PUBLIC_WEB_APP_URL ?? ''
const PROTOCOL_PATTERN = /^https?:\/\//

export interface ShareLink {
  url: string
  shortLabel: string
}

export function buildShareLink(slug: string): ShareLink {
  const origin = WEB_APP_URL === '' ? window.location.origin : WEB_APP_URL
  const url = new URL(buildPublicListPath(slug), origin).href
  return { url, shortLabel: url.replace(PROTOCOL_PATTERN, '') }
}

export async function copyShareLink(slug: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(buildShareLink(slug).url)
    return true
  } catch {
    return false
  }
}

export function isListPublic(visibility: ListVisibility): boolean {
  return visibility === ListVisibilities.PUBLIC
}

export function canShareNatively(): boolean {
  return typeof navigator.share === 'function'
}

const SHARE_CANCELLED_ERROR_NAME = 'AbortError'

export async function shareNatively(shareData: ShareData): Promise<boolean> {
  try {
    await navigator.share(shareData)
    return true
  } catch (error) {
    if (error instanceof DOMException && error.name === SHARE_CANCELLED_ERROR_NAME) return false
    notifyError({ title: translate('share.native.failed') })
    return false
  }
}
