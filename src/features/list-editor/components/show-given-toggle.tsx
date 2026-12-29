'use client'

import { useId } from 'react'
import { Switch } from '@/components/ui/switch'
import { useTranslate } from '@/lib/i18n/use-translate'

interface ShowGivenToggleProps {
  isGivenShown: boolean
  onGivenShownChange: (isGivenShown: boolean) => void
}

export function ShowGivenToggle({
  isGivenShown,
  onGivenShownChange,
}: ShowGivenToggleProps): React.JSX.Element {
  const t = useTranslate()
  const switchId = useId()
  return (
    <div className="flex min-h-11 w-full min-w-0 items-center justify-between gap-3 px-1.5 min-[761px]:ml-auto min-[761px]:w-auto min-[761px]:px-0">
      <label htmlFor={switchId} className="min-w-0 cursor-pointer text-[15px] font-semibold">
        {t('lists.editor.show_given')}{' '}
        <span className="sr-only">{t('lists.editor.show_given_note')}</span>
      </label>
      <Switch id={switchId} checked={isGivenShown} onCheckedChange={onGivenShownChange} />
    </div>
  )
}
