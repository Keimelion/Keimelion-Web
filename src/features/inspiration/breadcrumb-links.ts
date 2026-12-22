import type { BreadcrumbLink } from '@/features/inspiration/components/breadcrumb'
import { toOccasionCopyValues } from '@/features/inspiration/inspiration'
import type { InspirationOccasion } from '@/features/inspiration/inspiration'
import { AppPaths, buildInspirationOccasionPath } from '@/lib/app-paths'
import type { TranslateFn } from '@/lib/i18n/use-translate'

interface BreadcrumbLinksInput {
  occasion: InspirationOccasion | null
  isSignedIn: boolean
  t: TranslateFn
}

export function buildBreadcrumbLinks({
  occasion,
  isSignedIn,
  t,
}: BreadcrumbLinksInput): BreadcrumbLink[] {
  return [
    ...(isSignedIn ? [{ href: AppPaths.BROWSE, label: t('common.nav.browse') }] : []),
    { href: AppPaths.INSPIRATION, label: t('common.nav.inspiration') },
    ...(occasion === null
      ? []
      : [
          {
            href: buildInspirationOccasionPath(occasion.slug),
            label: t('inspiration.occasion.name', toOccasionCopyValues(occasion)),
          },
        ]),
  ]
}
