'use client'

import { EmptyState } from '@/components/shared/empty-state'
import { ErrorState } from '@/components/shared/error-state'
import { Skeleton } from '@/components/ui/skeleton'
import { hasActiveFilters } from '@/features/browse/browse'
import type { BrowseFilters } from '@/features/browse/browse'
import { useCatalogItems } from '@/features/browse/hooks/use-catalog-items'
import type { ProductSheetState } from '@/features/browse/hooks/use-product-sheet'
import { isConnectionError } from '@/lib/api-errors'
import { useTranslate } from '@/lib/i18n/use-translate'
import { OccasionPapers } from '@/lib/occasions/occasion-paper'
import { CatalogGrid } from './catalog-grid'
import { NextPageLoader } from './next-page-loader'
import { NoResultsMessage } from './no-results-message'
import { ProductGridSkeleton } from './product-grid-skeleton'
import { ResultsHeading } from './results-heading'

const HEADING_ID = 'browse-results'
const SKELETON_CARD_COUNT = 8

interface CatalogResultsProps {
  sheet: ProductSheetState
  filters: BrowseFilters
  onClearTag: () => void
  onClearFilters: () => void
}

export function CatalogResults(props: CatalogResultsProps): React.JSX.Element {
  const t = useTranslate()
  const total = useCatalogItems(props.filters).data?.pages[0]?.pagination.total
  return (
    <section
      aria-labelledby={total === undefined ? undefined : HEADING_ID}
      className="flex min-w-0 flex-col gap-3 pt-5 lg:gap-[18px] lg:pt-[34px]"
    >
      <p role="status" className="sr-only">
        {total === undefined ? null : t('browse.catalog.count', { count: total })}
      </p>
      <LoadableResults {...props} />
    </section>
  )
}

function LoadableResults({
  sheet,
  filters,
  onClearTag,
  onClearFilters,
}: CatalogResultsProps): React.JSX.Element {
  const t = useTranslate()
  const catalogQuery = useCatalogItems(filters)
  const pages = catalogQuery.data?.pages
  if (pages === undefined) {
    if (!catalogQuery.isError) {
      return (
        <>
          <div className="flex h-11 items-center">
            <Skeleton className="h-[30px] w-60 rounded-pill lg:h-[38px]" />
          </div>
          <ProductGridSkeleton
            loadingLabel={t('browse.catalog.loading')}
            cardCount={SKELETON_CARD_COUNT}
          />
        </>
      )
    }
    return (
      <ErrorState
        title={t('browse.catalog.error_title')}
        description={
          isConnectionError(catalogQuery.error)
            ? t('browse.catalog.error_connection')
            : t('browse.catalog.error_server')
        }
        error={catalogQuery.error}
        isRetrying={catalogQuery.isFetching}
        onRetry={() => void catalogQuery.refetch()}
      />
    )
  }
  const items = pages.flatMap((page) => page.items)
  const isEmpty = items.length === 0
  if (isEmpty && !hasActiveFilters(filters)) {
    return (
      <EmptyState
        paper={OccasionPapers.SKY}
        title={t('browse.catalog.empty_title')}
        description={t('browse.catalog.empty_description')}
        action={null}
      />
    )
  }
  return (
    <>
      <ResultsHeading
        id={HEADING_ID}
        filters={filters}
        total={pages[0]?.pagination.total ?? items.length}
        onClearTag={onClearTag}
        onClearFilters={onClearFilters}
      />
      {isEmpty ? <NoResultsMessage query={filters.query} /> : null}
      <CatalogGrid items={items} sheet={sheet} />
      {catalogQuery.hasNextPage ? <NextPageLoader catalogQuery={catalogQuery} /> : null}
    </>
  )
}
