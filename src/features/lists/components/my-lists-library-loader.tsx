'use client'

import { useClearCacheOnUserSwitch } from '@/features/lists/hooks/use-clear-cache-on-user-switch'
import { useLoadMyListsLibrary } from '@/features/lists/hooks/use-my-lists-library'

export function MyListsLibraryLoader(): null {
  useClearCacheOnUserSwitch()
  useLoadMyListsLibrary()
  return null
}
