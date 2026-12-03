'use client'

import { MAX_TAG_NAME_LENGTH, MAX_TAGS_PER_RESOURCE } from '@keimelion/sdk/schemas'
import { useId, useState } from 'react'
import { useFormState, useWatch } from 'react-hook-form'
import { ChevronDownIcon } from '@/components/icons'
import { Tag, TagTones } from '@/components/shared/tag'
import { TagInput } from '@/components/shared/tag-input'
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Textarea } from '@/components/ui/textarea'
import { useCategories } from '@/features/add-gift/hooks/use-categories'
import { findCategoryNames } from '@/features/add-gift/categories'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'
import { CategoryField } from './category-field'
import type { GiftFormControl } from './gift-form-fields'
import { OptionalLabel } from './gift-form-fields'

const DETAIL_FIELDS = ['categories', 'tags', 'description'] as const

interface MoreDetailsProps {
  control: GiftFormControl
  isInitiallyOpen: boolean
  isDisabled: boolean
}

export function MoreDetails({
  control,
  isInitiallyOpen,
  isDisabled,
}: MoreDetailsProps): React.JSX.Element {
  const panelId = useId()
  const [isOpen, setIsOpen] = useState(isInitiallyOpen)
  const { errors } = useFormState({ control, name: DETAIL_FIELDS })
  const isShown = isOpen || DETAIL_FIELDS.some((field) => errors[field] !== undefined)
  return (
    <section className="flex min-w-0 flex-col gap-3 rounded-field bg-sunken px-3.5 py-3">
      <button
        type="button"
        aria-expanded={isShown}
        aria-controls={panelId}
        onClick={() => {
          setIsOpen(!isShown)
        }}
        className="flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-xl text-left outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        <span className="flex min-w-0 flex-1 flex-col gap-1.5">
          <span className="text-sm font-bold">
            <OptionalLabel labelId="add_gift.details.title" />
          </span>
          {isShown ? null : <DetailsSummary control={control} />}
        </span>
        <ChevronDownIcon
          className={cn(
            'size-5 shrink-0 transition-transform duration-200',
            isShown && 'rotate-180',
          )}
        />
      </button>
      {isShown ? (
        <div id={panelId} className="flex min-w-0 flex-col gap-3.5">
          <CategoryField control={control} isDisabled={isDisabled} />
          <TagsField control={control} isDisabled={isDisabled} />
          <DescriptionField control={control} isDisabled={isDisabled} />
        </div>
      ) : null}
    </section>
  )
}

interface DetailsSummaryProps {
  control: GiftFormControl
}

function DetailsSummary({ control }: DetailsSummaryProps): React.JSX.Element | null {
  const t = useTranslate()
  const categoriesQuery = useCategories()
  const [categoryIds, tags, description] = useWatch({
    control,
    name: ['categories', 'tags', 'description'],
  })
  const categoryNames = findCategoryNames(categoriesQuery.data ?? [], categoryIds)
  const hasDescription = description.trim() !== ''
  if (categoryNames.length === 0 && tags.length === 0 && !hasDescription) return null
  return (
    <span className="flex flex-wrap items-center gap-1.5">
      {categoryNames.map((name) => (
        <Tag key={name} tone={TagTones.BRAND}>
          {name}
        </Tag>
      ))}
      {tags.map((tag) => (
        <Tag key={tag} tone={TagTones.NEUTRAL} className="bg-raised">
          {tag}
        </Tag>
      ))}
      {hasDescription ? (
        <span className="text-xs text-muted-foreground">
          {t('common.separator')}
          {t('add_gift.details.description_filled')}
        </span>
      ) : null}
    </span>
  )
}

interface FieldProps {
  control: GiftFormControl
  isDisabled: boolean
}

function TagsField({ control, isDisabled }: FieldProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <FormField
      control={control}
      name="tags"
      render={({ field }) => (
        <FormItem>
          <FormLabel>{t('add_gift.details.tags_label')}</FormLabel>
          <FormControl>
            <TagInput
              ref={field.ref}
              value={field.value}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
              maxTags={MAX_TAGS_PER_RESOURCE}
              maxTagLength={MAX_TAG_NAME_LENGTH}
              placeholder={t('add_gift.details.tags_placeholder')}
              disabled={isDisabled}
            />
          </FormControl>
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
          <FormLabel>{t('add_gift.details.description_label')}</FormLabel>
          <FormControl>
            <Textarea
              placeholder={t('add_gift.details.description_placeholder')}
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
