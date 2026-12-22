'use client'

import type { OccasionTypeSummaryParsed } from '@keimelion/sdk/schemas'
import { motion } from 'motion/react'
import { EditIcon } from '@/components/icons'
import { AvatarStack, AvatarStackSizes } from '@/components/shared/avatar-stack'
import { getCountdownLabel, useClientToday } from '@/components/shared/countdown'
import { OccasionIcon } from '@/components/shared/occasion-icon'
import { PaperEdge, PaperEdgeVariants } from '@/components/shared/paper-edge'
import { Tag, TagTones } from '@/components/shared/tag'
import { Button } from '@/components/ui/button'
import { CreatorBlock } from '@/features/inspiration/components/creator-block'
import { EditorRoles } from '@/features/list-editor/list-editor'
import type { EditorList, EditorRole } from '@/features/list-editor/list-editor'
import { countEditors } from '@/features/collaboration/list-members'
import { edgeRun, shapePop, titleFadeIn, whenUnfolding } from '@/features/lists/list-unfold-motion'
import { getListPeople } from '@/features/lists/my-lists'
import {
  DescriptionEdit,
  EventDateEdit,
  TitleEdit,
} from '@/features/list-editor/components/list-inline-edits'
import { VisibilityTag } from '@/features/share/components/visibility-tag'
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

const MAX_VISIBLE_PEOPLE = 4

interface EditorHeaderProps {
  list: EditorList
  occasion: OccasionTypeSummaryParsed | null
  role: EditorRole
  itemCount: number | null
  isUnfolding: boolean
  onEdit: () => void
}

export function EditorHeader({
  list,
  occasion,
  role,
  itemCount,
  isUnfolding,
  onEdit,
}: EditorHeaderProps): React.JSX.Element {
  const t = useTranslate()
  const shouldReduceMotion = useShouldReduceMotion()
  const isPlaying = isUnfolding && !shouldReduceMotion
  const occasionSlug = occasion?.slug ?? null
  const paper = getOccasionPaper(occasionSlug)
  const eventDay = readEventDay(list.eventDate)
  return (
    <motion.header
      {...whenUnfolding(isPlaying, unfold)}
      className={cn(
        'relative flex min-w-0 flex-col gap-1.5 overflow-hidden lg:gap-2 rounded-[24px] px-[18px] pt-4 pb-8 text-ink lg:rounded-[26px] lg:px-[26px] lg:pt-[22px] lg:pb-10',
        OCCASION_PAPER_CLASS_NAMES[paper].paper,
      )}
    >
      <div className="flex min-w-0 items-start justify-between gap-3">
        <div className="flex min-h-10 min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1 font-mono text-label leading-none uppercase">
          <motion.span
            className="mr-0.5 inline-flex shrink-0"
            {...whenUnfolding(isPlaying, shapePop)}
          >
            <OccasionIcon shape={OCCASION_SHAPE_BY_PAPER[paper]} className="size-[18px]" />
          </motion.span>
          <EditorKicker
            list={list}
            occasion={occasion}
            eventDay={eventDay}
            isDueDate={occasionSlug === OccasionSlugs.BIRTH}
          />
          <RoleTag role={role} className="ml-1 lg:hidden" />
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <RoleTag role={role} className="hidden lg:inline-flex" />
          <Button variant="light" size="icon-sm" className="lg:size-[34px]" onClick={onEdit}>
            <EditIcon />
            <span className="sr-only">{t('lists.editor.edit_details')}</span>
          </Button>
        </div>
      </div>
      <motion.h1
        {...whenUnfolding(isPlaying, titleFadeIn)}
        className="text-[30px] leading-8 wrap-anywhere lg:text-[44px] lg:leading-[48px]"
      >
        <TitleEdit list={list} />
      </motion.h1>
      <DescriptionEdit list={list} />
      {list.personalNote === null ? null : (
        <CreatorBlock
          creator={list.owner}
          personalNote={list.personalNote}
          paper={paper}
          className="bg-raised"
        />
      )}
      <ListTags list={list} />
      <EditorPeople list={list} paper={paper} itemCount={itemCount} />
      <motion.span
        {...whenUnfolding(isPlaying, edgeRun)}
        className="absolute inset-x-0 bottom-0 h-3.5"
      >
        <PaperEdge occasionSlug={occasionSlug} variant={PaperEdgeVariants.BITES} />
      </motion.span>
    </motion.header>
  )
}

interface RoleTagProps {
  role: EditorRole
  className: string
}

function RoleTag({ role, className }: RoleTagProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <Tag
      tone={TagTones.NEUTRAL}
      className={cn('h-7 bg-raised px-[11px] text-xs leading-7 text-ink normal-case', className)}
    >
      {t(role === EditorRoles.OWNER ? 'lists.editor.role_owner' : 'lists.editor.role_editor')}
    </Tag>
  )
}

interface EditorKickerProps {
  list: EditorList
  occasion: OccasionTypeSummaryParsed | null
  eventDay: Date | null
  isDueDate: boolean
}

function EditorKicker({
  list,
  occasion,
  eventDay,
  isDueDate,
}: EditorKickerProps): React.JSX.Element {
  const t = useTranslate()
  const today = useClientToday(null)
  const countdown =
    eventDay === null || today === null || isDueDate
      ? null
      : getCountdownLabel({ eventDay, today, isDueDate })
  const separator = <span aria-hidden="true">{t('common.separator').trim()}</span>
  return (
    <>
      {occasion === null ? null : (
        <>
          <span>{occasion.label}</span>
          {separator}
        </>
      )}
      <EventDateEdit list={list} />
      {countdown === null ? null : (
        <>
          {separator}
          <span>{t(countdown.id, countdown.values)}</span>
        </>
      )}
    </>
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
          size={AvatarStackSizes.SM}
        />
        {itemCount === null ? null : (
          <p className="min-w-0 text-sm">
            {itemCount === 0
              ? t('lists.editor.summary_empty')
              : t('lists.editor.summary', { editors: countEditors(list), items: itemCount })}
          </p>
        )}
      </div>
      <VisibilityTag visibility={list.visibility} />
    </div>
  )
}
