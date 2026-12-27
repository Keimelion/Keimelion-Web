'use client'

import dynamic from 'next/dynamic'
import { useTheme } from 'next-themes'
import { Seasons } from '@/features/lists/season'
import type { Season } from '@/features/lists/season'
import { useIsHydrated } from '@/lib/use-is-hydrated'
import { cn } from '@/lib/utils'
import type { LandscapeProps } from './landscapes/landscape-props'

const DARK_THEME = 'dark'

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
  const isHydrated = useIsHydrated()
  const { resolvedTheme } = useTheme()
  const landscapes = resolvedTheme === DARK_THEME ? NIGHT_LANDSCAPES : DAY_LANDSCAPES
  const Landscape = landscapes[season]
  return (
    <div
      aria-hidden="true"
      data-looping-illustration=""
      className={cn(
        'season-landscape absolute bottom-0 left-1/2 h-[456px] w-screen -translate-x-1/2 overflow-hidden',
        className,
      )}
    >
      {isHydrated ? <Landscape isMainGroupVisible={isMainGroupVisible} /> : null}
    </div>
  )
}
