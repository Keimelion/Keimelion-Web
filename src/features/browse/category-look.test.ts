import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { getCategoryLook, getStageLook, NEUTRAL_LOOK } from './category-look'

const TOKENS = readFileSync('src/styles/tokens.css', 'utf8')
const NIGHT_START = TOKENS.indexOf('\n.dark')
const DAY_TOKENS = readTokens(TOKENS.slice(0, NIGHT_START))
const NIGHT_TOKENS = new Map([...DAY_TOKENS, ...readTokens(TOKENS.slice(NIGHT_START))])

const TEXT_CONTRAST = 4.5
const STAGE_SUFFIX = '-stage'
const CATEGORY_TOKENS = [...DAY_TOKENS.keys()].filter(
  (name) => name.startsWith('--category-') && name.endsWith(STAGE_SUFFIX),
)

function readTokens(css: string): Map<string, string> {
  return new Map(
    [...css.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(([, name = '', value = '']) => [name, value]),
  )
}

function resolveColor(tokens: ReadonlyMap<string, string>, name: string): string {
  const value = tokens.get(name) ?? ''
  const reference = /^var\((--[\w-]+)\)$/.exec(value)?.[1]
  return reference === undefined ? value : resolveColor(tokens, reference)
}

function luminance(hexColor: string): number {
  const [red = 0, green = 0, blue = 0] = [1, 3, 5].map((start) => {
    const channel = parseInt(hexColor.slice(start, start + 2), 16) / 255
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

function contrast(tokens: ReadonlyMap<string, string>, first: string, second: string): number {
  const [darker = 0, lighter = 0] = [first, second]
    .map((name) => luminance(resolveColor(tokens, name)))
    .sort((left, right) => left - right)
  return (lighter + 0.05) / (darker + 0.05)
}

describe('category colours', () => {
  it('covers the arrival, nine drawn categories and the neutral one', () => {
    expect(CATEGORY_TOKENS).toHaveLength(11)
  })

  describe.each([
    ['day', DAY_TOKENS],
    ['night', NIGHT_TOKENS],
  ] as const)('by %s', (_theme, tokens) => {
    it.each(CATEGORY_TOKENS)('keeps the header text readable on %s', (stage) => {
      expect(contrast(tokens, '--ink', stage)).toBeGreaterThanOrEqual(TEXT_CONTRAST)
      expect(contrast(tokens, '--category-accent', stage)).toBeGreaterThanOrEqual(TEXT_CONTRAST)
    })

    it.each(CATEGORY_TOKENS)('keeps the selected label readable on %s', (stage) => {
      const label = stage.slice(0, -STAGE_SUFFIX.length)
      expect(contrast(tokens, '--object-ink', label)).toBeGreaterThanOrEqual(TEXT_CONTRAST)
    })
  })
})

describe('getCategoryLook', () => {
  it('uses the first category that has an object', () => {
    expect(getCategoryLook(['gadgets', 'travel'])).toBe(getCategoryLook(['travel']))
  })

  it('falls back to a neutral object, never the gift box of the whole catalog', () => {
    expect(getCategoryLook(['gadgets'])).toBe(NEUTRAL_LOOK)
    expect(getCategoryLook([])).toBe(NEUTRAL_LOOK)
    expect(getStageLook(null)).not.toBe(NEUTRAL_LOOK)
  })
})
