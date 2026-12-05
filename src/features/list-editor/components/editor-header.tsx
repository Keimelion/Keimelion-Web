'use client'

import type { OccasionTypeSummaryParsed } from '@keimelion/sdk/schemas'
import { motion } from 'motion/react'
import { AvatarStack } from '@/components/shared/avatar-stack'
import { getCountdownLabel, useClientToday } from '@/components/shared/countdown'
import { OccasionIcon } from '@/components/shared/occasion-icon'
import { PaperEdge } from '@/components/shared/paper-edge'
import { Tag, TagTones } from '@/components/shared/tag'
import { EditorRoles } from '@/features/list-editor/list-editor'
import type { EditorList, EditorRole } from '@/features/list-editor/list-editor'
import { countEditors } from '@/features/collaboration/list-members'
import { ListKicker } from '@/features/lists/components/list-kicker'
import { edgeRun, shapePop, titleFadeIn, whenUnfolding } from '@/features/lists/list-unfold-motion'
import { getListPeople } from '@/features/lists/my-lists'
import { VisibilityTag } from '@/features/share/components/visibility-tag'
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

const MAX_VISIBLE_PEOPLE = 4

interface EditorHeaderProps {
  list: EditorList
  occasion: OccasionTypeSummaryParsed | null
  role: EditorRole
  itemCount: number | null
  isUnfolding: boolean
}

export function EditorHeader({
  list,
  occasion,
  role,
  itemCount,
  isUnfolding,
}: EditorHeaderProps): React.JSX.Element {
  const t = useTranslate()
  const shouldReduceMotion = useShouldReduceMotion()
  const isPlaying = isUnfolding && !shouldReduceMotion
  const occasionSlug = occasion?.slug ?? null
  const paper = getOccasionPaper(occasionSlug)
  const eventDay = list.eventDate === null ? null : fromCalendarDate(new Date(list.eventDate))
  return (
    <motion.header
      {...whenUnfolding(isPlaying, unfold)}
      className={cn(
        'relative flex min-w-0 flex-col gap-1.5 overflow-hidden rounded-[24px] px-[18px] pt-4 pb-8 text-ink lg:rounded-[26px] lg:px-[26px] lg:pt-[22px] lg:pb-[38px]',
        OCCASION_PAPER_CLASS_NAMES[paper].paper,
      )}
    >
      <div className="flex min-w-0 items-start justify-between gap-3">
        <p className="flex min-w-0 items-start gap-2 font-mono text-label uppercase">
          <motion.span className="inline-flex shrink-0" {...whenUnfolding(isPlaying, shapePop)}>
            <OccasionIcon shape={OCCASION_SHAPE_BY_PAPER[paper]} className="size-[18px]" />
          </motion.span>
          <EditorKicker
            occasion={occasion}
            eventDay={eventDay}
            isDueDate={occasionSlug === OccasionSlugs.BIRTH}
          />
        </p>
        <Tag tone={TagTones.NEUTRAL} className="shrink-0 bg-raised text-ink">
          {t(role === EditorRoles.OWNER ? 'lists.editor.role_owner' : 'lists.editor.role_editor')}
        </Tag>
      </div>
      <motion.h1
        {...whenUnfolding(isPlaying, titleFadeIn)}
        className="text-[30px] leading-8 wrap-anywhere lg:text-[42px] lg:leading-[44px]"
      >
        {list.title}
      </motion.h1>
      <ListTags list={list} />
      <EditorPeople list={list} paper={paper} itemCount={itemCount} />
      <motion.span
        {...whenUnfolding(isPlaying, edgeRun)}
        className="absolute inset-x-0 bottom-0 h-[18px]"
      >
        <PaperEdge occasionSlug={occasionSlug} />
      </motion.span>
    </motion.header>
  )
}

interface EditorKickerProps {
  occasion: OccasionTypeSummaryParsed | null
  eventDay: Date | null
  isDueDate: boolean
}

function EditorKicker({ occasion, eventDay, isDueDate }: EditorKickerProps): React.JSX.Element {
  const t = useTranslate()
  const today = useClientToday(null)
  const countdown =
    eventDay === null || today === null || isDueDate
      ? null
      : getCountdownLabel({ eventDay, today, isDueDate })
  return (
    <ListKicker
      occasion={occasion}
      eventDay={eventDay}
      trailing={countdown === null ? null : t(countdown.id, countdown.values)}
      className="whitespace-normal"
    />
  )
}

interface ListTagsProps {
  list: EditorList
}

function ListTags({ list }: ListTagsProps): React.JSX.Element | null {
  if (list.tags.length === 0) return null
  return (
    <ul className="flex flex-wrap gap-1.5">
      {list.tags.map((tag) => (
        <li key={tag.id}>
          <Tag tone={TagTones.NEUTRAL} className="bg-raised text-ink">
            {tag.name}
          </Tag>
        </li>
      ))}
    </ul>
  )
}

interface EditorPeopleProps {
  list: EditorList
  paper: OccasionPaper
  itemCount: number | null
}

function EditorPeople({ list, paper, itemCount }: EditorPeopleProps): React.JSX.Element {
  const t = useTranslate()
  const people = getListPeople(list, paper)
  return (
    <div className="mt-1 flex min-w-0 items-center gap-2">
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <AvatarStack
          people={people}
          maxVisible={MAX_VISIBLE_PEOPLE}
          label={t('lists.editor.people')}
        />
        {itemCount === null ? null : (
          <p className="min-w-0 text-[13px] font-semibold">
            {t('lists.editor.summary', { editors: countEditors(list), items: itemCount })}
          </p>
        )}
      </div>
      <VisibilityTag visibility={list.visibility} />
    </div>
  )
}
