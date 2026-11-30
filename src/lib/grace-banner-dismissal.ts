import { notifyStorageSubscribers } from '@/lib/subscribe-to-storage'

const GRACE_BANNER_DISMISSED_KEY = 'keimelion_grace_banner_dismissed'
const DISMISSED_VALUE = 'true'

export function isGraceBannerDismissed(): boolean {
  return sessionStorage.getItem(GRACE_BANNER_DISMISSED_KEY) === DISMISSED_VALUE
}

export function dismissGraceBanner(): void {
  sessionStorage.setItem(GRACE_BANNER_DISMISSED_KEY, DISMISSED_VALUE)
  notifyStorageSubscribers()
}

export function resetGraceBannerDismissal(): void {
  sessionStorage.removeItem(GRACE_BANNER_DISMISSED_KEY)
}
