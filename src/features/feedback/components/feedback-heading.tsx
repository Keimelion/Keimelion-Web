'use client'

import { FeedbackIcon } from '@/components/icons'
import type { FeedbackRequest } from '@/lib/feedback'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'

interface FeedbackHeadingProps {
  request: FeedbackRequest
  hasIcon: boolean
}

export function FeedbackHeading({ request, hasIcon }: FeedbackHeadingProps): React.JSX.Element {
  const t = useTranslate()
  const isErrorReport = request.error !== null
  return (
    <span className="flex items-center gap-2.5">
      {hasIcon ? (
        <span
          aria-hidden="true"
          className={cn(
            'inline-flex size-10 shrink-0 items-center justify-center rounded-xl text-ink',
            isErrorReport ? 'bg-paper-rose' : 'bg-paper-lilac',
          )}
        >
          <FeedbackIcon className="size-[22px]" />
        </span>
      ) : null}
      <span className="flex flex-col">
        <span className="font-hand text-[20px] leading-5 font-semibold tracking-normal text-hand">
          {t(isErrorReport ? 'feedback.heading.kicker_error' : 'feedback.heading.kicker')}
        </span>
        <span className="font-display text-[24px] leading-7">
          {t(isErrorReport ? 'feedback.heading.title_error' : 'feedback.heading.title')}
        </span>
      </span>
    </span>
  )
}
