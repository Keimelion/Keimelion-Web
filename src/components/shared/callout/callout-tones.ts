export const CalloutTones = {
  INFO: 'info',
  BRAND: 'brand',
  WARNING: 'warning',
  SUMMARY: 'summary',
} as const

export type CalloutTone = (typeof CalloutTones)[keyof typeof CalloutTones]
