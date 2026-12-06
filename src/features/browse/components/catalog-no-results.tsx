'use client'

import { EmptyState } from '@/components/shared/empty-state'
import { FeedbackLink } from '@/components/shared/feedback-link'
import { INLINE_LINK_CLASS_NAME } from '@/components/shared/inline-link-styles'
import { Button } from '@/components/ui/button'
import type { BrowseFilters } from '@/features/browse/browse'
import { buildSearchFeedbackRequest } from '@/lib/feedback'
import type { MessageId } from '@/lib/i18n/messages'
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
          : t(resolveFiltersTitleId(filters))
      }
      description={t('browse.no_results.description')}
      action={
        <div className="flex flex-col items-center gap-3">
          {hasQuery ? (
            <FeedbackLink
              request={buildSearchFeedbackRequest(filters.query)}
              className={INLINE_LINK_CLASS_NAME}
            >
              {t('browse.no_results.tell_us')}
            </FeedbackLink>
          ) : null}
          <Button variant="ghost" size="sm" onClick={onClearFilters}>
            {hasQuery
              ? t('browse.no_results.clear_search')
              : t(resolveClearFiltersLabelId(filters))}
          </Button>
        </div>
      }
    />
  )
}

function resolveFiltersTitleId(filters: BrowseFilters): MessageId {
  return filters.tagSlug === null
    ? 'browse.no_results.title_category'
    : 'browse.no_results.title_filters'
}

function resolveClearFiltersLabelId(filters: BrowseFilters): MessageId {
  return filters.tagSlug === null
    ? 'browse.no_results.clear_category'
    : 'browse.no_results.clear_filters'
}
