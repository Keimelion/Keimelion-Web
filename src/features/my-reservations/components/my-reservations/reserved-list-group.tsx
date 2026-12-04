'use client'

import { useId } from 'react'
import { AnimatedList, AnimatedListItem } from '@/components/shared/animated-list'
import { OccasionIcon } from '@/components/shared/occasion-icon'
import { useOccasionTypes } from '@/features/lists/hooks/use-occasion-types'
import { MyReservationsLayouts } from '@/features/my-reservations/my-reservations'
import type {
  MyReservation,
  MyReservationsLayout,
  ReservedListGroup as ReservedListGroupData,
} from '@/features/my-reservations/my-reservations'
import { useTranslate } from '@/lib/i18n/use-translate'
import { getOccasionPaper } from '@/lib/occasions/occasion-paper'
import { OCCASION_SHAPE_BY_PAPER } from '@/lib/occasions/occasion-shape'
import { cn } from '@/lib/utils'
import { ReservationRow } from './reservation-row'

interface ReservedListGroupProps {
  group: ReservedListGroupData
  now: number
  layout: MyReservationsLayout
  onCancel: (myReservation: MyReservation) => void
}

export function ReservedListGroup({
  group,
  now,
  layout,
  onCancel,
}: ReservedListGroupProps): React.JSX.Element {
  const t = useTranslate()
  const titleId = useId()
  const occasionTypesQuery = useOccasionTypes()
  const occasion =
    occasionTypesQuery.data?.find(({ id }) => id === group.list.occasionTypeId) ?? null
  const paper = getOccasionPaper(occasion?.slug ?? null)
  const isSection = layout === MyReservationsLayouts.SECTION
  const Heading = isSection ? 'h3' : 'h2'
  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-2">
      <Heading
        id={titleId}
        className={cn(
          'flex min-w-0 items-center gap-2 font-sans font-bold tracking-normal text-ink',
          isSection ? 'text-base' : 'text-[15px]',
        )}
      >
        <OccasionIcon shape={OCCASION_SHAPE_BY_PAPER[paper]} className="size-5" />
        <span className="truncate">{group.list.title}</span>
      </Heading>
      <AnimatedList
        label={t('my_reservations.group.label', { list: group.list.title })}
        className="gap-2"
      >
        {group.reservations.map((myReservation) => (
          <AnimatedListItem key={myReservation.reservation.id}>
            <ReservationRow
              myReservation={myReservation}
              paper={paper}
              now={now}
              layout={layout}
              onCancel={onCancel}
            />
          </AnimatedListItem>
        ))}
      </AnimatedList>
    </section>
  )
}
