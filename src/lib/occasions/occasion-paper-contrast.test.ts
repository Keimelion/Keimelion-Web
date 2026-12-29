import { describe, expect, it } from 'vitest'
import { contrast, DAY_TOKENS, NIGHT_TOKENS } from '@/test/token-contrast'
import { OccasionPapers } from './occasion-paper'

const TEXT_CONTRAST = 4.5

describe.each([
  ['day', DAY_TOKENS],
  ['night', NIGHT_TOKENS],
] as const)('occasion papers by %s', (_theme, tokens) => {
  it.each(Object.values(OccasionPapers))('keeps the page header readable on %s', (paper) => {
    for (const text of ['--ink', '--hand-on-paper'])
      expect(contrast(tokens, text, `--paper-${paper}`)).toBeGreaterThanOrEqual(TEXT_CONTRAST)
  })
})
