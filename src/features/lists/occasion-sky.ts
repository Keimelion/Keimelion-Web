import { OccasionSlugs } from '@/lib/occasions/occasion-paper'
import type { OccasionSlug } from '@/lib/occasions/occasion-paper'

export const OCCASION_SKY_CLASS_NAMES: Readonly<Record<OccasionSlug, string>> = {
  [OccasionSlugs.WEDDING]: 'bg-sky-wedding',
  [OccasionSlugs.BIRTH]: 'bg-sky-birth',
  [OccasionSlugs.FIRST_HOME]: 'bg-sky-first-home',
  [OccasionSlugs.BIRTHDAY]: 'bg-sky-birthday',
  [OccasionSlugs.OTHER]: 'bg-sky-other',
}

export const OCCASION_MIST_CLASS_NAMES: Readonly<Record<OccasionSlug, string>> = {
  [OccasionSlugs.WEDDING]: 'text-mist-wedding',
  [OccasionSlugs.BIRTH]: 'text-mist-birth',
  [OccasionSlugs.FIRST_HOME]: 'text-mist-first-home',
  [OccasionSlugs.BIRTHDAY]: 'text-mist-birthday',
  [OccasionSlugs.OTHER]: 'text-mist-other',
}

export const OCCASION_HALO_CLASS_NAMES: Readonly<Record<OccasionSlug, string>> = {
  [OccasionSlugs.WEDDING]: '[--text-halo:var(--mist-wedding)]',
  [OccasionSlugs.BIRTH]: '[--text-halo:var(--mist-birth)]',
  [OccasionSlugs.FIRST_HOME]: '[--text-halo:var(--mist-first-home)]',
  [OccasionSlugs.BIRTHDAY]: '[--text-halo:var(--mist-birthday)]',
  [OccasionSlugs.OTHER]: '[--text-halo:var(--mist-other)]',
}
