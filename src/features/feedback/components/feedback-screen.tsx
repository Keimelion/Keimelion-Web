'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { FeedbackForm, FeedbackSubmitLayouts } from '@/features/feedback/components/feedback-form'
import { FeedbackHeading } from '@/features/feedback/components/feedback-heading'
import { FeedbackSent } from '@/features/feedback/components/feedback-sent'
import type { FeedbackReceipt } from '@/features/feedback/hooks/use-feedback-form'
import { AppPaths } from '@/lib/app-paths'
import { getActiveLocale } from '@/lib/i18n/active-locale'
import { localizePath } from '@/lib/i18n/localized-path'
import type { FeedbackRequest } from '@/lib/feedback'
import { useTranslate } from '@/lib/i18n/use-translate'

interface FeedbackScreenProps {
  request: FeedbackRequest
}

export function FeedbackScreen({ request }: FeedbackScreenProps): React.JSX.Element {
  const t = useTranslate()
  const router = useRouter()
  const [receipt, setReceipt] = useState<FeedbackReceipt | null>(null)
  return (
    <section className="mx-auto flex w-full max-w-form flex-col gap-4 py-8 lg:py-14">
      <h1 className={receipt === null ? undefined : 'sr-only'}>
        {receipt === null ? (
          <FeedbackHeading request={request} hasIcon />
        ) : (
          t('feedback.sent.dialog_title')
        )}
      </h1>
      {receipt === null ? (
        <FeedbackForm
          request={request}
          submitLayout={FeedbackSubmitLayouts.BLOCK}
          onSent={setReceipt}
        />
      ) : (
        <FeedbackSent
          receipt={receipt}
          backLabel={t('feedback.sent.back_home')}
          onBack={() => {
            router.push(localizePath(AppPaths.HOME, getActiveLocale()))
          }}
        />
      )}
    </section>
  )
}
