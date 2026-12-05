'use client'

import { useIsMutating } from '@tanstack/react-query'
import { useState } from 'react'
import { BottomSheet } from '@/components/shared/bottom-sheet'
import { FeedbackForm, FeedbackSubmitLayouts } from '@/features/feedback/components/feedback-form'
import { FeedbackHeading } from '@/features/feedback/components/feedback-heading'
import { FeedbackSent } from '@/features/feedback/components/feedback-sent'
import type { FeedbackReceipt } from '@/features/feedback/hooks/use-feedback-form'
import { SEND_NOTE_MUTATION_KEY } from '@/features/feedback/hooks/use-send-feedback'
import { closeFeedback, DEFAULT_FEEDBACK_REQUEST, useFeedbackLauncher } from '@/lib/feedback'
import type { OpenedFeedback } from '@/lib/feedback'
import { useTranslate } from '@/lib/i18n/use-translate'
import { useIsDesktopViewport } from '@/lib/use-is-desktop-viewport'
import { FeedbackPopover } from './feedback-popover'

interface OpenedReceipt {
  openedId: number
  receipt: FeedbackReceipt
}

export interface FeedbackSurfaceProps {
  isOpen: boolean
  latest: OpenedFeedback | null
  receipt: FeedbackReceipt | null
  onSent: (receipt: FeedbackReceipt) => void
  onClose: () => void
}

export function FeedbackHost(): React.JSX.Element {
  const isOpen = useFeedbackLauncher((state) => state.isOpen)
  const latest = useFeedbackLauncher((state) => state.latest)
  const isDesktop = useIsDesktopViewport()
  const [openedReceipt, setOpenedReceipt] = useState<OpenedReceipt | null>(null)
  const isSendingNote = useIsMutating({ mutationKey: SEND_NOTE_MUTATION_KEY }) > 0
  const surfaceProps: FeedbackSurfaceProps = {
    isOpen,
    latest,
    receipt:
      openedReceipt !== null && openedReceipt.openedId === latest?.id
        ? openedReceipt.receipt
        : null,
    onSent: (receipt) => {
      if (latest !== null) setOpenedReceipt({ openedId: latest.id, receipt })
    },
    onClose: () => {
      if (!isSendingNote) closeFeedback()
    },
  }
  if (isDesktop) return <FeedbackPopover {...surfaceProps} />
  return <FeedbackSheet {...surfaceProps} />
}

function FeedbackSheet({
  isOpen,
  latest,
  receipt,
  onSent,
  onClose,
}: FeedbackSurfaceProps): React.JSX.Element {
  const t = useTranslate()
  const request = latest?.request ?? DEFAULT_FEEDBACK_REQUEST
  return (
    <BottomSheet
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      title={
        receipt === null ? (
          <FeedbackHeading request={request} hasIcon />
        ) : (
          <span className="sr-only">{t('feedback.sent.dialog_title')}</span>
        )
      }
      description={null}
    >
      <div className="mt-3">
        {receipt === null ? (
          <FeedbackForm
            key={latest?.id}
            request={request}
            submitLayout={FeedbackSubmitLayouts.BLOCK}
            onSent={onSent}
          />
        ) : (
          <FeedbackSent
            receipt={receipt}
            backLabel={t('feedback.sent.back')}
            onBack={closeFeedback}
          />
        )}
      </div>
    </BottomSheet>
  )
}
