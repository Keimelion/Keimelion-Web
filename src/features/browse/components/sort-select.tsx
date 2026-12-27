'use client'

import { useId } from 'react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { BROWSE_SORT_CHOICES, resolveSortLabelId } from '@/features/browse/browse'
import type { BrowseSort } from '@/features/browse/browse'
import { parseSortParam } from '@/features/browse/browse.input-schemas'
import { useTranslate } from '@/lib/i18n/use-translate'

interface SortSelectProps {
  sort: BrowseSort
  onSortChange: (sort: BrowseSort) => void
}

export function SortSelect({ sort, onSortChange }: SortSelectProps): React.JSX.Element {
  const t = useTranslate()
  const labelId = useId()
  return (
    <div className="flex items-center justify-between gap-2.5 pl-2 font-bold xl:ml-auto xl:pl-0">
      <span id={labelId} className="shrink-0">
        {t('browse.sort.title')}
      </span>
      <Select
        value={sort}
        onValueChange={(value) => {
          onSortChange(parseSortParam(value))
        }}
      >
        <SelectTrigger
          aria-labelledby={labelId}
          className="h-[46px] w-auto rounded-pill bg-surface px-4 text-[15px] font-bold shadow-none lg:h-12 lg:text-base dark:bg-sunken"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent align="end">
          {BROWSE_SORT_CHOICES.map((choice) => (
            <SelectItem key={choice} value={choice}>
              {t(resolveSortLabelId(choice))}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
