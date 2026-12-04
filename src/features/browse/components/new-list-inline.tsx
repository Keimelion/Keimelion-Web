'use client'

import type { ListDetailParsed } from '@keimelion/sdk/schemas'
import { useId } from 'react'
import { Button } from '@/components/ui/button'
import { Form } from '@/components/ui/form'
import { AuthFormRootError } from '@/features/auth/components/auth-form-root-error'
import { ListTitleField, OccasionField } from '@/features/lists/components/list-form'
import { useListForm } from '@/features/lists/hooks/use-list-form'
import { ListFormModes } from '@/features/lists/list-form'
import { useTranslate } from '@/lib/i18n/use-translate'

interface NewListInlineProps {
  title: string
  kicker: string | null
  submitLabel: string
  isAdding: boolean
  onCreated: (list: ListDetailParsed) => void
  onCancel: (() => void) | null
}

export function NewListInline({
  title,
  kicker,
  submitLabel,
  isAdding,
  onCreated,
  onCancel,
}: NewListInlineProps): React.JSX.Element {
  const t = useTranslate()
  const titleId = useId()
  const { form, submit, isPending } = useListForm({
    type: ListFormModes.CREATE,
    occasionTypeId: null,
    onCreated,
  })
  const isBusy = isPending || isAdding
  return (
    <Form {...form}>
      <form
        noValidate
        aria-labelledby={titleId}
        className="flex flex-col gap-3.5"
        onSubmit={(event) => {
          void form.handleSubmit(submit)(event)
        }}
      >
        <div className="flex flex-col">
          {kicker === null ? null : (
            <p className="font-hand text-2xl leading-none font-semibold text-hand">{kicker}</p>
          )}
          <h3 id={titleId} className="text-2xl leading-7">
            {title}
          </h3>
        </div>
        <ListTitleField control={form.control} isDisabled={isBusy} />
        <OccasionField control={form.control} isDisabled={isBusy} />
        <AuthFormRootError message={form.formState.errors.root?.server?.message} />
        <Button type="submit" className="mt-1 w-full" isLoading={isBusy}>
          {submitLabel}
        </Button>
        <p className="text-center text-small text-muted-foreground">
          {t('browse.picker.new_list_hint')}
        </p>
        {onCancel === null ? null : (
          <Button variant="ghost" className="w-full" disabled={isBusy} onClick={onCancel}>
            {t('browse.picker.back_to_lists')}
          </Button>
        )}
      </form>
    </Form>
  )
}
