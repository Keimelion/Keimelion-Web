import type { ViewportSize } from '@playwright/test'

export const MOBILE_VIEWPORT: ViewportSize = { width: 390, height: 844 }
export const DESKTOP_VIEWPORT: ViewportSize = { width: 1440, height: 900 }

export const COLOR_SCHEMES = ['light', 'dark'] as const

export const VIEWPORT_BY_THEME: Readonly<Record<(typeof COLOR_SCHEMES)[number], ViewportSize>> = {
  light: MOBILE_VIEWPORT,
  dark: DESKTOP_VIEWPORT,
}
