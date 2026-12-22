'use client'

import {
  MAX_LIST_PERSONAL_NOTE_LENGTH,
  MAX_TAG_NAME_LENGTH,
  MAX_TAGS_PER_RESOURCE,
} from '@keimelion/sdk/schemas'
import type { Control } from 'react-hook-form'
import { DatePicker, DatePickerAppearances } from '@/components/shared/date-picker'
import { TagInput } from '@/components/shared/tag-input'
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import type { ListFormInput } from '@/features/lists/lists.input-schemas'
import { useTranslate } from '@/lib/i18n/use-translate'
import type { MessageId } from '@/lib/i18n/messages'
import { cn } from '@/lib/utils'
import { OccasionField } from './occasion-field'

interface ListFormFieldsProps {
  control: Control<ListFormInput>
  isOwner: boolean
  hasPersonalNote: boolean
  isDisabled: boolean
}

export function ListFormFields({
  control,
  isOwner,
  hasPersonalNote,
  isDisabled,
}: ListFormFieldsProps): React.JSX.Element {
  return (
    <div className="flex flex-col gap-3.5">
      <ListTitleField control={control} isDisabled={isDisabled} />
      {isOwner ? <OccasionField control={control} isDisabled={isDisabled} /> : null}
      <div className={cn('grid gap-3.5', isOwner && 'lg:grid-cols-2 lg:gap-3')}>
        {isOwner ? <EventDateField control={control} isDisabled={isDisabled} /> : null}
        <TagsField control={control} isDisabled={isDisabled} />
      </div>
      <DescriptionField control={control} isDisabled={isDisabled} />
      {hasPersonalNote ? <PersonalNoteField control={control} isDisabled={isDisabled} /> : null}
    </div>
  )
}

interface FieldProps {
  control: Control<ListFormInput>
  isDisabled: boolean
}

export function ListTitleField({ control, isDisabled }: FieldProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <FormField
      control={control}
      name="title"
      render={({ field }) => (
        <FormItem>
          <FormLabel required>{t('lists.form.title_label')}</FormLabel>
          <FormControl>
            <Input
              placeholder={t('lists.form.title_placeholder')}
              autoComplete="off"
              disabled={isDisabled}
              {...field}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}

export function EventDateField({ control, isDisabled }: FieldProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <FormField
      control={control}
      name="eventDate"
      render={({ field }) => (
        <FormItem>
          <FormLabel>
            <OptionalLabel labelId="lists.form.date_label" />
          </FormLabel>
          <FormControl>
            <DatePicker
              appearance={DatePickerAppearances.FIELD}
              ref={field.ref}
              value={field.value}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
              label={t('lists.form.date_label')}
              placeholder={t('lists.form.date_placeholder')}
              disabled={isDisabled}
            />
          </FormControl>
          <FormDescription>{t('lists.form.date_hint')}</FormDescription>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}

function TagsField({ control, isDisabled }: FieldProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <FormField
      control={control}
      name="tags"
      render={({ field }) => (
        <FormItem>
          <FormLabel>
            <OptionalLabel labelId="lists.form.tags_label" />
          </FormLabel>
          <FormControl>
            <TagInput
              ref={field.ref}
              value={field.value}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
              maxTags={MAX_TAGS_PER_RESOURCE}
              maxTagLength={MAX_TAG_NAME_LENGTH}
              placeholder={t('lists.form.tags_placeholder')}
              disabled={isDisabled}
            />
          </FormControl>
          <FormDescription>{t('lists.form.tags_hint')}</FormDescription>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}

function DescriptionField({ control, isDisabled }: FieldProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <FormField
      control={control}
      name="description"
      render={({ field }) => (
        <FormItem>
          <FormLabel>
            <OptionalLabel labelId="lists.form.description_label" />
          </FormLabel>
          <FormControl>
            <Textarea
              placeholder={t('lists.form.description_placeholder')}
              disabled={isDisabled}
              className="min-h-[76px]"
              {...field}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}

function PersonalNoteField({ control, isDisabled }: FieldProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <FormField
      control={control}
      name="personalNote"
      render={({ field }) => (
        <FormItem>
          <FormLabel>
            <OptionalLabel labelId="lists.form.personal_note_label" />
          </FormLabel>
          <FormControl>
            <Textarea
              placeholder={t('lists.form.personal_note_placeholder')}
              disabled={isDisabled}
              className="min-h-[76px]"
              {...field}
            />
          </FormControl>
          <FormDescription className="flex justify-between gap-3">
            <span>{t('lists.form.personal_note_hint')}</span>
            <span className="shrink-0 font-mono">
              {t('lists.form.personal_note_count', {
                count: field.value.trim().length,
                max: MAX_LIST_PERSONAL_NOTE_LENGTH,
              })}
            </span>
          </FormDescription>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}

interface OptionalLabelProps {
  labelId: MessageId
}

function OptionalLabel({ labelId }: OptionalLabelProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <>
      {t(labelId)}
      <span className="font-medium text-muted-foreground">
        {t('common.separator')}
        {t('lists.form.optional')}
      </span>
    </>
  )
}
