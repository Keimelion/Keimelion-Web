'use client'

import type { OccasionTypesListResponseParsed } from '@keimelion/sdk/schemas'
import type { Control } from 'react-hook-form'
import { OccasionPicker } from '@/components/shared/occasion-picker'
import type { OccasionPickerOption } from '@/components/shared/occasion-picker'
import { Button } from '@/components/ui/button'
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Skeleton } from '@/components/ui/skeleton'
import { useOccasionTypes } from '@/features/lists/hooks/use-occasion-types'
import type { ListFormInput } from '@/features/lists/lists.input-schemas'
import { useTranslate } from '@/lib/i18n/use-translate'

const TILE_PLACEHOLDER_COUNT = 5

interface OccasionFieldProps {
  control: Control<ListFormInput>
  isDisabled: boolean
}

export function OccasionField({ control, isDisabled }: OccasionFieldProps): React.JSX.Element {
  const t = useTranslate()
  const occasionTypesQuery = useOccasionTypes()
  return (
    <FormField
      control={control}
      name="occasionTypeId"
      render={({ field }) => (
        <FormItem>
          <FormLabel>{t('lists.form.occasion_label')}</FormLabel>
          {occasionTypesQuery.data === undefined ? (
            <OccasionsPending
              isError={occasionTypesQuery.isError}
              isRetrying={occasionTypesQuery.isFetching}
              onRetry={() => void occasionTypesQuery.refetch()}
            />
          ) : (
            <FormControl>
              <OccasionPicker
                ref={field.ref}
                value={field.value}
                onValueChange={field.onChange}
                label={t('lists.form.occasion_label')}
                options={toOccasionOptions(occasionTypesQuery.data)}
                disabled={isDisabled}
              />
            </FormControl>
          )}
          <FormMessage />
        </FormItem>
      )}
    />
  )
}

function toOccasionOptions(occasionTypes: OccasionTypesListResponseParsed): OccasionPickerOption[] {
  return occasionTypes.map(({ id, label, slug }) => ({ value: id, label, slug }))
}

interface OccasionsPendingProps {
  isError: boolean
  isRetrying: boolean
  onRetry: () => void
}

function OccasionsPending({
  isError,
  isRetrying,
  onRetry,
}: OccasionsPendingProps): React.JSX.Element {
  const t = useTranslate()
  if (isError) {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <p role="alert" className="text-small font-medium text-danger">
          {t('lists.form.occasions_error')}
        </p>
        <Button variant="ghost" size="sm" isLoading={isRetrying} onClick={onRetry}>
          {t('lists.form.occasions_retry')}
        </Button>
      </div>
    )
  }
  return (
    <div role="status" className="flex justify-between lg:justify-start lg:gap-1.5">
      <span className="sr-only">{t('lists.form.occasions_loading')}</span>
      {Array.from({ length: TILE_PLACEHOLDER_COUNT }, (_, position) => (
        <span key={position} className="flex w-[66px] flex-col items-center gap-1.5">
          <Skeleton className="size-[58px] rounded-[18px] lg:size-16" />
          <Skeleton className="h-3 w-12 rounded-pill" />
        </span>
      ))}
    </div>
  )
}
