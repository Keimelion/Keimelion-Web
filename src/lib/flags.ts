export const FeatureFlags = {
  ITEM_CHANGES: 'itemChanges',
} as const

type FeatureFlag = (typeof FeatureFlags)[keyof typeof FeatureFlags]

const ENABLED_VALUE = 'true'

const FEATURE_FLAG_STATES: Readonly<Record<FeatureFlag, boolean>> = {
  [FeatureFlags.ITEM_CHANGES]: process.env.NEXT_PUBLIC_FLAG_ITEM_CHANGES === ENABLED_VALUE,
}

export function isFeatureEnabled(flag: FeatureFlag): boolean {
  return FEATURE_FLAG_STATES[flag]
}
