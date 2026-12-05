'use client'

import { MAX_CATEGORIES_PER_ITEM } from '@keimelion/sdk/schemas'
import type { CategoryTreeNodeParsed } from '@keimelion/sdk/schemas'
import { ChipGroup } from '@/components/shared/chip-group'
import type { ChipOption } from '@/components/shared/chip-group'
import { Button } from '@/components/ui/button'
import { FormDescription, FormField, FormItem, FormMessage } from '@/components/ui/form'
import { Skeleton } from '@/components/ui/skeleton'
import { pickCategoryChoices } from '@/features/add-gift/categories'
import { useCategories } from '@/features/add-gift/hooks/use-categories'
import { useTranslate } from '@/lib/i18n/use-translate'
import type { GiftFormControl } from './gift-form-fields'

const CHIP_PLACEHOLDER_COUNT = 6

interface CategoryFieldProps {
  control: GiftFormControl
  isDisabled: boolean
}

export function CategoryField({ control, isDisabled }: CategoryFieldProps): React.JSX.Element {
  const t = useTranslate()
  const categoriesQuery = useCategories()
  const label = t('add_gift.details.category_label')
  return (
    <FormField
      control={control}
      name="categories"
      render={({ field }) => (
        <FormItem>
          <span className="text-sm font-bold">{label}</span>
          {categoriesQuery.data === undefined ? (
            <CategoriesPending
              isError={categoriesQuery.isError}
              isRetrying={categoriesQuery.isFetching}
              onRetry={() => void categoriesQuery.refetch()}
            />
          ) : (
            <fieldset disabled={isDisabled} className="min-w-0">
              <ChipGroup
                selectionMode="multiple"
                label={label}
                value={field.value}
                onValueChange={(categoryIds) => {
                  field.onChange(categoryIds.slice(-MAX_CATEGORIES_PER_ITEM))
                }}
                options={toCategoryOptions(pickCategoryChoices(categoriesQuery.data, field.value))}
              />
            </fieldset>
          )}
          <FormDescription>
            {t('add_gift.details.category_hint', { max: MAX_CATEGORIES_PER_ITEM })}
          </FormDescription>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}

function toCategoryOptions(categories: readonly CategoryTreeNodeParsed[]): ChipOption[] {
  return categories.map(({ id, name }) => ({
    value: id,
    label: name,
    count: null,
    icon: null,
    swatchClassName: null,
  }))
}

interface CategoriesPendingProps {
  isError: boolean
  isRetrying: boolean
  onRetry: () => void
}

function CategoriesPending({
  isError,
  isRetrying,
  onRetry,
}: CategoriesPendingProps): React.JSX.Element {
  const t = useTranslate()
  if (isError) {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <p role="alert" className="text-small font-medium text-danger">
          {t('add_gift.details.categories_error')}
        </p>
        <Button variant="ghost" size="sm" isLoading={isRetrying} onClick={onRetry}>
          {t('add_gift.details.categories_retry')}
        </Button>
      </div>
    )
  }
  return (
    <div role="status" className="flex flex-wrap gap-2.5">
      <span className="sr-only">{t('add_gift.details.categories_loading')}</span>
      {Array.from({ length: CHIP_PLACEHOLDER_COUNT }, (_, position) => (
        <Skeleton key={position} className="h-[34px] w-20 rounded-pill" />
      ))}
    </div>
  )
}
