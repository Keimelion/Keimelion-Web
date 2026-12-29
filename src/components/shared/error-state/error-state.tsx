'use client'

import { useId } from 'react'
import { EmptyState } from '@/components/shared/empty-state'
import { FeedbackLink } from '@/components/shared/feedback-link'
import { Button } from '@/components/ui/button'
import { buildBugFeedbackRequest } from '@/lib/feedback'
import { useTranslate } from '@/lib/i18n/use-translate'

interface ErrorStateProps {
  title: string
  description: string
  error: Error | null
  isRetrying: boolean
  onRetry: () => void
}

export function ErrorState({
  title,
  description,
  error,
  isRetrying,
  onRetry,
}: ErrorStateProps): React.JSX.Element {
  const t = useTranslate()
  const titleId = useId()
  return (
    <EmptyState
      titleId={titleId}
      kicker={t('common.error_state.kicker')}
      title={title}
      description={description}
      action={
        <>
          <Button size="sm" className="mt-1" isLoading={isRetrying} onClick={onRetry}>
            {t('common.error_state.try_again')}
          </Button>
          <FeedbackLink
            request={buildBugFeedbackRequest(error)}
            className="touch-target w-fit text-sm font-semibold text-brand underline underline-offset-4"
          >
            {t('common.error_state.report')}
          </FeedbackLink>
        </>
      }
    />
  )
}
