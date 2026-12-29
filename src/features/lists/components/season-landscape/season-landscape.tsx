'use client'

import dynamic from 'next/dynamic'
import { Seasons } from '@/features/lists/season'
import type { Season } from '@/features/lists/season'
import { LandscapeFrame } from './landscape-frame'
import type { LandscapeProps } from './landscapes/landscape-props'

type LandscapesBySeason = Readonly<Record<Season, React.ComponentType<LandscapeProps>>>

const DAY_LANDSCAPES: LandscapesBySeason = {
  [Seasons.WINTER]: dynamic(async () => (await import('./landscapes/winter-day')).WinterDay, {
    ssr: false,
  }),
  [Seasons.SPRING]: dynamic(async () => (await import('./landscapes/spring-day')).SpringDay, {
    ssr: false,
  }),
  [Seasons.SUMMER]: dynamic(async () => (await import('./landscapes/summer-day')).SummerDay, {
    ssr: false,
  }),
  [Seasons.AUTUMN]: dynamic(async () => (await import('./landscapes/autumn-day')).AutumnDay, {
    ssr: false,
  }),
}

const NIGHT_LANDSCAPES: LandscapesBySeason = {
  [Seasons.WINTER]: dynamic(async () => (await import('./landscapes/winter-night')).WinterNight, {
    ssr: false,
  }),
  [Seasons.SPRING]: dynamic(async () => (await import('./landscapes/spring-night')).SpringNight, {
    ssr: false,
  }),
  [Seasons.SUMMER]: dynamic(async () => (await import('./landscapes/summer-night')).SummerNight, {
    ssr: false,
  }),
  [Seasons.AUTUMN]: dynamic(async () => (await import('./landscapes/autumn-night')).AutumnNight, {
    ssr: false,
  }),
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
  const DayLandscape = DAY_LANDSCAPES[season]
  const NightLandscape = NIGHT_LANDSCAPES[season]
  return (
    <LandscapeFrame
      day={<DayLandscape isMainGroupVisible={isMainGroupVisible} />}
      night={<NightLandscape isMainGroupVisible={isMainGroupVisible} />}
      className={className}
    />
  )
}
