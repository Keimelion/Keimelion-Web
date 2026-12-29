'use client'

import { Button } from '@/components/ui/button'
import type { useCatalogItems } from '@/features/browse/hooks/use-catalog-items'
import { useTranslate } from '@/lib/i18n/use-translate'
import { useReachTrigger } from '@/lib/use-reach-trigger'
import { ProductGridSkeleton } from './product-grid-skeleton'

const NEXT_PAGE_SKELETON_COUNT = 4

interface NextPageLoaderProps {
  catalogQuery: ReturnType<typeof useCatalogItems>
}

export function NextPageLoader({ catalogQuery }: NextPageLoaderProps): React.JSX.Element {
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
