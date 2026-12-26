import type { OccasionTypesListResponseParsed } from '@keimelion/sdk/schemas'
import { ChipLink } from '@/components/shared/chip'
import { OccasionIcon } from '@/components/shared/occasion-icon'
import { toOccasionCopyValues } from '@/features/inspiration/inspiration'
import { AppPaths, buildInspirationOccasionPath } from '@/lib/app-paths'
import { getServerTranslate } from '@/lib/i18n/server-translate'
import { getOccasionPaper } from '@/lib/occasions/occasion-paper'
import { OCCASION_SHAPE_BY_PAPER } from '@/lib/occasions/occasion-shape'

interface OccasionPillsProps {
  occasionTypes: OccasionTypesListResponseParsed
  currentSlug: string | null
}

export async function OccasionPills({
  occasionTypes,
  currentSlug,
}: OccasionPillsProps): Promise<React.JSX.Element> {
  const t = await getServerTranslate()
  return (
    <nav
      aria-label={t('inspiration.pills.label')}
      className="sticky top-0 z-20 bg-surface shadow-[0_0_0_100vmax_var(--surface)] [clip-path:inset(0_-100vmax)]"
    >
      <ul className="-mx-4 flex gap-2.5 overflow-x-auto px-4 py-3 lg:mx-0 lg:flex-wrap lg:px-0">
        <li className="shrink-0">
          <ChipLink href={AppPaths.INSPIRATION} isCurrent={currentSlug === null}>
            {t('inspiration.pills.all')}
          </ChipLink>
        </li>
        {occasionTypes.map((occasion) => (
          <li key={occasion.id} className="shrink-0">
            <ChipLink
              href={buildInspirationOccasionPath(occasion.slug)}
              isCurrent={occasion.slug === currentSlug}
            >
              <OccasionIcon shape={OCCASION_SHAPE_BY_PAPER[getOccasionPaper(occasion.slug)]} />
              {t('inspiration.occasion.name', toOccasionCopyValues(occasion))}
            </ChipLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
