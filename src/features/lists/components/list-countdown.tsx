'use client'

import { getCountdownLabel, useClientToday } from '@/components/shared/countdown'
import { useTranslate } from '@/lib/i18n/use-translate'

interface ListCountdownProps {
  eventDay: Date | null
  isDueDate: boolean
}

export function ListCountdown({
  eventDay,
  isDueDate,
}: ListCountdownProps): React.JSX.Element | null {
  const t = useTranslate()
  const today = useClientToday(null)
  if (eventDay === null || today === null) return null
  const label = getCountdownLabel({ eventDay, today, isDueDate })
  if (label === null) return null
  return (
    <p className="font-hand text-[19px] leading-none font-semibold text-hand-on-paper">
      {t(label.id, label.values)}
    </p>
  )
}
