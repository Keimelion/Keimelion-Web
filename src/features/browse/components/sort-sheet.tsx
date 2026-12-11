'use client'

import { BottomSheet } from '@/components/shared/bottom-sheet'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { BROWSE_SORT_CHOICES, BrowseSorts, resolveSortLabelId } from '@/features/browse/browse'
import type { BrowseSort } from '@/features/browse/browse'
import { useTranslate } from '@/lib/i18n/use-translate'

interface SortSheetProps {
  isOpen: boolean
  sort: BrowseSort
  onSortChange: (sort: BrowseSort) => void
  onClose: () => void
}

export function SortSheet({
  isOpen,
  sort,
  onSortChange,
  onClose,
}: SortSheetProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <BottomSheet
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      title={t('browse.sort.title')}
      description={null}
    >
      <RadioGroup value={sort} aria-label={t('browse.sort.title')} className="mt-2 gap-0">
        {BROWSE_SORT_CHOICES.map((choice) => (
          <label
            key={choice}
            className="flex min-h-[52px] cursor-pointer items-center gap-3 border-b border-rule px-1 py-3.5"
          >
            <span className="flex flex-1 flex-col">
              <span className="text-[15px] font-bold">{t(resolveSortLabelId(choice))}</span>
              {choice === BrowseSorts.POPULAR ? (
                <span className="text-xs text-muted-foreground">
                  {t('browse.catalog.popular_kicker')}
                </span>
              ) : null}
            </span>
            <RadioGroupItem
              value={choice}
              onClick={() => {
                onSortChange(choice)
                onClose()
              }}
            />
          </label>
        ))}
      </RadioGroup>
      <p className="mt-4 text-[13px] text-muted-foreground">{t('browse.sort.hint')}</p>
    </BottomSheet>
  )
}
