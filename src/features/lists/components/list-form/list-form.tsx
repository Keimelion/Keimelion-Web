'use client'

import { useId } from 'react'
import { useWatch } from 'react-hook-form'
import type { Control } from 'react-hook-form'
import { LockIcon } from '@/components/icons'
import { FormDialog } from '@/components/shared/form-dialog'
import { Button } from '@/components/ui/button'
import { Form } from '@/components/ui/form'
import { FormRootError } from '@/components/shared/form-root-error'
import type { InspirationCreator } from '@/features/inspiration/inspiration'
import { useListForm } from '@/features/lists/hooks/use-list-form'
import { useOccasionTypes } from '@/features/lists/hooks/use-occasion-types'
import { ListFormModes } from '@/features/lists/list-form'
import type { ListFormMode } from '@/features/lists/list-form'
import type { ListFormInput } from '@/features/lists/lists.input-schemas'
import { useTranslate } from '@/lib/i18n/use-translate'
import { DeleteListSection } from './delete-list-section'
import { LeaveListSection } from './leave-list-section'
import { ListFormFields } from './list-form-fields'
import { ListHeaderPreview } from './list-header-preview'

interface ListFormProps {
  mode: ListFormMode
  onClose: () => void
}

export function ListForm({ mode, onClose }: ListFormProps): React.JSX.Element {
  const t = useTranslate()
  const formId = useId()
  const { form, submit, isPending } = useListForm(mode)
  const isEdit = mode.type === ListFormModes.EDIT
  const submitState = { formId, isPending, isDisabled: isEdit && !form.formState.isDirty }
  return (
    <FormDialog
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      title={isEdit ? t('lists.form.edit_title') : t('lists.form.create_title')}
      action={
        <SubmitButton
          {...submitState}
          label={isEdit ? t('lists.form.save') : t('lists.form.create_submit')}
        />
      }
      aside={
        <LivePreview
          control={form.control}
          owner={isEdit ? mode.list.owner : null}
          isPrivate={!isEdit}
        />
      }
    >
      <Form {...form}>
        <form
          id={formId}
          noValidate
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            void form.handleSubmit(submit)(event)
          }}
        >
          <ListFormFields
            control={form.control}
            isOwner={!isEdit || mode.isOwner}
            hasPersonalNote={isEdit && mode.isOwner}
            isDisabled={isPending}
          />
          {isEdit ? null : <PrivacyNote />}
          <FormRootError message={form.formState.errors.root?.server?.message} />
        </form>
      </Form>
      <ListFormFooter
        mode={mode}
        onCancel={onClose}
        submitButton={
          <SubmitButton
            {...submitState}
            label={isEdit ? t('lists.form.save') : t('lists.form.create_submit')}
          />
        }
      />
    </FormDialog>
  )
}

interface SubmitButtonProps {
  formId: string
  label: string
  isPending: boolean
  isDisabled: boolean
}

function SubmitButton({
  formId,
  label,
  isPending,
  isDisabled,
}: SubmitButtonProps): React.JSX.Element {
  return (
    <Button
      type="submit"
      form={formId}
      size="sm"
      isLoading={isPending}
      disabled={isDisabled}
      className="lg:min-h-12 lg:px-[22px] lg:text-base"
    >
      {label}
    </Button>
  )
}

interface ListFormFooterProps {
  mode: ListFormMode
  onCancel: () => void
  submitButton: React.ReactNode
}

function ListFormFooter({ mode, onCancel, submitButton }: ListFormFooterProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <ListDangerZone mode={mode} />
      <div className="hidden gap-2.5 lg:flex">
        <Button variant="ghost" onClick={onCancel}>
          {t('lists.form.cancel')}
        </Button>
        {submitButton}
      </div>
    </div>
  )
}

interface ListDangerZoneProps {
  mode: ListFormMode
}

function ListDangerZone({ mode }: ListDangerZoneProps): React.JSX.Element {
  if (mode.type !== ListFormModes.EDIT) return <span aria-hidden="true" />
  if (mode.isOwner) {
    return (
      <DeleteListSection
        listId={mode.list.id}
        listTitle={mode.list.title}
        onDeleted={mode.onDeleted}
      />
    )
  }
  return <LeaveListSection listId={mode.list.id} listTitle={mode.list.title} />
}

interface LivePreviewProps {
  control: Control<ListFormInput>
  owner: InspirationCreator
  isPrivate: boolean
}

function LivePreview({ control, owner, isPrivate }: LivePreviewProps): React.JSX.Element {
  const occasionTypesQuery = useOccasionTypes()
  const [title, occasionTypeId, eventDate, description, personalNote] = useWatch({
    control,
    name: ['title', 'occasionTypeId', 'eventDate', 'description', 'personalNote'],
  })
  const occasion = occasionTypesQuery.data?.find(({ id }) => id === occasionTypeId) ?? null
  return (
    <ListHeaderPreview
      title={title}
      occasion={occasion}
      eventDate={eventDate}
      description={description}
      personalNote={personalNote}
      owner={owner}
      isPrivate={isPrivate}
    />
  )
}

function PrivacyNote(): React.JSX.Element {
  const t = useTranslate()
  return (
    <p className="flex items-start gap-2 text-small text-muted-foreground">
      <LockIcon className="mt-0.5 size-4 shrink-0 text-ink" />
      <span>
        <strong className="font-bold text-ink">{t('lists.form.private')}</strong>
        {t('common.separator')}
        {t('lists.form.private_hint')}
      </span>
    </p>
  )
}
