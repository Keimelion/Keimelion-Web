'use client'

import type { ZodSafeParseResult } from 'zod'
import { DatePicker, DatePickerAppearances } from '@/components/shared/date-picker'
import { InlineEdit } from '@/components/shared/inline-edit'
import { useEditListInline } from '@/features/list-editor/hooks/use-edit-list-inline'
import type { EditorList } from '@/features/list-editor/list-editor'
import { LIST_DESCRIPTION_CLASS_NAME } from '@/features/lists/list-description-styles'
import { listFormInputSchema, toListEventDate } from '@/features/lists/lists.input-schemas'
import { useTranslate } from '@/lib/i18n/use-translate'

interface ListInlineEditProps {
  list: EditorList
}

export function TitleEdit({ list }: ListInlineEditProps): React.JSX.Element {
  const t = useTranslate()
  const editList = useEditListInline(list.id)
  return (
    <InlineEdit
      value={list.title}
      label={t('lists.editor.inline.edit_title')}
      placeholder={t('lists.form.title_label')}
      isMultiline={false}
      validate={(value) => readSchemaError(listFormInputSchema.shape.title.safeParse(value))}
      onSave={(title) => {
        editList.mutate({ title })
      }}
    />
  )
}

export function DescriptionEdit({ list }: ListInlineEditProps): React.JSX.Element {
  const t = useTranslate()
  const editList = useEditListInline(list.id)
  return (
    <InlineEdit
      value={list.description ?? ''}
      label={t('lists.editor.inline.edit_description')}
      placeholder={t('lists.editor.inline.description_placeholder')}
      isMultiline
      validate={(value) => readSchemaError(listFormInputSchema.shape.description.safeParse(value))}
      onSave={(description) => {
        editList.mutate({ description: description === '' ? null : description })
      }}
      className={
        list.description === null
          ? 'font-hand text-[29px] leading-[34px] font-bold text-hand-on-paper'
          : LIST_DESCRIPTION_CLASS_NAME
      }
    />
  )
}

export function EventDateEdit({ list }: ListInlineEditProps): React.JSX.Element {
  const t = useTranslate()
  const editList = useEditListInline(list.id)
  return (
    <DatePicker
      value={list.eventDate === null ? null : new Date(list.eventDate)}
      onValueChange={(eventDate) => {
        editList.mutate({ eventDate: eventDate === null ? null : toListEventDate(eventDate) })
      }}
      label={t('lists.form.date_label')}
      placeholder={t('lists.editor.inline.add_date')}
      appearance={DatePickerAppearances.INLINE}
      isClearable={false}
      className="min-h-8 px-0 text-[15px] font-bold underline underline-offset-4 [&>span]:overflow-visible [&>svg]:hidden"
    />
  )
}

function readSchemaError(result: ZodSafeParseResult<string>): string | null {
  if (result.success) return null
  return result.error.issues[0]?.message ?? null
}
