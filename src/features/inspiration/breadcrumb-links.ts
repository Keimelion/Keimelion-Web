import type { BreadcrumbLink } from '@/components/shared/breadcrumb'
import { toOccasionCopyValues } from '@/features/inspiration/inspiration'
import type { InspirationOccasion } from '@/features/inspiration/inspiration'
import { AppPaths, buildInspirationOccasionPath } from '@/lib/app-paths'
import type { TranslateFn } from '@/lib/i18n/use-translate'

interface BreadcrumbLinksInput {
  occasion: InspirationOccasion | null
  t: TranslateFn
}

export function buildBreadcrumbLinks({ occasion, t }: BreadcrumbLinksInput): BreadcrumbLink[] {
  return [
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
