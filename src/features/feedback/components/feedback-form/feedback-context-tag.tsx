'use client'

import { CheckIcon } from '@/components/icons'
import { Tag, TagTones } from '@/components/shared/tag'
import { describeErrorShortly, getDeviceTagLabel } from '@/features/feedback/feedback'
import { FEEDBACK_PAGE_LABEL_IDS } from '@/features/feedback/feedback-labels'
import { useFeedbackEnvironment } from '@/features/feedback/hooks/use-feedback-environment'
import type { FeedbackErrorReport } from '@/lib/feedback'
import { useTranslate } from '@/lib/i18n/use-translate'

interface FeedbackContextTagProps {
  error: FeedbackErrorReport | null
}

export function FeedbackContextTag({ error }: FeedbackContextTagProps): React.JSX.Element {
  const t = useTranslate()
  const environment = useFeedbackEnvironment()
  const page = t(FEEDBACK_PAGE_LABEL_IDS[environment.page])
  const device = getDeviceTagLabel(environment.device) ?? t('feedback.context.this_device')
  const errorLabel = error === null ? null : describeErrorShortly(error)
  return (
    <p className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
      <Tag tone={TagTones.NEUTRAL} className="inline-flex items-center gap-1">
        <CheckIcon className="size-3 shrink-0" />
        <span className="truncate">
          {errorLabel === null
            ? t('feedback.context.tag', { page, device, version: environment.appVersion })
            : t('feedback.context.tag_error', { error: errorLabel, page, device })}
        </span>
      </Tag>
      <span className="shrink-0">{t('feedback.context.sent_along')}</span>
    </p>
  )
}
