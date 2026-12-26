export const ClampSizes = {
  TWO_LINES: 2,
  THREE_LINES: 3,
} as const

export type ClampSize = (typeof ClampSizes)[keyof typeof ClampSizes]
