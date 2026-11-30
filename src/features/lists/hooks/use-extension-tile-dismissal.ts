'use client'

import { useSyncExternalStore } from 'react'
import { dismissExtensionTile, isExtensionTileDismissed } from '@/lib/extension-tile-dismissal'
import { subscribeToStorage } from '@/lib/subscribe-to-storage'

interface ExtensionTileDismissal {
  isDismissed: boolean
  dismiss: () => void
}

export function useExtensionTileDismissal(): ExtensionTileDismissal {
  const isDismissed = useSyncExternalStore(
    subscribeToStorage,
    isExtensionTileDismissed,
    readServerDismissal,
  )
  return { isDismissed, dismiss: dismissExtensionTile }
}

function readServerDismissal(): boolean {
  return true
}
