'use client'

import { useId } from 'react'
import { AnimatedList, AnimatedListItem } from '@/components/shared/animated-list'
import { OccasionIcon } from '@/components/shared/occasion-icon'
import { PaperEdge } from '@/components/shared/paper-edge'
import { ListCountdown } from '@/features/lists/components/list-countdown'
import { useOccasionTypes } from '@/features/lists/hooks/use-occasion-types'
import { MyReservationsLayouts } from '@/features/my-reservations/my-reservations'
import type {
  MyReservation,
  MyReservationsLayout,
  ReservedListGroup as ReservedListGroupData,
} from '@/features/my-reservations/my-reservations'
import { readEventDay } from '@/lib/calendar-date'
import { useTranslate } from '@/lib/i18n/use-translate'
import {
  getOccasionPaper,
  OCCASION_PAPER_CLASS_NAMES,
  OccasionSlugs,
} from '@/lib/occasions/occasion-paper'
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
    <section
      aria-labelledby={titleId}
      className="flex flex-col overflow-hidden rounded-card bg-surface"
    >
      <div
        className={cn(
          'relative flex items-center justify-between gap-3 px-4 pt-3.5 pb-6 text-ink',
          OCCASION_PAPER_CLASS_NAMES[paper].paper,
        )}
      >
        <div className="flex min-w-0 flex-col gap-0.5">
          <Heading
            id={titleId}
            className={cn(
              'flex min-w-0 items-center gap-2 font-sans font-bold tracking-normal',
              isSection ? 'text-base' : 'text-[15px]',
            )}
          >
            <OccasionIcon shape={OCCASION_SHAPE_BY_PAPER[paper]} className="size-5 shrink-0" />
            <span className="truncate">{group.list.title}</span>
          </Heading>
          {group.list.ownerDisplayName === null ? null : (
            <p className="text-[13px] font-semibold">
              {t('my_reservations.group.for_owner', { name: group.list.ownerDisplayName })}
            </p>
          )}
        </div>
        <div className="shrink-0">
          <ListCountdown
            eventDay={readEventDay(group.list.eventDate)}
            isDueDate={occasion?.slug === OccasionSlugs.BIRTH}
          />
        </div>
        <span className="absolute inset-x-0 bottom-0 h-3">
          <PaperEdge occasionSlug={occasion?.slug ?? null} />
        </span>
      </div>
      <AnimatedList
        label={t('my_reservations.group.label', { list: group.list.title })}
        className="gap-2 p-2"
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
