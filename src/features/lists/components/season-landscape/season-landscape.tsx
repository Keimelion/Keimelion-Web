'use client'

import { Seasons } from '@/features/lists/season'
import type { Season } from '@/features/lists/season'
import { LandscapeFrame } from './landscape-frame'
import type { LandscapeLoader } from './use-loaded-landscape'
import type { LandscapeProps } from './landscapes/landscape-props'

type LandscapesBySeason = Readonly<Record<Season, LandscapeLoader<LandscapeProps>>>

const DAY_LANDSCAPES: LandscapesBySeason = {
  [Seasons.WINTER]: async () => (await import('./landscapes/winter-day')).WinterDay,
  [Seasons.SPRING]: async () => (await import('./landscapes/spring-day')).SpringDay,
  [Seasons.SUMMER]: async () => (await import('./landscapes/summer-day')).SummerDay,
  [Seasons.AUTUMN]: async () => (await import('./landscapes/autumn-day')).AutumnDay,
}

const NIGHT_LANDSCAPES: LandscapesBySeason = {
  [Seasons.WINTER]: async () => (await import('./landscapes/winter-night')).WinterNight,
  [Seasons.SPRING]: async () => (await import('./landscapes/spring-night')).SpringNight,
  [Seasons.SUMMER]: async () => (await import('./landscapes/summer-night')).SummerNight,
  [Seasons.AUTUMN]: async () => (await import('./landscapes/autumn-night')).AutumnNight,
}

interface SeasonLandscapeProps {
  season: Season
  isMainGroupVisible: boolean
  className?: string | undefined
}

export function SeasonLandscape({
  season,
  isMainGroupVisible,
  className,
}: SeasonLandscapeProps): React.JSX.Element {
  return (
    <LandscapeFrame
      day={DAY_LANDSCAPES[season]}
      night={NIGHT_LANDSCAPES[season]}
      drawingProps={{ isMainGroupVisible }}
      className={className}
    />
  )
}
