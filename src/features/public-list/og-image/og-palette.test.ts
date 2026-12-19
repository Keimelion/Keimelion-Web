import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { OccasionPapers } from '@/lib/occasions/occasion-paper'
import {
  OG_BRAND_COLOR,
  OG_HAND_COLOR,
  OG_INK_COLOR,
  OG_PAPER_COLORS,
  OG_RIBBON_COLOR,
} from './og-palette'

const TOKENS_PATH = resolve(process.cwd(), 'src/styles/tokens.css')
const DAY_THEME_PATTERN = /:root[^{]*\{([^}]*)\}/
const HEX_RADIX = 16

function readDayTokens(): string {
  const dayTheme = DAY_THEME_PATTERN.exec(readFileSync(TOKENS_PATH, 'utf8'))?.[1] ?? null
  if (dayTheme === null) throw new Error('The day theme block is missing from tokens.css')
  return dayTheme
}

function readTokenAsRgb(dayTokens: string, token: string): string {
  const pattern = new RegExp(`--${token}:\\s*\\u0023([0-9a-fA-F]{6})\\s*;`)
  const hex = pattern.exec(dayTokens)?.[1] ?? null
  if (hex === null) throw new Error(`--${token} is not a 6-digit colour in tokens.css`)
  const [red, green, blue] = [0, 2, 4].map((start) =>
    Number.parseInt(hex.slice(start, start + 2), HEX_RADIX),
  )
  return `rgb(${String(red)}, ${String(green)}, ${String(blue)})`
}

describe('OG palette', () => {
  const dayTokens = readDayTokens()

  it.each(Object.values(OccasionPapers))('matches the %s paper of the day theme', (paper) => {
    expect(OG_PAPER_COLORS[paper]).toBe(readTokenAsRgb(dayTokens, `paper-${paper}`))
  })

  it.each([
    ['ink', OG_INK_COLOR],
    ['brand', OG_BRAND_COLOR],
    ['hand', OG_HAND_COLOR],
    ['gift-ribbon', OG_RIBBON_COLOR],
  ])('matches the --%s token of the day theme', (token, color) => {
    expect(color).toBe(readTokenAsRgb(dayTokens, token))
  })
})
