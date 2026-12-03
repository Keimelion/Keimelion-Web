'use client'

import { useId } from 'react'
import { PlusIcon } from '@/components/icons'
import { Callout, CalloutTones } from '@/components/shared/callout'
import { INLINE_LINK_CLASS_NAME } from '@/components/shared/inline-link-styles'
import { Button } from '@/components/ui/button'
import { Form } from '@/components/ui/form'
import { GiftFormModes, getShopHost } from '@/features/add-gift/add-gift'
import type { GiftFormMode } from '@/features/add-gift/add-gift'
import { useGiftForm } from '@/features/add-gift/hooks/use-gift-form'
import type { GiftFormTarget } from '@/features/add-gift/hooks/use-gift-form'
import { AuthFormRootError } from '@/features/auth/components/auth-form-root-error'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'
import { LinkField, NameField, NoteField, PriceField, QuantityField } from './gift-form-fields'
import { MoreDetails } from './more-details'
import { PhotoField } from './photo-field'

interface GiftFormProps {
  mode: GiftFormMode
  target: GiftFormTarget
  onCancel: () => void
  onFillByHand: (() => void) | null
}

export function GiftForm({
  mode,
  target,
  onCancel,
  onFillByHand,
}: GiftFormProps): React.JSX.Element {
  const formId = useId()
  const { form, submit, isPending } = useGiftForm(mode, target)
  const isByHand = mode.type === GiftFormModes.BY_HAND
  return (
    <Form {...form}>
      <form
        id={formId}
        noValidate
        className="flex min-w-0 flex-col gap-3.5"
        onSubmit={(event) => {
          void form.handleSubmit(submit)(event)
        }}
      >
        {isByHand && mode.hasReadFailed ? <ReadFailedNotice /> : null}
        <div className="flex min-w-0 gap-3 rounded-[18px] bg-sunken p-3 lg:gap-5 lg:rounded-[22px] lg:p-4">
          <PhotoField control={form.control} isDisabled={isPending} />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <NameField control={form.control} isByHand={isByHand} isDisabled={isPending} />
            <PriceField
              control={form.control}
              shopHost={isByHand ? null : getDraftShopHost(mode)}
              isDisabled={isPending}
            />
          </div>
        </div>
        {isByHand ? <LinkField control={form.control} isDisabled={isPending} /> : null}
        <QuantityField control={form.control} isDisabled={isPending} />
        <MoreDetails control={form.control} isInitiallyOpen={isByHand} isDisabled={isPending} />
        <NoteField control={form.control} isDisabled={isPending} />
        <AuthFormRootError message={form.formState.errors.root?.server?.message} />
        <GiftFormFooter isPending={isPending} onCancel={onCancel} onFillByHand={onFillByHand} />
      </form>
    </Form>
  )
}

function getDraftShopHost(mode: GiftFormMode): string | null {
  if (mode.type !== GiftFormModes.LINK || mode.draft.sourceUrl === undefined) return null
  return getShopHost(mode.draft.sourceUrl)
}

function ReadFailedNotice(): React.JSX.Element {
  const t = useTranslate()
  return (
    <Callout
      tone={CalloutTones.INFO}
      title={t('add_gift.read_failed.title')}
      kicker={null}
      icon={null}
      action={null}
      onDismiss={null}
    >
      {t('add_gift.read_failed.description')}
    </Callout>
  )
}

interface GiftFormFooterProps {
  isPending: boolean
  onCancel: () => void
  onFillByHand: (() => void) | null
}

function GiftFormFooter({
  isPending,
  onCancel,
  onFillByHand,
}: GiftFormFooterProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <div className="mt-1 flex flex-col gap-2 lg:flex-row-reverse lg:items-center lg:justify-between">
      <div className="flex flex-col gap-2.5 lg:flex-row-reverse">
        <Button type="submit" isLoading={isPending} className="w-full lg:w-auto">
          <PlusIcon />
          {t('add_gift.form.submit')}
        </Button>
        <Button variant="ghost" className="hidden lg:inline-flex" onClick={onCancel}>
          {t('add_gift.form.cancel')}
        </Button>
      </div>
      {onFillByHand === null ? null : (
        <p className="text-center text-small text-muted-foreground lg:text-left">
          {t('add_gift.form.wrong_product')}{' '}
          <button
            type="button"
            className={cn('touch-target cursor-pointer', INLINE_LINK_CLASS_NAME)}
            onClick={onFillByHand}
          >
            {t('add_gift.form.fill_by_hand')}
          </button>
        </p>
      )}
    </div>
  )
}
