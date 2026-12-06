'use client'

import { useTranslate } from '@/lib/i18n/use-translate'

interface AddToListTitleProps {
  thumb: React.ReactNode
  name: string
  isGate: boolean
}

export function AddToListTitle({ thumb, name, isGate }: AddToListTitleProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <span className="flex items-center gap-3">
      <span className="shrink-0">{thumb}</span>
      {isGate ? (
        <span className="flex min-w-0 flex-col gap-1">
          <span className="font-hand text-2xl leading-6 font-semibold text-hand">
            {t('browse.gate.kicker')}
          </span>
          {t('browse.gate.title')}
        </span>
      ) : (
        <span className="flex min-w-0 flex-col font-sans tracking-normal">
          <span className="text-[13px] font-normal text-muted-foreground">
            {t('browse.picker.kicker')}
          </span>
          <span className="text-base font-bold">{name}</span>
        </span>
      )}
    </span>
  )
}
