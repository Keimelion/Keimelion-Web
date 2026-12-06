'use client'

import { useRouter } from 'next/navigation'
import { useId } from 'react'
import type { UseFormReturn } from 'react-hook-form'
import { ResponsiveDialog, ResponsiveDialogSizes } from '@/components/shared/responsive-dialog'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { AuthFormRootError } from '@/features/auth/components/auth-form-root-error'
import { useDuplicateListForm } from '@/features/lists/hooks/use-duplicate-list-form'
import type { DuplicateListFormInput } from '@/features/lists/lists.input-schemas'
import { buildCreatedListPath } from '@/lib/app-paths'
import { translate } from '@/lib/i18n/translate'
import { useTranslate } from '@/lib/i18n/use-translate'
import { notifySuccess } from '@/lib/notify'

interface DuplicateListDialogProps {
  listId: string
  listTitle: string
  onClose: () => void
}

export function DuplicateListDialog({
  listId,
  listTitle,
  onClose,
}: DuplicateListDialogProps): React.JSX.Element {
  const t = useTranslate()
  const router = useRouter()
  const formId = useId()
  const { form, submit, isPending } = useDuplicateListForm({
    listId,
    listTitle,
    onDuplicated: (copy) => {
      notifySuccess({ title: translate('lists.duplicate.done', { title: copy.title }) })
      router.push(buildCreatedListPath(copy.id))
    },
  })
  return (
    <ResponsiveDialog
      open
      onOpenChange={(isOpen) => {
        if (!isOpen && !isPending) onClose()
      }}
      title={t('lists.duplicate.title')}
      description={t('lists.duplicate.description')}
      size={ResponsiveDialogSizes.DEFAULT}
      footer={
        <>
          <Button variant="ghost" disabled={isPending} onClick={onClose}>
            {t('lists.form.cancel')}
          </Button>
          <Button type="submit" form={formId} isLoading={isPending}>
            {t('lists.duplicate.submit')}
          </Button>
        </>
      }
    >
      <CopyTitleForm formId={formId} form={form} isPending={isPending} onSubmit={submit} />
    </ResponsiveDialog>
  )
}

interface CopyTitleFormProps {
  formId: string
  form: UseFormReturn<DuplicateListFormInput>
  isPending: boolean
  onSubmit: (values: DuplicateListFormInput) => void
}

function CopyTitleForm({
  formId,
  form,
  isPending,
  onSubmit,
}: CopyTitleFormProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <Form {...form}>
      <form
        id={formId}
        noValidate
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          void form.handleSubmit(onSubmit)(event)
        }}
      >
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel required>{t('lists.duplicate.title_label')}</FormLabel>
              <FormControl>
                <Input autoComplete="off" readOnly={isPending} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <AuthFormRootError message={form.formState.errors.root?.server?.message} />
      </form>
    </Form>
  )
}
