'use client'

import { ChevronDownIcon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { BROWSE_SORT_CHOICES, resolveSortLabelId } from '@/features/browse/browse'
import type { BrowseSort } from '@/features/browse/browse'
import { parseSortParam } from '@/features/browse/browse.input-schemas'
import { useTranslate } from '@/lib/i18n/use-translate'
import { useIsDesktopViewport } from '@/lib/use-is-desktop-viewport'

const SORT_BUTTON_CLASS_NAME = 'shrink-0 px-3 lg:min-h-[58px] lg:px-[22px] lg:text-base'

interface SortControlProps {
  sort: BrowseSort
  onSortChange: (sort: BrowseSort) => void
  onOpenSheet: () => void
}

export function SortControl({
  sort,
  onSortChange,
  onOpenSheet,
}: SortControlProps): React.JSX.Element {
  const t = useTranslate()
  const isDesktop = useIsDesktopViewport()
  const content = (
    <>
      <span className="sr-only">{t('browse.sort.title')}</span> {t(resolveSortLabelId(sort))}
      <ChevronDownIcon />
    </>
  )
  if (!isDesktop) {
    return (
      <Button
        variant="ghost"
        size="sm"
        aria-haspopup="dialog"
        className={SORT_BUTTON_CLASS_NAME}
        onClick={onOpenSheet}
      >
        {content}
      </Button>
    )
  }
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className={SORT_BUTTON_CLASS_NAME}>
          {content}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="min-w-56 rounded-field border-rule bg-raised p-1 shadow-float"
      >
        <DropdownMenuRadioGroup
          value={sort}
          onValueChange={(value) => {
            onSortChange(parseSortParam(value))
          }}
        >
          {BROWSE_SORT_CHOICES.map((choice) => (
            <DropdownMenuRadioItem
              key={choice}
              value={choice}
              className="min-h-11 cursor-pointer rounded-xl text-base focus:bg-sunken focus:text-ink"
            >
              {t(resolveSortLabelId(choice))}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
