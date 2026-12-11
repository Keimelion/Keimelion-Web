'use client'

import { FilterIcon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'

interface FiltersButtonProps {
  activeCount: number
  isCompact: boolean
  onOpen: () => void
}

export function FiltersButton({
  activeCount,
  isCompact,
  onOpen,
}: FiltersButtonProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <Button
      variant="ghost"
      size="sm"
      aria-haspopup="dialog"
      className="shrink-0 px-3 lg:min-h-[58px] lg:px-[22px] lg:text-base"
      onClick={onOpen}
    >
      <FilterIcon />
      <span className={cn(isCompact && 'sr-only')}>{t('browse.filters.title')}</span>
      {activeCount === 0 ? null : ' '}
      {activeCount === 0 ? null : (
        <span className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-pill bg-brand px-1 text-[11px] leading-none font-extrabold text-on-brand">
          <span aria-hidden="true">{activeCount}</span>
          <span className="sr-only">
            {t('browse.filters.active_count', { count: activeCount })}
          </span>
        </span>
      )}
    </Button>
  )
}
