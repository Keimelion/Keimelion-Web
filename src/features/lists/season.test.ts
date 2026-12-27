import { describe, expect, it } from 'vitest'
import { contrast, DAY_TOKENS, NIGHT_TOKENS } from '@/test/token-contrast'
import { getSeason, Seasons } from './season'

const TEXT_CONTRAST = 4.5

describe('getSeason', () => {
  it.each([
    [new Date(2026, 10, 30, 23, 59), Seasons.AUTUMN],
    [new Date(2026, 11, 1), Seasons.WINTER],
    [new Date(2027, 1, 28, 23, 59), Seasons.WINTER],
    [new Date(2027, 2, 1), Seasons.SPRING],
    [new Date(2027, 4, 31, 23, 59), Seasons.SPRING],
    [new Date(2027, 5, 1), Seasons.SUMMER],
    [new Date(2027, 7, 31, 23, 59), Seasons.SUMMER],
    [new Date(2027, 8, 1), Seasons.AUTUMN],
  ])('reads %s as %s', (date, season) => {
    expect(getSeason(date)).toBe(season)
  })
})

describe.each([
  ['day', DAY_TOKENS],
  ['night', NIGHT_TOKENS],
] as const)('season skies by %s', (_theme, tokens) => {
  it.each(Object.values(Seasons))('keeps the header and top bar text readable in %s', (season) => {
    const sky = `--sky-${season}`
    expect(contrast(tokens, '--ink', sky)).toBeGreaterThanOrEqual(TEXT_CONTRAST)
    expect(contrast(tokens, '--category-accent', sky)).toBeGreaterThanOrEqual(TEXT_CONTRAST)
  })
})
