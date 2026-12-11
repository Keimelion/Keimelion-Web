'use client'

import { getCountdownLabel, useClientToday } from '@/components/shared/countdown'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'

interface ListCountdownProps {
  eventDay: Date | null
  isDueDate: boolean
  className?: string | undefined
}

export function ListCountdown({
  eventDay,
  isDueDate,
  className,
}: ListCountdownProps): React.JSX.Element | null {
  const t = useTranslate()
  const today = useClientToday(null)
  if (eventDay === null || today === null) return null
  const label = getCountdownLabel({ eventDay, today, isDueDate })
  if (label === null) return null
  return (
    <p
      className={cn(
        'font-hand text-[19px] leading-none font-semibold text-hand-on-paper',
        className,
      )}
    >
      {t(label.id, label.values)}
    </p>
  )
}
