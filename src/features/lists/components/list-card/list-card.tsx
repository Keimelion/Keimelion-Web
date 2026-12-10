'use client'

import type { OccasionTypeSummaryParsed } from '@keimelion/sdk/schemas'
import { motion } from 'motion/react'
import Link from 'next/link'
import { AvatarStack } from '@/components/shared/avatar-stack'
import { getCountdownLabel, useClientToday } from '@/components/shared/countdown'
import { OccasionIcon } from '@/components/shared/occasion-icon'
import { PaperEdge } from '@/components/shared/paper-edge'
import { ListKicker } from '@/features/lists/components/list-kicker'
import { VisibilityTag } from '@/features/share/components/visibility-tag'
import { getListPeople } from '@/features/lists/my-lists'
import type { MyList } from '@/features/lists/my-lists'
import { buildListPath } from '@/lib/app-paths'
import { fromCalendarDate } from '@/lib/calendar-date'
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
import { edgeRun, shapePop, titleFadeIn, whenUnfolding } from '@/features/lists/list-unfold-motion'

const MAX_VISIBLE_PEOPLE = 4

interface ListCardProps {
  list: MyList
  occasion: OccasionTypeSummaryParsed | null
  isJustCreated: boolean
  isShared: boolean
}

export function ListCard({
  list,
  occasion,
  isJustCreated,
  isShared,
}: ListCardProps): React.JSX.Element {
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
      <p className="relative z-10 flex min-w-0 items-center gap-2 font-mono text-label uppercase">
        <motion.span className="inline-flex shrink-0" {...whenUnfolding(isUnfolding, shapePop)}>
          <OccasionIcon shape={OCCASION_SHAPE_BY_PAPER[paper]} className="size-[22px]" />
        </motion.span>
        <ListKicker occasion={occasion} eventDay={eventDay} trailing={null} className="flex-1" />
        <VisibilityTag visibility={list.visibility} />
      </p>
      <ListCardTitle list={list} isUnfolding={isUnfolding} />
      {isShared ? <ListCardOwner list={list} paper={paper} /> : null}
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
  if (eventDay === null) {
    return (
      <p className="font-hand text-[19px] leading-none font-semibold text-hand-on-paper">
        {t('lists.card.add_date')}
      </p>
    )
  }
  if (today === null) return null
  const label = getCountdownLabel({ eventDay, today, isDueDate })
  if (label === null) return null
  return (
    <p className="font-hand text-[19px] leading-none font-semibold text-hand-on-paper">
      {t(label.id, label.values)}
    </p>
  )
}

interface ListCardOwnerProps {
  list: MyList
  paper: OccasionPaper
}

function ListCardOwner({ list, paper }: ListCardOwnerProps): React.JSX.Element | null {
  const t = useTranslate()
  const owner = getListPeople(list, paper)[0]
  if (list.owner === null || owner === undefined) return null
  return (
    <div className="flex items-center gap-2 text-[13px] font-semibold">
      <AvatarStack people={[owner]} maxVisible={1} label={t('lists.card.owner')} />
      <p>{t('lists.card.for_owner', { name: owner.name })}</p>
    </div>
  )
}
