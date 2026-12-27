import type { OccasionTypesListResponseParsed } from '@keimelion/sdk/schemas'
import { FilterBar, FilterPillLink, FilterPillRow } from '@/components/shared/filter-bar'
import { OccasionIcon } from '@/components/shared/occasion-icon'
import { toOccasionCopyValues } from '@/features/inspiration/inspiration'
import { AppPaths, buildInspirationOccasionPath } from '@/lib/app-paths'
import { getServerTranslate } from '@/lib/i18n/server-translate'
import { getOccasionPaper, OCCASION_PAPER_CLASS_NAMES } from '@/lib/occasions/occasion-paper'
import { OCCASION_SHAPE_BY_PAPER } from '@/lib/occasions/occasion-shape'

const ALL_OCCASIONS_KEY = 'all'

interface OccasionFilterProps {
  occasionTypes: OccasionTypesListResponseParsed
  currentSlug: string | null
}

export async function OccasionFilter({
  occasionTypes,
  currentSlug,
}: OccasionFilterProps): Promise<React.JSX.Element> {
  const t = await getServerTranslate()
  return (
    <FilterBar className="sticky top-2 z-30 lg:top-3">
      <FilterPillRow
        isNavigation
        label={t('inspiration.pills.label')}
        selectionKey={currentSlug ?? ALL_OCCASIONS_KEY}
      >
        <FilterPillLink
          href={AppPaths.INSPIRATION}
          isCurrent={currentSlug === null}
          colorClassName="bg-surface dark:bg-sunken"
        >
          {t('inspiration.pills.all')}
        </FilterPillLink>
        {occasionTypes.map((occasion) => {
          const paper = getOccasionPaper(occasion.slug)
          return (
            <FilterPillLink
              key={occasion.id}
              href={buildInspirationOccasionPath(occasion.slug)}
              isCurrent={occasion.slug === currentSlug}
              colorClassName={OCCASION_PAPER_CLASS_NAMES[paper].paper}
            >
              <OccasionIcon shape={OCCASION_SHAPE_BY_PAPER[paper]} />
              {t('inspiration.occasion.name', toOccasionCopyValues(occasion))}
            </FilterPillLink>
          )
        })}
      </FilterPillRow>
    </FilterBar>
  )
}
