'use client'

import dynamic from 'next/dynamic'
import { useTheme } from 'next-themes'
import { Seasons } from '@/features/lists/season'
import type { Season } from '@/features/lists/season'
import { useIsHydrated } from '@/lib/use-is-hydrated'
import { OccasionSlugs } from '@/lib/occasions/occasion-paper'
import type { OccasionSlug } from '@/lib/occasions/occasion-paper'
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

type OccasionLandscapes = Readonly<Record<OccasionSlug, React.ComponentType>>

const DAY_OCCASION_LANDSCAPES: OccasionLandscapes = {
  [OccasionSlugs.WEDDING]: dynamic(
    async () => (await import('./landscapes/wedding-day')).WeddingDay,
    { ssr: false },
  ),
  [OccasionSlugs.BIRTH]: dynamic(async () => (await import('./landscapes/birth-day')).BirthDay, {
    ssr: false,
  }),
  [OccasionSlugs.FIRST_HOME]: dynamic(
    async () => (await import('./landscapes/first-home-day')).FirstHomeDay,
    { ssr: false },
  ),
  [OccasionSlugs.BIRTHDAY]: dynamic(
    async () => (await import('./landscapes/birthday-day')).BirthdayDay,
    { ssr: false },
  ),
  [OccasionSlugs.OTHER]: dynamic(async () => (await import('./landscapes/other-day')).OtherDay, {
    ssr: false,
  }),
}

const NIGHT_OCCASION_LANDSCAPES: OccasionLandscapes = {
  [OccasionSlugs.WEDDING]: dynamic(
    async () => (await import('./landscapes/wedding-night')).WeddingNight,
    { ssr: false },
  ),
  [OccasionSlugs.BIRTH]: dynamic(
    async () => (await import('./landscapes/birth-night')).BirthNight,
    { ssr: false },
  ),
  [OccasionSlugs.FIRST_HOME]: dynamic(
    async () => (await import('./landscapes/first-home-night')).FirstHomeNight,
    { ssr: false },
  ),
  [OccasionSlugs.BIRTHDAY]: dynamic(
    async () => (await import('./landscapes/birthday-night')).BirthdayNight,
    { ssr: false },
  ),
  [OccasionSlugs.OTHER]: dynamic(
    async () => (await import('./landscapes/other-night')).OtherNight,
    { ssr: false },
  ),
}

interface SeasonLandscapeProps {
  season: Season
  occasionSlug: OccasionSlug | null
  isMainGroupVisible: boolean
  className?: string | undefined
}

export function SeasonLandscape({
  season,
  occasionSlug,
  isMainGroupVisible,
  className,
}: SeasonLandscapeProps): React.JSX.Element {
  const isHydrated = useIsHydrated()
  const { resolvedTheme } = useTheme()
  const isNight = resolvedTheme === DARK_THEME
  return (
    <div
      aria-hidden="true"
      data-looping-illustration=""
      className={cn(
        'season-landscape absolute bottom-0 left-1/2 h-[456px] w-screen -translate-x-1/2 overflow-hidden',
        className,
      )}
    >
      {isHydrated ? (
        <Landscape
          season={season}
          occasionSlug={occasionSlug}
          isMainGroupVisible={isMainGroupVisible}
          isNight={isNight}
        />
      ) : null}
    </div>
  )
}

interface LandscapeDrawingProps extends LandscapeProps {
  season: Season
  occasionSlug: OccasionSlug | null
  isNight: boolean
}

function Landscape({
  season,
  occasionSlug,
  isMainGroupVisible,
  isNight,
}: LandscapeDrawingProps): React.JSX.Element {
  if (occasionSlug !== null) {
    const landscapes = isNight ? NIGHT_OCCASION_LANDSCAPES : DAY_OCCASION_LANDSCAPES
    const OccasionLandscape = landscapes[occasionSlug]
    return <OccasionLandscape />
  }
  const landscapes = isNight ? NIGHT_LANDSCAPES : DAY_LANDSCAPES
  const SeasonalLandscape = landscapes[season]
  return <SeasonalLandscape isMainGroupVisible={isMainGroupVisible} />
}
