'use client'

import { motion } from 'motion/react'
import { useId } from 'react'
import { ResponsiveDialog, ResponsiveDialogSizes } from '@/components/shared/responsive-dialog'
import { Button } from '@/components/ui/button'
import { useDeleteAccountFlow } from '@/features/privacy/hooks/use-delete-account-flow'
import type { DeleteAccountFlow } from '@/features/privacy/hooks/use-delete-account-flow'
import { useTranslate } from '@/lib/i18n/use-translate'
import { shake } from '@/lib/motion'
import { DeleteAccountConfirmation } from './delete-account-confirmation'
import { DeleteAccountConsequences } from './delete-account-consequences'

interface DeleteAccountDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  userId: string
}

export function DeleteAccountDialog({
  open,
  onOpenChange,
  userId,
}: DeleteAccountDialogProps): React.JSX.Element {
  const t = useTranslate()
  const formId = useId()
  const flow = useDeleteAccountFlow(onOpenChange)
  const confirmLabel = t('privacy.delete.step_two_title', { word: flow.confirmWord })
  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={flow.changeOpenUnlessPending}
      title={
        flow.isConfirming ? (
          <StepTitle kicker={t('privacy.delete.step_two_kicker')} title={confirmLabel} />
        ) : (
          <StepTitle
            kicker={t('privacy.delete.step_one_kicker')}
            title={t('privacy.delete.step_one_title')}
          />
        )
      }
      description={null}
      size={ResponsiveDialogSizes.DEFAULT}
      footer={
        flow.isConfirming ? (
          <ConfirmationFooter flow={flow} formId={formId} />
        ) : (
          <ConsequencesFooter flow={flow} />
        )
      }
    >
      {flow.isConfirming ? (
        <DeleteAccountConfirmation
          formId={formId}
          label={confirmLabel}
          typedWord={flow.typedWord}
          onTypedWordChange={flow.setTypedWord}
          error={flow.deleteError}
          onSubmit={flow.confirm}
        />
      ) : (
        <DeleteAccountConsequences listsQuery={flow.listsQuery} userId={userId} />
      )}
    </ResponsiveDialog>
  )
}

interface StepTitleProps {
  kicker: string
  title: string
}

function StepTitle({ kicker, title }: StepTitleProps): React.JSX.Element {
  return (
    <>
      <span className="block font-mono text-label font-medium tracking-[0.1em] text-danger uppercase">
        {kicker}
      </span>
      {title}
    </>
  )
}

interface ConsequencesFooterProps {
  flow: DeleteAccountFlow
}

function ConsequencesFooter({ flow }: ConsequencesFooterProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <>
      <Button variant="ghost" onClick={flow.cancel}>
        {t('privacy.delete.keep')}
      </Button>
      <Button
        variant="danger"
        disabled={flow.listsQuery.data === undefined}
        onClick={flow.goToConfirmation}
      >
        {t('privacy.delete.continue')}
      </Button>
    </>
  )
}

interface ConfirmationFooterProps {
  flow: DeleteAccountFlow
  formId: string
}

function ConfirmationFooter({ flow, formId }: ConfirmationFooterProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <>
      <Button variant="ghost" disabled={flow.isDeleting} onClick={flow.cancel}>
        {t('privacy.delete.cancel')}
      </Button>
      <motion.div
        key={String(flow.isConfirmed)}
        className="flex flex-col"
        {...(flow.isConfirmed ? shake : {})}
      >
        <Button
          type="submit"
          form={formId}
          variant="danger"
          disabled={!flow.isConfirmed}
          isLoading={flow.isDeleting}
        >
          {t('privacy.delete.submit')}
        </Button>
      </motion.div>
    </>
  )
}
