import { describe, expect, it } from 'vitest'
import { contrast, DAY_TOKENS, NIGHT_TOKENS } from '@/test/token-contrast'
import { getCategoryLook, getStageLook, NEUTRAL_LOOK } from './category-look'

const TEXT_CONTRAST = 4.5
const STAGE_SUFFIX = '-stage'
const CATEGORY_TOKENS = [...DAY_TOKENS.keys()].filter(
  (name) => name.startsWith('--category-') && name.endsWith(STAGE_SUFFIX),
)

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
