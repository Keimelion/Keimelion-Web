'use client'

import type { OccasionTypeSummaryParsed } from '@keimelion/sdk/schemas'
import { motion } from 'motion/react'
import { OccasionIcon } from '@/components/shared/occasion-icon'
import { PaperEdge } from '@/components/shared/paper-edge'
import { Tag, TagTones } from '@/components/shared/tag'
import { CreatorBlock } from '@/features/inspiration/components/creator-block'
import type { InspirationCreator } from '@/features/inspiration/inspiration'
import { ListKicker } from '@/features/lists/components/list-kicker'
import { fromCalendarDate } from '@/lib/calendar-date'
import { useTranslate } from '@/lib/i18n/use-translate'
import { flip } from '@/lib/motion'
import { getOccasionPaper, OCCASION_PAPER_CLASS_NAMES } from '@/lib/occasions/occasion-paper'
import { OCCASION_SHAPE_BY_PAPER } from '@/lib/occasions/occasion-shape'
import { cn } from '@/lib/utils'

interface ListHeaderPreviewProps {
  title: string
  occasion: OccasionTypeSummaryParsed | null
  eventDate: Date | null
  description: string
  personalNote: string
  owner: InspirationCreator
  isPrivate: boolean
}

export function ListHeaderPreview({
  title,
  occasion,
  eventDate,
  description,
  personalNote,
  owner,
  isPrivate,
}: ListHeaderPreviewProps): React.JSX.Element {
  const t = useTranslate()
  const occasionSlug = occasion?.slug ?? null
  const paper = getOccasionPaper(occasionSlug)
  const trimmedTitle = title.trim()
  const trimmedDescription = description.trim()
  const trimmedNote = personalNote.trim()
  return (
    <div className="flex min-w-0 flex-col gap-2.5">
      <p className="hidden font-mono text-label text-muted-foreground uppercase lg:block">
        {t('lists.form.preview_label')}
      </p>
      <div
        className={cn(
          'relative flex min-w-0 flex-col gap-1.5 overflow-hidden rounded-[22px] px-4 pt-3.5 pb-[30px] text-ink transition-colors lg:gap-2.5 lg:rounded-[26px] lg:px-[22px] lg:pt-[22px] lg:pb-10',
          OCCASION_PAPER_CLASS_NAMES[paper].paper,
        )}
      >
        <div className="flex min-w-0 items-start justify-between gap-3">
          <p className="min-w-0 font-mono text-label uppercase">
            <ListKicker
              occasion={occasion}
              eventDay={eventDate === null ? null : fromCalendarDate(eventDate)}
              trailing={null}
              className="block whitespace-normal"
            />
          </p>
          <motion.span key={paper} {...flip} className="inline-flex shrink-0">
            <OccasionIcon shape={OCCASION_SHAPE_BY_PAPER[paper]} className="size-7 lg:size-9" />
          </motion.span>
        </div>
        <p className="font-display text-2xl leading-[26px] font-extrabold tracking-[-0.035em] wrap-anywhere lg:text-[32px] lg:leading-[34px]">
          {trimmedTitle === '' ? t('lists.form.preview_title_placeholder') : trimmedTitle}
        </p>
        {trimmedDescription === '' ? null : (
          <p className="hidden text-sm leading-5 wrap-anywhere lg:block">{trimmedDescription}</p>
        )}
        {trimmedNote === '' ? null : (
          <CreatorBlock
            creator={owner}
            personalNote={trimmedNote}
            paper={paper}
            className="hidden bg-raised lg:flex"
          />
        )}
        {isPrivate ? (
          <Tag tone={TagTones.NEUTRAL} className="w-fit bg-raised text-ink">
            {t('lists.form.private')}
          </Tag>
        ) : null}
        <PaperEdge occasionSlug={occasionSlug} />
      </div>
      <p className="hidden text-[13px] leading-[19px] text-muted-foreground lg:block">
        {t('lists.form.preview_hint')}
      </p>
    </div>
  )
}
