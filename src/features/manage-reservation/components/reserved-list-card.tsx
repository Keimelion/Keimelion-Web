'use client'

import { getCountdownLabel, useClientToday } from '@/components/shared/countdown'
import { PaperEdge } from '@/components/shared/paper-edge'
import { ListKicker } from '@/features/lists/components/list-kicker'
import type { ReservedGiftContext } from '@/features/manage-reservation/hooks/use-reserved-gift-context'
import { useTranslate } from '@/lib/i18n/use-translate'
import {
  getOccasionPaper,
  OCCASION_PAPER_CLASS_NAMES,
  OccasionSlugs,
} from '@/lib/occasions/occasion-paper'
import { cn } from '@/lib/utils'

interface ReservedListCardProps {
  listTitle: string
  context: ReservedGiftContext
}

export function ReservedListCard({ listTitle, context }: ReservedListCardProps): React.JSX.Element {
  const t = useTranslate()
  const occasionSlug = context.occasion?.slug ?? null
  return (
    <section
      aria-label={t('manage_reservation.card.list_label')}
      className={cn(
        'relative flex w-full min-w-0 flex-col gap-1 overflow-hidden rounded-card px-4 pt-3.5 pb-7 text-left text-ink',
        OCCASION_PAPER_CLASS_NAMES[getOccasionPaper(occasionSlug)].paper,
      )}
    >
      <p className="flex min-w-0 font-mono text-label uppercase">
        <ListKicker occasion={context.occasion} eventDay={context.eventDay} trailing={null} />
      </p>
      <h2 className="text-xl leading-6 wrap-anywhere">{listTitle}</h2>
      <ListCountdown eventDay={context.eventDay} isDueDate={occasionSlug === OccasionSlugs.BIRTH} />
      <span className="absolute inset-x-0 bottom-0 h-[18px]">
        <PaperEdge occasionSlug={occasionSlug} />
      </span>
    </section>
  )
}

interface ListCountdownProps {
  eventDay: Date | null
  isDueDate: boolean
}

function ListCountdown({ eventDay, isDueDate }: ListCountdownProps): React.JSX.Element | null {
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
