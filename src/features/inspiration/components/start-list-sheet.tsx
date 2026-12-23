'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useId, useState } from 'react'
import { useForm } from 'react-hook-form'
import { ResponsiveDialog, ResponsiveDialogSizes } from '@/components/shared/responsive-dialog'
import { Button } from '@/components/ui/button'
import { Form } from '@/components/ui/form'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { ConfirmEmailCallout } from '@/features/browse/components/confirm-email-callout'
import { SignupGate } from '@/features/browse/components/signup-gate'
import { AddAccesses } from '@/features/browse/hooks/use-add-access'
import { EventDateField, ListTitleField } from '@/features/lists/components/list-form'
import { listFormInputSchema } from '@/features/lists/lists.input-schemas'
import type { ListFormInput } from '@/features/lists/lists.input-schemas'
import type { InspirationOccasion } from '@/features/inspiration/inspiration'
import type { PublicList } from '@/features/public-list/public-list'
import type { StartListState } from '@/features/inspiration/hooks/use-start-list'
import { buildInspirationStartPath } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'

interface StartListSheetProps {
  list: PublicList
  occasion: InspirationOccasion | null
  startList: StartListState
}

export function StartListSheet({
  list,
  occasion,
  startList,
}: StartListSheetProps): React.JSX.Element {
  const t = useTranslate()
  const { access, isStarting, closeSheet } = startList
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
              {t('inspiration.start.gate_kicker')}
            </span>
            {t('inspiration.start.gate_title')}
          </span>
        ) : (
          t('inspiration.start.title')
        )
      }
      description={null}
      footer={null}
      size={ResponsiveDialogSizes.DEFAULT}
    >
      {access === AddAccesses.SIGNUP_GATE ? (
        <SignupGate returnPath={buildInspirationStartPath(list.slug, list.id)} />
      ) : null}
      {access === AddAccesses.CONFIRM_EMAIL ? <ConfirmEmailCallout /> : null}
      {access === AddAccesses.LIST_PICKER ? (
        <StartForm list={list} occasion={occasion} startList={startList} />
      ) : null}
    </ResponsiveDialog>
  )
}

function StartForm({ list, occasion, startList }: StartListSheetProps): React.JSX.Element {
  const t = useTranslate()
  const switchId = useId()
  const [isTakingGifts, setIsTakingGifts] = useState(true)
  const form = useForm<ListFormInput>({
    resolver: zodResolver(listFormInputSchema),
    mode: 'onTouched',
    defaultValues: {
      title: occasion?.label ?? list.title,
      occasionTypeId: list.occasionTypeId,
      eventDate: null,
      tags: [],
      description: '',
      personalNote: '',
      coverChange: null,
    },
  })
  const isBusy = startList.isStarting
  return (
    <Form {...form}>
      <form
        noValidate
        className="flex flex-col gap-3.5"
        onSubmit={(event) => {
          void form.handleSubmit((values) => {
            startList.start({ values, isTakingGifts })
          })(event)
        }}
      >
        <ListTitleField control={form.control} isDisabled={isBusy} />
        <EventDateField control={form.control} isDisabled={isBusy} />
        {list.items.length === 0 ? null : (
          <div className="flex min-h-11 items-center justify-between gap-3 rounded-field bg-sunken px-3.5 py-2.5">
            <Label htmlFor={switchId} className="text-[15px] font-bold">
              {t('inspiration.start.take_gifts', { count: list.items.length })}
            </Label>
            <Switch
              id={switchId}
              checked={isTakingGifts}
              onCheckedChange={setIsTakingGifts}
              disabled={isBusy}
            />
          </div>
        )}
        <p className="text-small text-muted-foreground">{t('inspiration.start.private_note')}</p>
        <Button type="submit" className="w-full" isLoading={isBusy}>
          {t('inspiration.start.submit')}
        </Button>
      </form>
    </Form>
  )
}
