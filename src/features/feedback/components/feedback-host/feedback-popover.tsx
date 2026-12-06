'use client'

import { useId } from 'react'
import { CloseIcon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { Popover, PopoverAnchor, PopoverContent } from '@/components/ui/popover'
import { useReturnFocusToOpener } from '@/components/ui/use-return-focus-to-opener'
import { FeedbackForm, FeedbackSubmitLayouts } from '@/features/feedback/components/feedback-form'
import { FeedbackHeading } from '@/features/feedback/components/feedback-heading'
import { FeedbackSent } from '@/features/feedback/components/feedback-sent'
import { useIsPageLocked } from '@/features/feedback/hooks/use-is-page-locked'
import { closeFeedback, DEFAULT_FEEDBACK_REQUEST } from '@/lib/feedback'
import { useTranslate } from '@/lib/i18n/use-translate'
import type { FeedbackSurfaceProps } from './feedback-host'

export const FEEDBACK_TAB_ATTRIBUTE = 'data-feedback-tab'
const TAB_STACK_OFFSET_PX = 54

export function FeedbackPopover({
  isOpen,
  latest,
  receipt,
  onSent,
  onClose,
}: FeedbackSurfaceProps): React.JSX.Element {
  const t = useTranslate()
  const headingId = useId()
  const returnFocus = useReturnFocusToOpener()
  const isOverModal = useIsPageLocked()
  const request = latest?.request ?? DEFAULT_FEEDBACK_REQUEST
  return (
    <Popover
      open={isOpen}
      modal={isOverModal}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <PopoverAnchor asChild>
        <span aria-hidden="true" className="pointer-events-none fixed bottom-6 left-6 size-0" />
      </PopoverAnchor>
      <PopoverContent
        side="top"
        align="start"
        sideOffset={TAB_STACK_OFFSET_PX}
        avoidCollisions={false}
        aria-labelledby={headingId}
        {...returnFocus}
        onInteractOutside={(event) => {
          if (isFeedbackTab(event.target)) event.preventDefault()
        }}
        className="flex max-h-[calc(100dvh-6rem)] w-[400px] flex-col gap-3 overflow-y-auto rounded-[24px] border-0 p-[22px] shadow-float"
      >
        <div className="flex items-start justify-between gap-3">
          <h2 id={headingId} className={receipt === null ? undefined : 'sr-only'}>
            {receipt === null ? (
              <FeedbackHeading request={request} hasIcon={false} />
            ) : (
              t('feedback.sent.dialog_title')
            )}
          </h2>
          <Button variant="ghost" size="icon-sm" className="ml-auto shrink-0" onClick={onClose}>
            <CloseIcon />
            <span className="sr-only">{t('common.dialog.close')}</span>
          </Button>
        </div>
        {receipt === null ? (
          <FeedbackForm
            key={latest?.id}
            request={request}
            submitLayout={FeedbackSubmitLayouts.INLINE}
            onSent={onSent}
          />
        ) : (
          <FeedbackSent
            receipt={receipt}
            backLabel={t('feedback.sent.back')}
            onBack={closeFeedback}
          />
        )}
      </PopoverContent>
    </Popover>
  )
}

function isFeedbackTab(target: EventTarget | null): boolean {
  return target instanceof Element && target.closest(`[${FEEDBACK_TAB_ATTRIBUTE}]`) !== null
}
