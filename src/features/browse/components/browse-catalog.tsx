'use client'

import { EmptyState } from '@/components/shared/empty-state'
import { ErrorState } from '@/components/shared/error-state'
import { Button } from '@/components/ui/button'
import { hasActiveFilters } from '@/features/browse/browse'
import type { BrowseFilters } from '@/features/browse/browse'
import { useBrowseFilters } from '@/features/browse/hooks/use-browse-filters'
import { useCatalogItems } from '@/features/browse/hooks/use-catalog-items'
import { useProductSheet } from '@/features/browse/hooks/use-product-sheet'
import type { ProductSheetState } from '@/features/browse/hooks/use-product-sheet'
import { useResumeAdd } from '@/features/browse/hooks/use-resume-add'
import { isConnectionError } from '@/lib/api-errors'
import { useReachTrigger } from '@/lib/use-reach-trigger'
import { useTranslate } from '@/lib/i18n/use-translate'
import { OccasionPapers } from '@/lib/occasions/occasion-paper'
import { BrowseFiltersPanel } from './browse-filters-panel'
import { CatalogNoResults } from './catalog-no-results'
import { CategoryFilter } from './category-filter'
import { ProductCard } from './product-card'
import { ProductGrid } from './product-grid'
import { ProductGridSkeleton } from './product-grid-skeleton'
import { ProductSheet } from './product-sheet'
import { TagFilter } from './tag-filter'

const SKELETON_CARD_COUNT = 6
const NEXT_PAGE_SKELETON_COUNT = 3

type CatalogQuery = ReturnType<typeof useCatalogItems>

interface BrowseCatalogProps {
  heading: React.ReactNode
}

export function BrowseCatalog({ heading }: BrowseCatalogProps): React.JSX.Element {
  const sheet = useProductSheet()
  const { filters, setCategorySlug, setTagSlug, clearQuery, clearFilters } = useBrowseFilters()
  useResumeAdd(sheet)
  return (
    <div className="grid gap-4 lg:grid-cols-[240px_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-9 lg:gap-y-5">
      <div className="lg:col-start-2 lg:row-start-1">{heading}</div>
      <BrowseFiltersPanel>
        <CategoryFilter
          categorySlug={filters.categorySlug}
          onCategorySlugChange={setCategorySlug}
        />
        <TagFilter tagSlug={filters.tagSlug} onTagSlugChange={setTagSlug} />
      </BrowseFiltersPanel>
      <div className="min-w-0 lg:col-start-2">
        <CatalogResults
          sheet={sheet}
          filters={filters}
          onClearFilters={filters.query === '' ? clearFilters : clearQuery}
        />
      </div>
      <ProductSheet sheet={sheet} />
    </div>
  )
}

interface CatalogResultsProps {
  sheet: ProductSheetState
  filters: BrowseFilters
  onClearFilters: () => void
}

function CatalogResults({
  sheet,
  filters,
  onClearFilters,
}: CatalogResultsProps): React.JSX.Element {
  const t = useTranslate()
  const catalogQuery = useCatalogItems(filters)
  const pages = catalogQuery.data?.pages
  if (pages === undefined) {
    if (!catalogQuery.isError) {
      return (
        <ProductGridSkeleton
          loadingLabel={t('browse.catalog.loading')}
          cardCount={SKELETON_CARD_COUNT}
        />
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
  if (items.length === 0 && hasActiveFilters(filters)) {
    return <CatalogNoResults filters={filters} onClearFilters={onClearFilters} />
  }
  if (items.length === 0) {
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
    <div className="flex flex-col gap-6">
      <ProductGrid label={t('browse.catalog.grid_label')}>
        {items.map((item) => (
          <ProductCard
            key={item.id}
            item={item}
            onOpen={() => {
              sheet.openDetails(item)
            }}
            onAdd={() => {
              sheet.openAdd(item)
            }}
          />
        ))}
      </ProductGrid>
      {catalogQuery.hasNextPage ? <NextPageLoader catalogQuery={catalogQuery} /> : null}
    </div>
  )
}

interface NextPageLoaderProps {
  catalogQuery: CatalogQuery
}

function NextPageLoader({ catalogQuery }: NextPageLoaderProps): React.JSX.Element {
  const t = useTranslate()
  const hasFailed = catalogQuery.isFetchNextPageError && !catalogQuery.isFetchingNextPage
  const triggerRef = useReachTrigger<HTMLDivElement>(
    !catalogQuery.isFetchingNextPage && !hasFailed,
    () => void catalogQuery.fetchNextPage(),
  )
  return (
    <div ref={triggerRef} className="flex min-h-px flex-col gap-2">
      {catalogQuery.isFetchingNextPage ? (
        <ProductGridSkeleton
          loadingLabel={t('browse.catalog.loading_more')}
          cardCount={NEXT_PAGE_SKELETON_COUNT}
        />
      ) : null}
      {hasFailed ? (
        <div className="flex flex-col items-center gap-2">
          <p role="alert" className="text-small text-danger">
            {t('browse.catalog.show_more_error')}
          </p>
          <Button variant="ghost" size="sm" onClick={() => void catalogQuery.fetchNextPage()}>
            {t('browse.catalog.retry_more')}
          </Button>
        </div>
      ) : null}
    </div>
  )
}
