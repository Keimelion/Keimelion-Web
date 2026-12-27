'use client'

import { EmptyState } from '@/components/shared/empty-state'
import { FeedbackLink } from '@/components/shared/feedback-link'
import { INLINE_LINK_CLASS_NAME } from '@/components/shared/inline-link-styles'
import { buildSearchFeedbackRequest } from '@/lib/feedback'
import { useTranslate } from '@/lib/i18n/use-translate'

interface NoResultsProps {
  query: string
}

export function NoResults({ query }: NoResultsProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <EmptyState
      title={t('browse.no_results.title')}
      description={t('browse.no_results.description')}
      action={
        query === '' ? null : (
          <FeedbackLink
            request={buildSearchFeedbackRequest(query)}
            className={INLINE_LINK_CLASS_NAME}
          >
            {t('browse.no_results.tell_us')}
          </FeedbackLink>
        )
      }
    />
  )
}
