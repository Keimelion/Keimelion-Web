'use client'

import type { OccasionTypeSummaryParsed } from '@keimelion/sdk/schemas'
import { motion } from 'motion/react'
import Link from 'next/link'
import { AvatarStack } from '@/components/shared/avatar-stack'
import { getCountdownLabel, useClientToday } from '@/components/shared/countdown'
import { OccasionIcon } from '@/components/shared/occasion-icon'
import { PaperEdge } from '@/components/shared/paper-edge'
import { getListPeople } from '@/features/lists/my-lists'
import type { MyList } from '@/features/lists/my-lists'
import { buildListPath } from '@/lib/app-paths'
import { fromCalendarDate } from '@/lib/calendar-date'
import type { MessageId } from '@/lib/i18n/messages'
import { useTranslate } from '@/lib/i18n/use-translate'
import { unfold, useShouldReduceMotion } from '@/lib/motion'
import {
  getOccasionPaper,
  OCCASION_PAPER_CLASS_NAMES,
  OccasionSlugs,
} from '@/lib/occasions/occasion-paper'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'
import { OCCASION_SHAPE_BY_PAPER } from '@/lib/occasions/occasion-shape'
import { cn } from '@/lib/utils'
import { edgeRun, shapePop, titleFadeIn, whenUnfolding } from './list-card-motion'

const MAX_VISIBLE_PEOPLE = 4

interface ListCardProps {
  list: MyList
  occasion: OccasionTypeSummaryParsed | null
  isJustCreated: boolean
}

export function ListCard({ list, occasion, isJustCreated }: ListCardProps): React.JSX.Element {
  const shouldReduceMotion = useShouldReduceMotion()
  const isUnfolding = isJustCreated && !shouldReduceMotion
  const occasionSlug = occasion?.slug ?? null
  const paper = getOccasionPaper(occasionSlug)
  const eventDay = list.eventDate === null ? null : fromCalendarDate(new Date(list.eventDate))
  return (
    <motion.li
      {...whenUnfolding(isUnfolding, unfold)}
      className={cn(
        'relative flex min-w-0 flex-col gap-2.5 overflow-hidden rounded-card px-4 pt-4 pb-[34px] text-ink',
        OCCASION_PAPER_CLASS_NAMES[paper].paper,
      )}
    >
      <p className="flex min-w-0 items-center gap-2 font-mono text-label uppercase">
        <motion.span className="inline-flex shrink-0" {...whenUnfolding(isUnfolding, shapePop)}>
          <OccasionIcon shape={OCCASION_SHAPE_BY_PAPER[paper]} className="size-[22px]" />
        </motion.span>
        <ListCardKicker occasion={occasion} eventDay={eventDay} />
      </p>
      <ListCardTitle list={list} isUnfolding={isUnfolding} />
      <ListCardFooter
        list={list}
        paper={paper}
        eventDay={eventDay}
        isDueDate={occasionSlug === OccasionSlugs.BIRTH}
      />
      <motion.span
        {...whenUnfolding(isUnfolding, edgeRun)}
        className="absolute inset-x-0 bottom-0 h-[18px]"
      >
        <PaperEdge occasionSlug={occasionSlug} />
      </motion.span>
    </motion.li>
  )
}

interface ListCardKickerProps {
  occasion: OccasionTypeSummaryParsed | null
  eventDay: Date | null
}

function ListCardKicker({ occasion, eventDay }: ListCardKickerProps): React.JSX.Element {
  const t = useTranslate()
  const today = useClientToday(null)
  const dateId = eventDay === null ? null : resolveKickerDateId(occasion, eventDay, today)
  const dateLabel =
    eventDay === null || dateId === null ? null : t(dateId, { date: eventDay.getTime() })
  return (
    <span className="min-w-0 truncate">
      {occasion?.label}
      {occasion !== null && dateLabel !== null ? (
        <span aria-hidden="true">{t('lists.card.kicker_separator')}</span>
      ) : null}
      {dateLabel}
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

interface ListCardTitleProps {
  list: MyList
  isUnfolding: boolean
}

function ListCardTitle({ list, isUnfolding }: ListCardTitleProps): React.JSX.Element {
  return (
    <motion.h3
      {...whenUnfolding(isUnfolding, titleFadeIn)}
      className="text-2xl leading-[26px] wrap-anywhere"
    >
      <Link
        href={buildListPath(list.id)}
        className="outline-none after:absolute after:inset-0 after:rounded-card focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-focus"
      >
        {list.title}
      </Link>
    </motion.h3>
  )
}

interface ListCardFooterProps {
  list: MyList
  paper: OccasionPaper
  eventDay: Date | null
  isDueDate: boolean
}

function ListCardFooter({
  list,
  paper,
  eventDay,
  isDueDate,
}: ListCardFooterProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <div className="mt-auto flex min-h-8 items-center gap-3">
      <ListCardCountdown eventDay={eventDay} isDueDate={isDueDate} />
      <div className="ml-auto">
        <AvatarStack
          people={getListPeople(list, paper)}
          maxVisible={MAX_VISIBLE_PEOPLE}
          label={t('lists.card.people')}
        />
      </div>
    </div>
  )
}

interface ListCardCountdownProps {
  eventDay: Date | null
  isDueDate: boolean
}

function ListCardCountdown({
  eventDay,
  isDueDate,
}: ListCardCountdownProps): React.JSX.Element | null {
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
