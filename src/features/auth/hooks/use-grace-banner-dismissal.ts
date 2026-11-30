'use client'

import { useSyncExternalStore } from 'react'
import { dismissGraceBanner, isGraceBannerDismissed } from '@/data-access/_shared/auth-storage'
import { subscribeToStorage } from '@/lib/subscribe-to-storage'

interface GraceBannerDismissal {
  isDismissed: boolean
  dismiss: () => void
}

export function useGraceBannerDismissal(): GraceBannerDismissal {
  const isDismissed = useSyncExternalStore(
    subscribeToStorage,
    isGraceBannerDismissed,
    readServerDismissal,
  )
  return { isDismissed, dismiss: dismissGraceBanner }
}

function readServerDismissal(): boolean {
  return true
}
