'use client'

import { useId } from 'react'
import { Switch } from '@/components/ui/switch'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'

interface ShowGivenToggleProps {
  isGivenShown: boolean
  onGivenShownChange: (isGivenShown: boolean) => void
  className?: string | undefined
}

export function ShowGivenToggle({
  isGivenShown,
  onGivenShownChange,
  className,
}: ShowGivenToggleProps): React.JSX.Element {
  const t = useTranslate()
  const switchId = useId()
  return (
    <div
      className={cn(
        'flex min-w-0 items-center justify-between gap-3 rounded-field bg-raised py-2.5 pr-3.5 pl-3.5 lg:h-[52px] lg:py-0 lg:pr-1.5',
        className,
      )}
    >
      <label htmlFor={switchId} className="flex min-w-0 cursor-pointer flex-col">
        <span className="text-[15px] font-bold lg:text-sm">{t('lists.editor.show_given')}</span>
        <span className="font-hand text-[19px] leading-[18px] font-semibold text-hand lg:sr-only">
          {t('lists.editor.show_given_note')}
        </span>
      </label>
      <Switch id={switchId} checked={isGivenShown} onCheckedChange={onGivenShownChange} />
    </div>
  )
}
