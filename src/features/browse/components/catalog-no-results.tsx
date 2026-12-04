'use client'

import Link from 'next/link'
import { EmptyState } from '@/components/shared/empty-state'
import { INLINE_LINK_CLASS_NAME } from '@/components/shared/inline-link-styles'
import { Button } from '@/components/ui/button'
import type { BrowseFilters } from '@/features/browse/browse'
import { buildFeedbackIdeaPath } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'
import { OccasionPapers } from '@/lib/occasions/occasion-paper'

interface CatalogNoResultsProps {
  filters: BrowseFilters
  onClearFilters: () => void
}

export function CatalogNoResults({
  filters,
  onClearFilters,
}: CatalogNoResultsProps): React.JSX.Element {
  const t = useTranslate()
  const hasQuery = filters.query !== ''
  return (
    <EmptyState
      paper={OccasionPapers.LILAC}
      title={
        hasQuery
          ? t('browse.no_results.title_query', { query: filters.query })
          : t('browse.no_results.title_category')
      }
      description={t('browse.no_results.description')}
      action={
        <div className="flex flex-col items-center gap-3">
          {hasQuery ? (
            <Link href={buildFeedbackIdeaPath(filters.query)} className={INLINE_LINK_CLASS_NAME}>
              {t('browse.no_results.tell_us')}
            </Link>
          ) : null}
          <Button variant="ghost" size="sm" onClick={onClearFilters}>
            {hasQuery ? t('browse.no_results.clear_search') : t('browse.no_results.clear_category')}
          </Button>
        </div>
      }
    />
  )
}
