export const PrivacyCardLayouts = {
  PAGE: 'page',
  TILE: 'tile',
} as const

export type PrivacyCardLayout = (typeof PrivacyCardLayouts)[keyof typeof PrivacyCardLayouts]
