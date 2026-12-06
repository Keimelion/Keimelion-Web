'use client'

import { ResponsiveDialog, ResponsiveDialogSizes } from '@/components/shared/responsive-dialog'
import { Button } from '@/components/ui/button'
import { ConfirmEmailCallout } from '@/features/browse/components/confirm-email-callout'
import { SignupGate } from '@/features/browse/components/signup-gate'
import { AddAccesses } from '@/features/browse/hooks/use-add-access'
import type { PublicList } from '@/features/public-list/public-list'
import type { StartFromExampleState } from '@/features/public-list/hooks/use-start-from-example'
import { buildPublicListStartPath } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'

interface StartFromExampleSheetProps {
  list: PublicList
  startFromExample: StartFromExampleState
}

export function StartFromExampleSheet({
  list,
  startFromExample,
}: StartFromExampleSheetProps): React.JSX.Element {
  const t = useTranslate()
  const { access, isStarting, start, closeSheet } = startFromExample
  const isGate = access === AddAccesses.SIGNUP_GATE
  return (
    <ResponsiveDialog
      open
      onOpenChange={(isOpen) => {
        if (!isOpen && !isStarting) closeSheet()
      }}
      title={
        isGate ? (
          <span className="flex min-w-0 flex-col gap-1">
            <span className="font-hand text-2xl leading-6 font-semibold text-hand">
              {t('public_list.example.start_gate_kicker')}
            </span>
            {t('public_list.example.start_gate_title')}
          </span>
        ) : (
          t('public_list.example.start_title')
        )
      }
      description={
        access === AddAccesses.LIST_PICKER
          ? t('public_list.example.start_description', { count: list.items.length })
          : null
      }
      footer={null}
      size={ResponsiveDialogSizes.DEFAULT}
    >
      {access === AddAccesses.SIGNUP_GATE ? (
        <SignupGate returnPath={buildPublicListStartPath(list.slug, list.id)} />
      ) : null}
      {access === AddAccesses.CONFIRM_EMAIL ? <ConfirmEmailCallout /> : null}
      {access === AddAccesses.LIST_PICKER ? (
        <Button className="w-full" isLoading={isStarting} onClick={start}>
          {t('public_list.example.use_as_start')}
        </Button>
      ) : null}
    </ResponsiveDialog>
  )
}
