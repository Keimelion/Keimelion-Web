'use client'

import { FilterSelect } from '@/components/shared/filter-bar'
import { BROWSE_SORT_CHOICES, resolveSortLabelId } from '@/features/browse/browse'
import type { BrowseSort } from '@/features/browse/browse'
import { useTranslate } from '@/lib/i18n/use-translate'

interface SortSelectProps {
  sort: BrowseSort
  onSortChange: (sort: BrowseSort) => void
}

export function SortSelect({ sort, onSortChange }: SortSelectProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <FilterSelect
      label={t('browse.sort.title')}
      value={sort}
      options={BROWSE_SORT_CHOICES.map((choice) => ({
        value: choice,
        label: t(resolveSortLabelId(choice)),
      }))}
      onValueChange={onSortChange}
      className="xl:ml-auto xl:pl-0"
    />
  )
}
