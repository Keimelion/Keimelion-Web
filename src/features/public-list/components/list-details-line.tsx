'use client'

import type { OccasionTypeSummaryParsed } from '@keimelion/sdk/schemas'
import { OccasionIcon } from '@/components/shared/occasion-icon'
import type { PublicList } from '@/features/public-list/public-list'
import { fromCalendarDate } from '@/lib/calendar-date'
import type { MessageId } from '@/lib/i18n/messages'
import { useTranslate } from '@/lib/i18n/use-translate'
import { getOccasionPaper } from '@/lib/occasions/occasion-paper'
import { OCCASION_SHAPE_BY_PAPER } from '@/lib/occasions/occasion-shape'

interface ListDetailsLineProps {
  occasion: Pick<OccasionTypeSummaryParsed, 'slug' | 'label'> | null
  eventDate: PublicList['eventDate']
  dateLabelId: Extract<MessageId, `public_list.header.date_${string}`>
  className: string
}

export function ListDetailsLine({
  occasion,
  eventDate,
  dateLabelId,
  className,
}: ListDetailsLineProps): React.JSX.Element | null {
  const t = useTranslate()
  const details = [
    occasion?.label ?? null,
    eventDate === null
      ? null
      : t(dateLabelId, { date: fromCalendarDate(new Date(eventDate)).getTime() }),
  ].filter((detail) => detail !== null)
  if (details.length === 0) return null
  return (
    <p className={className}>
      <OccasionIcon shape={OCCASION_SHAPE_BY_PAPER[getOccasionPaper(occasion?.slug ?? null)]} />
      {details.join(t('common.separator'))}
    </p>
  )
}
