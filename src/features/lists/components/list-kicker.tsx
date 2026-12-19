'use client'

import type { OccasionTypeSummaryParsed } from '@keimelion/sdk/schemas'
import { useClientToday } from '@/components/shared/countdown'
import type { MessageId } from '@/lib/i18n/messages'
import { useTranslate } from '@/lib/i18n/use-translate'
import { OccasionSlugs } from '@/lib/occasions/occasion-paper'
import { cn } from '@/lib/utils'

interface ListKickerProps {
  occasion: OccasionTypeSummaryParsed | null
  eventDay: Date | null
  trailing: string | null
  className?: string | undefined
}

export function ListKicker({
  occasion,
  eventDay,
  trailing,
  className,
}: ListKickerProps): React.JSX.Element {
  const t = useTranslate()
  const today = useClientToday(null)
  const dateId = eventDay === null ? null : resolveKickerDateId(occasion, eventDay, today)
  const dateLabel =
    eventDay === null || dateId === null ? null : t(dateId, { date: eventDay.getTime() })
  const parts = [occasion?.label ?? null, dateLabel, trailing].filter((part) => part !== null)
  return (
    <span className={cn('min-w-0 truncate', className)}>
      {parts.map((part, position) => (
        <span key={position}>
          {position === 0 ? null : <span aria-hidden="true">{t('common.separator')}</span>}
          {part}
        </span>
      ))}
    </span>
  )
}

function resolveKickerDateId(
  occasion: OccasionTypeSummaryParsed | null,
  eventDay: Date,
  today: Date | null,
): MessageId | null {
  if (occasion?.slug === OccasionSlugs.BIRTH) return 'lists.card.due_month'
  if (today === null) return null
  if (today.getFullYear() === eventDay.getFullYear()) return 'lists.card.date'
  return 'lists.card.date_with_year'
}
