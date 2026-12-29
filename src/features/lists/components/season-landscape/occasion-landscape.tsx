'use client'

import { OccasionSlugs } from '@/lib/occasions/occasion-paper'
import type { OccasionSlug } from '@/lib/occasions/occasion-paper'
import { LandscapeFrame } from './landscape-frame'
import type { LandscapeLoader } from './use-loaded-landscape'

type OccasionLandscapes = Readonly<Record<OccasionSlug, LandscapeLoader<object>>>

const NO_PROPS = {}

const DAY_LANDSCAPES: OccasionLandscapes = {
  [OccasionSlugs.WEDDING]: async () => (await import('./landscapes/wedding-day')).WeddingDay,
  [OccasionSlugs.BIRTH]: async () => (await import('./landscapes/birth-day')).BirthDay,
  [OccasionSlugs.FIRST_HOME]: async () =>
    (await import('./landscapes/first-home-day')).FirstHomeDay,
  [OccasionSlugs.BIRTHDAY]: async () => (await import('./landscapes/birthday-day')).BirthdayDay,
  [OccasionSlugs.OTHER]: async () => (await import('./landscapes/other-day')).OtherDay,
}

const NIGHT_LANDSCAPES: OccasionLandscapes = {
  [OccasionSlugs.WEDDING]: async () => (await import('./landscapes/wedding-night')).WeddingNight,
  [OccasionSlugs.BIRTH]: async () => (await import('./landscapes/birth-night')).BirthNight,
  [OccasionSlugs.FIRST_HOME]: async () =>
    (await import('./landscapes/first-home-night')).FirstHomeNight,
  [OccasionSlugs.BIRTHDAY]: async () => (await import('./landscapes/birthday-night')).BirthdayNight,
  [OccasionSlugs.OTHER]: async () => (await import('./landscapes/other-night')).OtherNight,
}

interface OccasionLandscapeProps {
  occasionSlug: OccasionSlug
  className?: string | undefined
}

export function OccasionLandscape({
  occasionSlug,
  className,
}: OccasionLandscapeProps): React.JSX.Element {
  return (
    <LandscapeFrame
      day={DAY_LANDSCAPES[occasionSlug]}
      night={NIGHT_LANDSCAPES[occasionSlug]}
      drawingProps={NO_PROPS}
      className={className}
    />
  )
}
