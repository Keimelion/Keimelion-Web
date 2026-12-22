'use client'

import { useState } from 'react'
import { EmptyState } from '@/components/shared/empty-state'
import { ErrorState } from '@/components/shared/error-state'
import { Button } from '@/components/ui/button'
import { BrowseSorts, countActiveFilters, hasActiveFilters } from '@/features/browse/browse'
import type { BrowseFilters } from '@/features/browse/browse'
import { useBrowseFilters } from '@/features/browse/hooks/use-browse-filters'
import { useCatalogItems } from '@/features/browse/hooks/use-catalog-items'
import { useProductSheet } from '@/features/browse/hooks/use-product-sheet'
import type { ProductSheetState } from '@/features/browse/hooks/use-product-sheet'
import { useResumeAdd } from '@/features/browse/hooks/use-resume-add'
import { useMyListsLibrary } from '@/features/lists/hooks/use-my-lists-library'
import { isConnectionError } from '@/lib/api-errors'
import { useIsScrolledPast } from '@/lib/use-is-scrolled-past'
import { useReachTrigger } from '@/lib/use-reach-trigger'
import type { MessageId } from '@/lib/i18n/messages'
import { useTranslate } from '@/lib/i18n/use-translate'
import { OccasionPapers } from '@/lib/occasions/occasion-paper'
import { AppliedFilters } from './applied-filters'
import { CatalogNoResults } from './catalog-no-results'
import { CategoryFilter } from './category-filter'
import { CompactBrowseBar } from './compact-browse-bar'
import { FiltersButton } from './filters-button'
import { FiltersDialog } from './filters-dialog'
import { ProductCard } from './product-card'
import { ProductGrid } from './product-grid'
import { ProductGridSkeleton } from './product-grid-skeleton'
import { ProductSheet } from './product-sheet'
import { SearchBar } from './search-bar'
import { SortControl } from './sort-control'
import { SortSheet } from './sort-sheet'

const SKELETON_CARD_COUNT = 6
const NEXT_PAGE_SKELETON_COUNT = 3

const BrowseDialogs = {
  FILTERS: 'filters',
  SORT: 'sort',
} as const

type BrowseDialog = (typeof BrowseDialogs)[keyof typeof BrowseDialogs]

type CatalogQuery = ReturnType<typeof useCatalogItems>

interface BrowseCatalogProps {
  heading: React.ReactNode
  inspirations: React.ReactNode
}

export function BrowseCatalog({ heading, inspirations }: BrowseCatalogProps): React.JSX.Element {
  const t = useTranslate()
  const sheet = useProductSheet()
  const [openDialog, setOpenDialog] = useState<BrowseDialog | null>(null)
  const toolbar = useIsScrolledPast<HTMLDivElement>()
  const {
    filters,
    setQuery,
    setCategorySlug,
    setTagSlug,
    setSort,
    setFilters,
    clearQuery,
    clearFilters,
  } = useBrowseFilters()
  useResumeAdd(sheet)
  const isFiltering = hasActiveFilters(filters)
  const activeCount = countActiveFilters(filters)
  const closeDialog = (): void => {
    setOpenDialog(null)
  }
  const renderControls = (isCompact: boolean): React.JSX.Element => (
    <>
      <FiltersButton
        activeCount={activeCount}
        isCompact={isCompact}
        onOpen={() => {
          setOpenDialog(BrowseDialogs.FILTERS)
        }}
      />
      <SortControl
        sort={filters.sort}
        onSortChange={setSort}
        onOpenSheet={() => {
          setOpenDialog(BrowseDialogs.SORT)
        }}
      />
    </>
  )
  return (
    <div className="flex min-w-0 flex-col gap-3 lg:gap-7">
      {heading}
      <div
        ref={toolbar.ref}
        className="flex min-w-0 flex-col gap-3 lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-y-7"
      >
        <SearchBar query={filters.query} onQueryChange={setQuery} />
        <div className="min-w-0 lg:col-span-2">
          <CategoryFilter
            categorySlug={filters.categorySlug}
            onCategorySlugChange={setCategorySlug}
          />
        </div>
        {activeCount === 0 ? null : (
          <div className="min-w-0 lg:col-span-2 lg:-mt-3">
            <AppliedFilters
              filters={filters}
              onRemoveCategory={() => {
                setCategorySlug(null)
              }}
              onRemoveTag={() => {
                setTagSlug(null)
              }}
              onClearAll={clearFilters}
            />
          </div>
        )}
        <div className="flex min-w-0 items-center gap-2 lg:col-start-2 lg:row-start-1 lg:gap-3">
          <ResultCount filters={filters} />
          {renderControls(false)}
        </div>
      </div>
      {isFiltering ? null : <div className="hidden lg:block">{inspirations}</div>}
      <section aria-labelledby="browse-popular" className="flex min-w-0 flex-col gap-3.5">
        <h2
          id="browse-popular"
          className="flex flex-wrap items-baseline gap-x-2.5 max-lg:sr-only lg:text-[26px] lg:leading-8"
        >
          {t(resolveResultsTitleId(filters))}
          {isFiltering || filters.sort !== BrowseSorts.POPULAR ? null : (
            <span className="font-hand text-2xl leading-none font-semibold text-hand">
              {t('browse.catalog.popular_kicker')}
            </span>
          )}
        </h2>
        <CatalogResults
          sheet={sheet}
          filters={filters}
          onClearFilters={filters.query === '' ? clearFilters : clearQuery}
        />
      </section>
      {toolbar.isScrolledPast ? (
        <CompactBrowseBar categorySlug={filters.categorySlug} controls={renderControls(true)} />
      ) : null}
      {openDialog === BrowseDialogs.FILTERS ? (
        <FiltersDialog filters={filters} onApply={setFilters} onClose={closeDialog} />
      ) : null}
      <SortSheet
        isOpen={openDialog === BrowseDialogs.SORT}
        sort={filters.sort}
        onSortChange={setSort}
        onClose={closeDialog}
      />
      <ProductSheet sheet={sheet} />
    </div>
  )
}

function resolveResultsTitleId(filters: BrowseFilters): MessageId {
  if (hasActiveFilters(filters)) return 'browse.catalog.results_title'
  if (filters.sort === BrowseSorts.NEWEST) return 'browse.sort.newest'
  return 'browse.catalog.popular_title'
}

interface ResultCountProps {
  filters: BrowseFilters
}

function ResultCount({ filters }: ResultCountProps): React.JSX.Element {
  const t = useTranslate()
  const total = useCatalogItems(filters).data?.pages[0]?.pagination.total
  return (
    <p role="status" className="min-w-0 flex-1 font-mono text-xs text-muted-foreground lg:sr-only">
      {total === undefined ? null : t('browse.catalog.count', { count: total })}
    </p>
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
  const { listIdsByItemId } = useMyListsLibrary()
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
            isInMyLists={listIdsByItemId.has(item.id)}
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
