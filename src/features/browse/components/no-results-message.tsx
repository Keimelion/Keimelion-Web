'use client'

import { FeedbackLink } from '@/components/shared/feedback-link'
import { INLINE_LINK_CLASS_NAME } from '@/components/shared/inline-link-styles'
import { buildSearchFeedbackRequest } from '@/lib/feedback'
import { useTranslate } from '@/lib/i18n/use-translate'

interface NoResultsMessageProps {
  query: string
}

export function NoResultsMessage({ query }: NoResultsMessageProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <div className="flex flex-col items-start gap-2 py-2 text-lg">
      <p>{t('browse.no_results.message')}</p>
      {query === '' ? null : (
        <FeedbackLink
          request={buildSearchFeedbackRequest(query)}
          className={INLINE_LINK_CLASS_NAME}
        >
          {t('browse.no_results.tell_us')}
        </FeedbackLink>
      )}
    </div>
  )
}
