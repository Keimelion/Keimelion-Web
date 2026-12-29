'use client'

import { useMediaQuery } from './use-media-query'

const DESKTOP_MEDIA_QUERY = '(min-width: 64rem)'

export function useIsDesktopViewport(): boolean {
  return useMediaQuery(DESKTOP_MEDIA_QUERY)
}
