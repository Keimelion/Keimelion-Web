'use client'

import type { OccasionTypeSummaryParsed } from '@keimelion/sdk/schemas'
import { motion } from 'motion/react'
import Link from 'next/link'
import { ChevronLeftIcon, EditIcon, ShareIcon } from '@/components/icons'
import { AvatarStack } from '@/components/shared/avatar-stack'
import { OccasionIcon } from '@/components/shared/occasion-icon'
import { PageStage, StageTones } from '@/components/shared/page-stage'
import { Button } from '@/components/ui/button'
import { countEditors } from '@/features/collaboration/list-members'
import {
  DescriptionEdit,
  EventDateEdit,
  TitleEdit,
} from '@/features/list-editor/components/list-inline-edits'
import type { EditorList } from '@/features/list-editor/list-editor'
import { ListCountdown } from '@/features/lists/components/list-countdown'
import { OccasionMist } from '@/features/lists/components/occasion-mist'
import { PersonalNote } from '@/features/lists/components/personal-note'
import { OccasionLandscape } from '@/features/lists/components/season-landscape'
import { SiteHeaderVeil } from '@/features/lists/components/site-header-veil'
import { shapePop, titleFadeIn, whenUnfolding } from '@/features/lists/list-unfold-motion'
import { getListPeople } from '@/features/lists/my-lists'
import { OCCASION_SKY_CLASS_NAMES } from '@/features/lists/occasion-sky'
import { AppPaths } from '@/lib/app-paths'
import { readEventDay } from '@/lib/calendar-date'
import { useTranslate } from '@/lib/i18n/use-translate'
import { useShouldReduceMotion } from '@/lib/motion'
import { getOccasionPaper, toKnownOccasionSlug } from '@/lib/occasions/occasion-paper'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'
import { OCCASION_SHAPE_BY_PAPER } from '@/lib/occasions/occasion-shape'
import { EDITOR_STAGE_CLASS_NAME } from './editor-layout'

const MAX_VISIBLE_PEOPLE = 4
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
    <PageStage
      tone={StageTones.CATEGORY}
      colorClassName={OCCASION_SKY_CLASS_NAMES[occasionSlug]}
      className={EDITOR_STAGE_CLASS_NAME}
    >
      <OccasionLandscape occasionSlug={occasionSlug} className="[--landscape-top:1px]" />
      <SiteHeaderVeil occasionSlug={occasionSlug} />
      <header className="relative isolate flex min-w-0 flex-col pt-1.5 min-[761px]:max-w-[490px] min-[1301px]:max-w-[690px]">
        <OccasionMist
          occasionSlug={occasionSlug}
          className="-top-[30px] -bottom-[26px] min-[761px]:-top-[90px] min-[1081px]:-top-[34px] min-[761px]:-right-[120px] min-[761px]:-bottom-[72px] min-[1301px]:-right-[150px]"
        />
        <Link
          href={AppPaths.LISTS}
          className="-ml-1 inline-flex h-11 items-center gap-1.5 self-start rounded-lg pr-2 text-[15px] font-bold underline-offset-4 outline-none hover:underline focus-ring"
        >
          <ChevronLeftIcon className="size-[18px]" />
          {t('lists.overview.title')}
        </Link>
        <div className="flex min-h-8 flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[15px] leading-6 font-semibold min-[761px]:mt-2.5">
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
          className="mt-1 text-[40px] leading-[42px] tracking-[-0.04em] text-balance wrap-anywhere min-[761px]:text-[48px] min-[761px]:leading-[50px] min-[1301px]:text-[62px] min-[1301px]:leading-16"
        >
          <TitleEdit list={list} />
        </motion.h1>
        <div className="mt-2 flex min-h-11 flex-col justify-center gap-1">
          <DescriptionEdit list={list} />
          {list.personalNote === null ? null : <PersonalNote note={list.personalNote} />}
        </div>
        <EditorPeople list={list} paper={paper} itemCount={itemCount} />
      </header>
    </PageStage>
  )
}

interface EditorPeopleProps {
  list: EditorList
  paper: OccasionPaper
  itemCount: number | null
}

function EditorPeople({ list, paper, itemCount }: EditorPeopleProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <div className="flex min-w-0 items-center gap-2.5 min-[761px]:mt-1.5">
      <AvatarStack
        people={getListPeople(list, paper)}
        maxVisible={MAX_VISIBLE_PEOPLE}
        label={t('lists.editor.people')}
      />
      {itemCount === null ? null : (
        <p className="min-w-0 text-[15px] font-semibold">
          {itemCount === 0
            ? t('lists.editor.summary_empty')
            : t('lists.editor.summary', { editors: countEditors(list), items: itemCount })}
        </p>
      )}
    </div>
  )
}
