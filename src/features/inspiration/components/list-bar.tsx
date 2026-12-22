'use client'

import { CheckIcon, CopyIcon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import type { ListActionsState } from '@/features/inspiration/components/list-actions'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'

interface ListBarProps {
  title: string
  isSignedIn: boolean
  isHiddenOnMobile: boolean
  actions: ListActionsState
}

export function ListBar({
  title,
  isSignedIn,
  isHiddenOnMobile,
  actions: { hasGifts, isSelecting, isStarting, onStart, onToggleSelection },
}: ListBarProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <div
      role="region"
      aria-label={t('inspiration.list.actions_label')}
      className={cn(
        'fixed inset-x-0 z-30 animate-in bg-raised shadow-[0_-1px_0_var(--rule)] duration-200 fade-in-0 lg:top-0 lg:bottom-auto lg:bg-inverse lg:text-on-inverse lg:shadow-float',
        isSignedIn ? 'bottom-bottom-bar' : 'bottom-0',
        isHiddenOnMobile && 'max-lg:hidden',
      )}
    >
      <div className="mx-auto flex items-center gap-2 px-4 py-3 md:max-w-tablet lg:max-w-desktop lg:gap-3 lg:px-12 xl:px-24">
        <p className="mr-auto hidden min-w-0 truncate font-display text-title lg:block">{title}</p>
        {hasGifts ? (
          <Button
            variant="ghost"
            aria-pressed={isSelecting}
            onClick={onToggleSelection}
            className="shrink-0 px-4 lg:text-on-inverse lg:shadow-[inset_0_0_0_1.5px_currentColor] lg:hover:bg-on-inverse/15 lg:aria-pressed:bg-raised lg:aria-pressed:text-ink"
          >
            <CheckIcon className="hidden lg:block" />
            <span aria-hidden="true" className="lg:hidden">
              {t('inspiration.list.choose_short')}
            </span>
            <span className="max-lg:sr-only">{t('inspiration.list.choose')}</span>
          </Button>
        ) : null}
        <Button
          isLoading={isStarting}
          onClick={onStart}
          className="min-w-0 flex-1 px-2 text-sm lg:flex-none lg:px-[22px] lg:text-base"
        >
          <CopyIcon className="hidden lg:block" />
          <span className="truncate">{t('inspiration.list.start')}</span>
        </Button>
      </div>
    </div>
  )
}
