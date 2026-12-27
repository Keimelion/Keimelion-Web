export const Seasons = {
  WINTER: 'winter',
  SPRING: 'spring',
  SUMMER: 'summer',
  AUTUMN: 'autumn',
} as const

export type Season = (typeof Seasons)[keyof typeof Seasons]

const FIRST_MONTH_BY_SEASON = [
  [Seasons.AUTUMN, 8],
  [Seasons.SUMMER, 5],
  [Seasons.SPRING, 2],
] as const
const DECEMBER = 11

export function getSeason(date: Date): Season {
  const month = date.getMonth()
  if (month === DECEMBER) return Seasons.WINTER
  const started = FIRST_MONTH_BY_SEASON.find(([, firstMonth]) => month >= firstMonth)
  return started?.[0] ?? Seasons.WINTER
}
