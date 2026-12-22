'use client'

import type { OccasionTypeSummaryParsed } from '@keimelion/sdk/schemas'
import { AvatarStack } from '@/components/shared/avatar-stack'
import { Countdown } from '@/components/shared/countdown'
import { OccasionIcon } from '@/components/shared/occasion-icon'
import { PaperEdge, PaperEdgeVariants } from '@/components/shared/paper-edge'
import { Progress } from '@/components/shared/progress'
import { CreatorBlock } from '@/features/inspiration/components/creator-block'
import type { PublicList } from '@/features/public-list/public-list'
import type { ReservedProgress } from '@/features/public-list/reserved-progress'
import { fromCalendarDate } from '@/lib/calendar-date'
import { useTranslate } from '@/lib/i18n/use-translate'
import {
  getOccasionPaper,
  getPersonPaper,
  OCCASION_PAPER_CLASS_NAMES,
} from '@/lib/occasions/occasion-paper'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'
import { OCCASION_SHAPE_BY_PAPER } from '@/lib/occasions/occasion-shape'
import { cn } from '@/lib/utils'

interface PublicListHeaderProps {
  list: Pick<PublicList, 'title' | 'description' | 'personalNote' | 'eventDate' | 'owner'>
  occasion: OccasionTypeSummaryParsed | null
  kicker: string
  progress: ReservedProgress | null
  className: string
}

export function PublicListHeader({
  list,
  occasion,
  kicker,
  progress,
  className,
}: PublicListHeaderProps): React.JSX.Element {
  const t = useTranslate()
  const occasionSlug = occasion?.slug ?? null
  const paper = getOccasionPaper(occasionSlug)
  const eventDate = list.eventDate === null ? null : new Date(list.eventDate)
  const labelParts = [
    occasion?.label ?? null,
    eventDate === null
      ? null
      : t('public_list.header.date_long', { date: fromCalendarDate(eventDate).getTime() }),
  ].filter((part) => part !== null)
  return (
    <header
      className={cn(
        'relative flex min-w-0 flex-col gap-2 overflow-hidden rounded-[24px] px-[18px] pt-[18px] pb-8 text-ink lg:gap-2.5 lg:rounded-[26px] lg:px-[22px] lg:pt-[22px] lg:pb-9',
        OCCASION_PAPER_CLASS_NAMES[paper].paper,
        className,
      )}
    >
      {labelParts.length === 0 ? null : (
        <p className="flex items-center gap-2 font-mono text-label uppercase">
          <OccasionIcon shape={OCCASION_SHAPE_BY_PAPER[paper]} className="size-4 shrink-0" />
          {labelParts.join(t('common.separator'))}
        </p>
      )}
      <Countdown date={eventDate} today={null} occasionKicker={kicker} aside={null}>
        <h1 className="text-[30px] leading-8 wrap-anywhere lg:text-[38px] lg:leading-10">
          {list.title}
        </h1>
        {list.personalNote === null ? <ListOwner owner={list.owner} paper={paper} /> : null}
      </Countdown>
      {list.description === null ? null : (
        <p className="text-sm leading-5 wrap-anywhere lg:text-[15px] lg:leading-[22px]">
          {list.description}
        </p>
      )}
      {list.personalNote === null ? null : (
        <CreatorBlock
          creator={list.owner}
          personalNote={list.personalNote}
          paper={paper}
          className="bg-raised"
        />
      )}
      {progress === null ? null : (
        <Progress
          isStacked
          value={progress.share}
          max={progress.total}
          label={t('public_list.header.progress_label')}
          valueText={t('public_list.header.progress', {
            reserved: progress.reserved,
            total: progress.total,
          })}
        />
      )}
      <PaperEdge occasionSlug={occasionSlug} variant={PaperEdgeVariants.BITES} />
    </header>
  )
}

interface ListOwnerProps {
  owner: PublicList['owner']
  paper: OccasionPaper
}

function ListOwner({ owner, paper }: ListOwnerProps): React.JSX.Element | null {
  const t = useTranslate()
  if (owner === null) return null
  const { id, username } = owner
  if (username === null) return null
  return (
    <div className="flex items-center gap-2 text-sm font-semibold">
      <div aria-hidden="true">
        <AvatarStack
          people={[{ id, name: username, paper: getPersonPaper(id, paper) }]}
          maxVisible={1}
          label={username}
        />
      </div>
      <p>{t('public_list.header.owner', { name: username })}</p>
    </div>
  )
}
