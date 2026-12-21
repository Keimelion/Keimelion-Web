'use client'

import { useId } from 'react'
import { AppLink } from '@/components/shared/app-link'
import { ErrorState } from '@/components/shared/error-state'
import { ProductCard } from '@/features/browse/components/product-card'
import { ProductGrid } from '@/features/browse/components/product-grid'
import { ProductGridSkeleton } from '@/features/browse/components/product-grid-skeleton'
import { ProductSheet } from '@/features/browse/components/product-sheet'
import { useCatalogItems } from '@/features/browse/hooks/use-catalog-items'
import { useProductSheet } from '@/features/browse/hooks/use-product-sheet'
import type { ProductSheetState } from '@/features/browse/hooks/use-product-sheet'
import { NO_BROWSE_FILTERS } from '@/features/browse/browse'
import type { CatalogItem } from '@/features/browse/browse'
import { useMyListsLibrary } from '@/features/lists/hooks/use-my-lists-library'
import { isConnectionError } from '@/lib/api-errors'
import { AppPaths } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'
import { HomeSectionHeader } from './home-section-header'

const POPULAR_GIFT_COUNT = 4

export function PopularGifts(): React.JSX.Element | null {
  const t = useTranslate()
  const titleId = useId()
  const catalogQuery = useCatalogItems(NO_BROWSE_FILTERS)
  const sheet = useProductSheet()
  const items = catalogQuery.data?.pages[0]?.items.slice(0, POPULAR_GIFT_COUNT)
  if (items?.length === 0) return null
  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-2.5 lg:gap-3.5">
      <HomeSectionHeader
        titleId={titleId}
        title={t('home.popular.title')}
        kicker={null}
        action={
          <AppLink
            href={AppPaths.BROWSE}
            className="touch-target shrink-0 text-sm font-bold text-brand underline-offset-4 hover:underline lg:text-[15px]"
          >
            {t('home.popular.see_all')}
          </AppLink>
        }
      />
      <PopularGiftsBody
        items={items ?? null}
        error={catalogQuery.error}
        isRetrying={catalogQuery.isFetching}
        onRetry={() => void catalogQuery.refetch()}
        sheet={sheet}
      />
      <ProductSheet sheet={sheet} />
    </section>
  )
}

interface PopularGiftsBodyProps {
  items: readonly CatalogItem[] | null
  error: Error | null
  isRetrying: boolean
  onRetry: () => void
  sheet: ProductSheetState
}

function PopularGiftsBody({
  items,
  error,
  isRetrying,
  onRetry,
  sheet,
}: PopularGiftsBodyProps): React.JSX.Element {
  const t = useTranslate()
  const { listIdsByItemId } = useMyListsLibrary()
  if (items === null && error !== null) {
    return (
      <ErrorState
        title={t('browse.catalog.error_title')}
        description={
          isConnectionError(error)
            ? t('browse.catalog.error_connection')
            : t('browse.catalog.error_server')
        }
        error={error}
        isRetrying={isRetrying}
        onRetry={onRetry}
      />
    )
  }
  if (items === null) {
    return (
      <ProductGridSkeleton
        loadingLabel={t('browse.catalog.loading')}
        cardCount={POPULAR_GIFT_COUNT}
      />
    )
  }
  return (
    <ProductGrid label={t('home.popular.title')}>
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
  )
}
