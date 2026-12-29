'use client'

import { useSignedInUserId } from '@/features/auth/hooks/use-signed-in-user-id'
import { ExtensionPresences, useExtensionPresence } from '@/lib/extension-presence'
import { getExtensionStoreUrl } from '@/lib/extension-store'
import { useIsDesktopViewport } from '@/lib/use-is-desktop-viewport'

export function useExtensionPromotion(): string | null {
  const isDesktop = useIsDesktopViewport()
  const isSignedIn = useSignedInUserId() !== null
  const presence = useExtensionPresence()
  if (!isDesktop || presence === ExtensionPresences.INSTALLED) return null
  if (isSignedIn && presence === ExtensionPresences.UNKNOWN) return null
  return getExtensionStoreUrl()
}
