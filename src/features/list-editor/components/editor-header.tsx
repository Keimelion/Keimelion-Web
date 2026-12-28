'use client'

import type { OccasionTypeSummaryParsed } from '@keimelion/sdk/schemas'
import { motion } from 'motion/react'
import { EditIcon, ShareIcon } from '@/components/icons'
import { BackPill } from '@/components/shared/back-pill'
import { OccasionIcon } from '@/components/shared/occasion-icon'
import { Button } from '@/components/ui/button'
import { EDITOR_STAGE_CLASS_NAME } from '@/features/list-editor/components/editor-layout'
import { EditorPeople } from '@/features/list-editor/components/editor-people'
import {
  DescriptionEdit,
  EventDateEdit,
  TitleEdit,
} from '@/features/list-editor/components/list-inline-edits'
import type { EditorList } from '@/features/list-editor/list-editor'
import { ListCountdown } from '@/features/lists/components/list-countdown'
import { OccasionStage } from '@/features/lists/components/occasion-stage'
import {
  STAGE_DETAILS_CLASS_NAME,
  STAGE_TITLE_CLASS_NAME,
} from '@/features/lists/components/occasion-stage-styles'
import { PersonalNote } from '@/features/lists/components/personal-note'
import { shapePop, titleFadeIn, whenUnfolding } from '@/features/lists/list-unfold-motion'
import { AppPaths } from '@/lib/app-paths'
import { readEventDay } from '@/lib/calendar-date'
import { useTranslate } from '@/lib/i18n/use-translate'
import { useShouldReduceMotion } from '@/lib/motion'
import { getOccasionPaper, toKnownOccasionSlug } from '@/lib/occasions/occasion-paper'
import { OCCASION_SHAPE_BY_PAPER } from '@/lib/occasions/occasion-shape'
import { cn } from '@/lib/utils'

const NO_OCCASION = ''

interface EditorHeaderProps {
  list: EditorList
  occasion: OccasionTypeSummaryParsed | null
  itemCount: number | null
  isUnfolding: boolean
  hasShareButton: boolean
  onEdit: () => void
  onShare: () => void
}

export function EditorHeader({
  list,
  occasion,
  itemCount,
  isUnfolding,
  hasShareButton,
  onEdit,
  onShare,
}: EditorHeaderProps): React.JSX.Element {
  const t = useTranslate()
  const shouldReduceMotion = useShouldReduceMotion()
  const isPlaying = isUnfolding && !shouldReduceMotion
  const occasionSlug = toKnownOccasionSlug(occasion?.slug ?? NO_OCCASION)
  const paper = getOccasionPaper(occasionSlug)
  return (
    <OccasionStage occasionSlug={occasionSlug} className={EDITOR_STAGE_CLASS_NAME}>
      <BackPill
        href={AppPaths.LISTS}
        label={t('lists.overview.title')}
        className="my-1 self-start"
      />
      <div className={cn(STAGE_DETAILS_CLASS_NAME, 'min-[761px]:mt-2.5')}>
        <motion.span className="inline-flex shrink-0" {...whenUnfolding(isPlaying, shapePop)}>
          <OccasionIcon shape={OCCASION_SHAPE_BY_PAPER[paper]} className="size-[22px]" />
        </motion.span>
        {occasion === null ? null : (
          <>
            <span>{occasion.label}</span>
            <span aria-hidden="true">{t('common.separator').trim()}</span>
          </>
        )}
        <EventDateEdit list={list} />
        <ListCountdown
          eventDay={readEventDay(list.eventDate)}
          isDueDate={false}
          className="text-[26px] leading-[30px] font-bold"
        />
        <div className="flex items-center gap-2 max-[760px]:absolute max-[760px]:top-1.5 max-[760px]:right-0">
          {hasShareButton ? (
            <Button
              variant="light"
              size="icon-sm"
              className="size-11 text-hand-on-paper lg:hidden [&_svg]:size-5"
              onClick={onShare}
            >
              <ShareIcon />
              <span className="sr-only">{t('share.open')}</span>
            </Button>
          ) : null}
          <Button
            variant="light"
            size="icon-sm"
            className="size-11 text-hand-on-paper hover:scale-108 hover:-rotate-12 [&_svg]:size-5"
            onClick={onEdit}
          >
            <EditIcon />
            <span className="sr-only">{t('lists.editor.edit_details')}</span>
          </Button>
        </div>
      </div>
      <motion.h1
        {...whenUnfolding(isPlaying, titleFadeIn)}
        className={cn(STAGE_TITLE_CLASS_NAME, 'mt-1')}
      >
        <TitleEdit list={list} />
      </motion.h1>
      <div className="mt-2 flex min-h-11 flex-col justify-center gap-1">
        <DescriptionEdit list={list} />
        {list.personalNote === null ? null : <PersonalNote note={list.personalNote} />}
      </div>
      <EditorPeople list={list} paper={paper} itemCount={itemCount} />
    </OccasionStage>
  )
}
