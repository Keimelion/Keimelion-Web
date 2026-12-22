'use client'

import { CheckIcon, CopyIcon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'

export interface ListActionsState {
  hasGifts: boolean
  isSelecting: boolean
  isStarting: boolean
  onStart: () => void
  onToggleSelection: () => void
}

interface ListActionsProps {
  actions: ListActionsState
}

export function ListActions({
  actions: { hasGifts, isSelecting, isStarting, onStart, onToggleSelection },
}: ListActionsProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <div className="flex min-w-0 flex-col gap-2.5 lg:flex-row lg:flex-wrap lg:gap-3">
      <Button isLoading={isStarting} onClick={onStart}>
        <CopyIcon />
        {t('inspiration.list.start')}
      </Button>
      {hasGifts ? (
        <Button
          variant="ghost"
          aria-pressed={isSelecting}
          onClick={onToggleSelection}
          className={cn(
            isSelecting &&
              'bg-inverse text-on-inverse shadow-none hover:bg-inverse hover:brightness-110',
          )}
        >
          <CheckIcon />
          {t('inspiration.list.choose')}
          {isSelecting ? (
            <span aria-hidden="true">
              {t('common.separator')}
              {t('inspiration.list.choosing')}
            </span>
          ) : null}
        </Button>
      ) : null}
    </div>
  )
}
