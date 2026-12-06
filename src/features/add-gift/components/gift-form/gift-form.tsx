'use client'

import { useEffect, useEffectEvent, useId } from 'react'
import { PlusIcon, TrashIcon } from '@/components/icons'
import { FormRootError } from '@/components/shared/form-root-error'
import { ThumbSizes } from '@/components/shared/thumb'
import { Button } from '@/components/ui/button'
import { Form } from '@/components/ui/form'
import { GiftFormModes } from '@/features/add-gift/add-gift'
import type { GiftFormMode } from '@/features/add-gift/add-gift'
import { useGiftForm } from '@/features/add-gift/hooks/use-gift-form'
import type { GiftFormTarget } from '@/features/add-gift/hooks/use-gift-form'
import { LinkFillStates, useLinkFill } from '@/features/add-gift/hooks/use-link-fill'
import type { LinkFill } from '@/features/add-gift/hooks/use-link-fill'
import { ItemThumb } from '@/features/public-list/components/item-thumb'
import { useTranslate } from '@/lib/i18n/use-translate'
import {
  DescriptionField,
  NameField,
  NoteField,
  PriceField,
  QuantityField,
} from './gift-form-fields'
import type { GiftFormControl } from './gift-form-fields'
import { GiftLinkSection } from './gift-link-section'
import { MoreDetails } from './more-details'
import { PhotoField } from './photo-field'
import { ShopLinksSection } from './shop-links-section'

interface GiftFormProps {
  mode: GiftFormMode
  target: GiftFormTarget
  onCancel: () => void
}

export function GiftForm({ mode, target, onCancel }: GiftFormProps): React.JSX.Element {
  const formId = useId()
  const { form, submit, isPending } = useGiftForm(mode, target)
  const { linkFill, readLink } = useLinkFill(form)
  useInitialLinkReading(mode, readLink)
  const isDisabled = isPending || linkFill.state === LinkFillStates.READING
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
        {mode.type === GiftFormModes.CREATE ? (
          <GiftLinkSection
            control={form.control}
            linkFill={linkFill}
            isDisabled={isPending}
            onReadLink={readLink}
          />
        ) : (
          <ShopLinksSection control={form.control} listItem={mode.listItem} />
        )}
        <GiftIdentity
          mode={mode}
          control={form.control}
          linkFill={linkFill}
          isDisabled={isDisabled}
        />
        <QuantityField control={form.control} isDisabled={isDisabled} />
        <NoteField control={form.control} isDisabled={isDisabled} />
        {mode.type === GiftFormModes.CREATE ? (
          <MoreDetails control={form.control} isDisabled={isDisabled} />
        ) : null}
        <FormRootError message={form.formState.errors.root?.server?.message} />
        <GiftFormFooter mode={mode} isPending={isPending} onCancel={onCancel} />
      </form>
    </Form>
  )
}

function useInitialLinkReading(mode: GiftFormMode, readLink: (sourceUrl: string) => void): void {
  const initialLink = mode.type === GiftFormModes.CREATE ? mode.initialLink : null
  const readInitialLink = useEffectEvent((sourceUrl: string): void => {
    readLink(sourceUrl)
  })
  useEffect(() => {
    if (initialLink !== null) readInitialLink(initialLink)
  }, [initialLink])
}

interface GiftIdentityProps {
  mode: GiftFormMode
  control: GiftFormControl
  linkFill: LinkFill
  isDisabled: boolean
}

function GiftIdentity({
  mode,
  control,
  linkFill,
  isDisabled,
}: GiftIdentityProps): React.JSX.Element {
  const isCreating = mode.type === GiftFormModes.CREATE
  return (
    <div className="flex min-w-0 gap-3 rounded-[18px] bg-raised p-3 text-ink shadow-[inset_0_0_0_2px_var(--paper-lilac)] lg:gap-5 lg:rounded-[22px] lg:p-4">
      {isCreating ? (
        <PhotoField control={control} isDisabled={isDisabled} />
      ) : (
        <ItemThumb listItem={mode.listItem} size={ThumbSizes.MD} />
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-2.5">
        <NameField control={control} isDisabled={isDisabled} />
        {isCreating ? (
          <>
            <PriceField
              control={control}
              shopHost={linkFill.state === LinkFillStates.FILLED ? linkFill.shopHost : null}
              isDisabled={isDisabled}
            />
            <DescriptionField control={control} isDisabled={isDisabled} />
          </>
        ) : null}
      </div>
    </div>
  )
}

interface GiftFormFooterProps {
  mode: GiftFormMode
  isPending: boolean
  onCancel: () => void
}

function GiftFormFooter({ mode, isPending, onCancel }: GiftFormFooterProps): React.JSX.Element {
  const t = useTranslate()
  const isCreating = mode.type === GiftFormModes.CREATE
  return (
    <div className="mt-1 flex flex-col gap-2.5 lg:flex-row-reverse lg:items-center">
      <Button type="submit" isLoading={isPending} className="w-full lg:w-auto">
        {isCreating ? <PlusIcon /> : null}
        {isCreating ? t('add_gift.form.submit') : t('item_sheet.save')}
      </Button>
      <Button variant="ghost" className="hidden lg:inline-flex" onClick={onCancel}>
        {t('add_gift.form.cancel')}
      </Button>
      {isCreating ? null : (
        <Button
          variant="ghost"
          onClick={mode.onRemove}
          className="text-danger shadow-none lg:mr-auto"
        >
          <TrashIcon />
          {t('item_sheet.remove')}
        </Button>
      )}
    </div>
  )
}
