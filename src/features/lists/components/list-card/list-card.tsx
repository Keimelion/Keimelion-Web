'use client'

import type { OccasionTypeSummaryParsed } from '@keimelion/sdk/schemas'
import { motion } from 'motion/react'
import Link from 'next/link'
import { CalendarIcon } from '@/components/icons'
import { AvatarStack, AvatarStackSizes } from '@/components/shared/avatar-stack'
import { OccasionIcon } from '@/components/shared/occasion-icon'
import { ThumbSizes } from '@/components/shared/thumb'
import { PaperEdge, PaperEdgeVariants } from '@/components/shared/paper-edge'
import { ListCountdown } from '@/features/lists/components/list-countdown'
import { ListKicker } from '@/features/lists/components/list-kicker'
import type { EditorItem } from '@/features/list-editor/list-editor'
import { ItemThumb } from '@/features/public-list/components/item-thumb'
import { VisibilityTag, VisibilityTagVariants } from '@/features/share/components/visibility-tag'
import { getListPeople } from '@/features/lists/my-lists'
import type { MyList } from '@/features/lists/my-lists'
import { buildListPath } from '@/lib/app-paths'
import { readEventDay } from '@/lib/calendar-date'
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
const MAX_VISIBLE_GIFTS = 3

interface ListCardProps {
  list: MyList
  occasion: OccasionTypeSummaryParsed | null
  isJustCreated: boolean
  isShared: boolean
  gifts: readonly EditorItem[] | null
}

export function ListCard({
  list,
  occasion,
  isJustCreated,
  isShared,
  gifts,
}: ListCardProps): React.JSX.Element {
  const shouldReduceMotion = useShouldReduceMotion()
  const isUnfolding = isJustCreated && !shouldReduceMotion
  return (
    <motion.li
      {...whenUnfolding(isUnfolding, unfold)}
      className="relative isolate flex min-w-0 flex-col overflow-hidden rounded-card bg-raised text-ink shadow-card"
    >
      <ListCardHeader
        list={list}
        occasion={occasion}
        isUnfolding={isUnfolding}
        isShared={isShared}
      />
      <ListCardBody list={list} occasion={occasion} gifts={gifts} />
    </motion.li>
  )
}

interface ListCardHeaderProps {
  list: MyList
  occasion: OccasionTypeSummaryParsed | null
  isUnfolding: boolean
  isShared: boolean
}

function ListCardHeader({
  list,
  occasion,
  isUnfolding,
  isShared,
}: ListCardHeaderProps): React.JSX.Element {
  const occasionSlug = occasion?.slug ?? null
  const paper = getOccasionPaper(occasionSlug)
  const eventDay = readEventDay(list.eventDate)
  return (
    <div className={cn('flex grow flex-col', OCCASION_PAPER_CLASS_NAMES[paper].paper)}>
      <div className="flex min-w-0 grow flex-col gap-1.5 px-5 pt-[18px] pb-4">
        <ListCardKicker list={list} occasion={occasion} isUnfolding={isUnfolding} />
        <ListCardTitle list={list} isUnfolding={isUnfolding} />
        {isShared ? <ListCardOwner list={list} paper={paper} /> : null}
        <ListCardCountdown eventDay={eventDay} isDueDate={occasionSlug === OccasionSlugs.BIRTH} />
      </div>
      <motion.span {...whenUnfolding(isUnfolding, edgeRun)} className="relative block h-3.5">
        <PaperEdge occasionSlug={occasionSlug} variant={PaperEdgeVariants.BITES} />
      </motion.span>
    </div>
  )
}

interface ListCardKickerProps {
  list: MyList
  occasion: OccasionTypeSummaryParsed | null
  isUnfolding: boolean
}

function ListCardKicker({ list, occasion, isUnfolding }: ListCardKickerProps): React.JSX.Element {
  const shape = OCCASION_SHAPE_BY_PAPER[getOccasionPaper(occasion?.slug ?? null)]
  return (
    <div className="flex min-w-0 items-center gap-2">
      <motion.span className="inline-flex shrink-0" {...whenUnfolding(isUnfolding, shapePop)}>
        <OccasionIcon shape={shape} className="size-[18px]" />
      </motion.span>
      <p className="min-w-0 flex-1 truncate font-mono text-label uppercase">
        <ListKicker occasion={occasion} eventDay={readEventDay(list.eventDate)} trailing={null} />
      </p>
      <VisibilityTag visibility={list.visibility} variant={VisibilityTagVariants.CARD} />
    </div>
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
      className="text-[26px] leading-[30px] wrap-anywhere"
    >
      <Link
        href={buildListPath(list.id)}
        className="outline-none after:absolute after:inset-0 after:z-10 after:rounded-card focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-focus"
      >
        {list.title}
      </Link>
    </motion.h3>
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
    <div className="flex min-w-0 items-center gap-1.5 text-sm leading-6 font-semibold">
      <AvatarStack
        people={[owner]}
        maxVisible={1}
        label={t('lists.card.owner')}
        size={AvatarStackSizes.XS}
      />
      <p className="min-w-0 truncate">{t('lists.card.for_owner', { name: owner.name })}</p>
    </div>
  )
}

interface ListCardCountdownProps {
  eventDay: Date | null
  isDueDate: boolean
}

function ListCardCountdown({ eventDay, isDueDate }: ListCardCountdownProps): React.JSX.Element {
  const t = useTranslate()
  if (eventDay === null) {
    return (
      <p className="flex items-center gap-[5px] text-[13px] leading-6 font-bold">
        <CalendarIcon className="size-3.5" />
        {t('lists.card.add_date')}
      </p>
    )
  }
  return (
    <ListCountdown eventDay={eventDay} isDueDate={isDueDate} className="text-[21px] leading-6" />
  )
}

interface ListCardBodyProps {
  list: MyList
  occasion: OccasionTypeSummaryParsed | null
  gifts: readonly EditorItem[] | null
}

function ListCardBody({ list, occasion, gifts }: ListCardBodyProps): React.JSX.Element {
  const t = useTranslate()
  const paper = getOccasionPaper(occasion?.slug ?? null)
  return (
    <div className="flex min-h-16 items-center gap-3 px-5 pt-3.5 pb-4">
      {gifts === null ? null : <ListCardGifts gifts={gifts} />}
      <div className="ml-auto">
        <AvatarStack
          people={getListPeople(list, paper)}
          maxVisible={MAX_VISIBLE_PEOPLE}
          label={t('lists.card.people')}
          size={AvatarStackSizes.SM}
        />
      </div>
    </div>
  )
}

interface ListCardGiftsProps {
  gifts: readonly EditorItem[]
}

function ListCardGifts({ gifts }: ListCardGiftsProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1">
      {gifts.length === 0 ? null : (
        <div aria-hidden="true" className="flex gap-1">
          {gifts.slice(0, MAX_VISIBLE_GIFTS).map((gift) => (
            <ItemThumb key={gift.id} listItem={gift} size={ThumbSizes.XS} />
          ))}
        </div>
      )}
      <p className="font-mono text-label font-normal tracking-normal whitespace-nowrap text-muted-foreground">
        {t('lists.card.gift_count', { count: gifts.length })}
      </p>
    </div>
  )
}
