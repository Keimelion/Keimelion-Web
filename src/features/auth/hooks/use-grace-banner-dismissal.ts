'use client'

import { useCallback, useSyncExternalStore } from 'react'
import { notifyStorageSubscribers, subscribeToStorage } from '@/lib/subscribe-to-storage'

const GRACE_BANNER_DISMISSED_KEY = 'keimelion_grace_banner_dismissed'
const DISMISSED_VALUE = 'true'

interface GraceBannerDismissal {
  isDismissed: boolean
  dismiss: () => void
}

export function useGraceBannerDismissal(): GraceBannerDismissal {
  const isDismissed = useSyncExternalStore(subscribeToStorage, readDismissal, readServerDismissal)
  const dismiss = useCallback(() => {
    sessionStorage.setItem(GRACE_BANNER_DISMISSED_KEY, DISMISSED_VALUE)
    notifyStorageSubscribers()
  }, [])
  return { isDismissed, dismiss }
}

function readDismissal(): boolean {
  return sessionStorage.getItem(GRACE_BANNER_DISMISSED_KEY) === DISMISSED_VALUE
}

function readServerDismissal(): boolean {
  return true
}
