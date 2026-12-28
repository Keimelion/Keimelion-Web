'use client'

import dynamic from 'next/dynamic'
import { OccasionSlugs } from '@/lib/occasions/occasion-paper'
import type { OccasionSlug } from '@/lib/occasions/occasion-paper'
import { LandscapeFrame } from './landscape-frame'

type OccasionLandscapes = Readonly<Record<OccasionSlug, React.ComponentType>>

const DAY_LANDSCAPES: OccasionLandscapes = {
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

const NIGHT_LANDSCAPES: OccasionLandscapes = {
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

interface OccasionLandscapeProps {
  occasionSlug: OccasionSlug
  className?: string | undefined
}

export function OccasionLandscape({
  occasionSlug,
  className,
}: OccasionLandscapeProps): React.JSX.Element {
  const DayLandscape = DAY_LANDSCAPES[occasionSlug]
  const NightLandscape = NIGHT_LANDSCAPES[occasionSlug]
  return <LandscapeFrame day={<DayLandscape />} night={<NightLandscape />} className={className} />
}
