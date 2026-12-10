'use client'

import type { OccasionTypeSummaryParsed } from '@keimelion/sdk/schemas'
import { AvatarStack } from '@/components/shared/avatar-stack'
import { Countdown } from '@/components/shared/countdown'
import { PaperEdge } from '@/components/shared/paper-edge'
import { Progress } from '@/components/shared/progress'
import type { PublicList } from '@/features/public-list/public-list'
import { fromCalendarDate } from '@/lib/calendar-date'
import { useTranslate } from '@/lib/i18n/use-translate'
import {
  getOccasionPaper,
  getPersonPaper,
  OCCASION_PAPER_CLASS_NAMES,
} from '@/lib/occasions/occasion-paper'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'
import { cn } from '@/lib/utils'

export interface ReservedProgress {
  reserved: number
  total: number
}

interface PublicListHeaderProps {
  list: Pick<PublicList, 'title' | 'description' | 'eventDate' | 'owner'>
  occasion: OccasionTypeSummaryParsed | null
  kicker: string
  progress: ReservedProgress | null
  filters: React.ReactNode
  className: string
}

export function PublicListHeader({
  list,
  occasion,
  kicker,
  progress,
  filters,
  className,
}: PublicListHeaderProps): React.JSX.Element {
  const t = useTranslate()
  const occasionSlug = occasion?.slug ?? null
  const paper = getOccasionPaper(occasionSlug)
  const eventDate = list.eventDate === null ? null : new Date(list.eventDate)
  return (
    <header
      className={cn(
        'relative flex min-w-0 flex-col gap-2 overflow-hidden rounded-[24px] px-[18px] pt-[18px] pb-8 text-ink lg:gap-2.5 lg:rounded-[28px] lg:px-7 lg:pt-7 lg:pb-[42px]',
        OCCASION_PAPER_CLASS_NAMES[paper].paper,
        className,
      )}
    >
      <Countdown
        date={eventDate}
        today={null}
        occasionKicker={kicker}
        aside={eventDate === null ? null : <EventDayAside eventDate={eventDate} />}
      >
        <h1 className="text-[30px] leading-8 wrap-anywhere lg:text-[38px] lg:leading-10">
          {list.title}
        </h1>
      </Countdown>
      <ListOwner owner={list.owner} paper={paper} />
      <OwnersLine description={list.description} eventDate={eventDate} />
      {progress === null ? null : (
        <Progress
          value={progress.reserved}
          max={progress.total}
          label={t('public_list.header.progress_label')}
          valueText={t('public_list.header.progress', {
            reserved: progress.reserved,
            total: progress.total,
          })}
        />
      )}
      {filters}
      <PaperEdge occasionSlug={occasionSlug} />
    </header>
  )
}

interface EventDayAsideProps {
  eventDate: Date
}

function EventDayAside({ eventDate }: EventDayAsideProps): React.JSX.Element {
  const t = useTranslate()
  const eventDay = fromCalendarDate(eventDate).getTime()
  return (
    <p className="shrink-0 text-right font-mono text-label tracking-normal uppercase lg:hidden">
      <span className="block">{t('public_list.header.date_weekday', { date: eventDay })}</span>
      {t('public_list.header.date_day', { date: eventDay })}
    </p>
  )
}

interface OwnersLineProps {
  description: string | null
  eventDate: Date | null
}

function OwnersLine({ description, eventDate }: OwnersLineProps): React.JSX.Element | null {
  const t = useTranslate()
  if (description === null && eventDate === null) return null
  return (
    <p
      className={cn(
        'text-sm leading-5 wrap-anywhere lg:text-[15px] lg:leading-[23px]',
        description === null && 'hidden lg:block',
      )}
    >
      {eventDate === null ? null : (
        <span className="hidden lg:inline">
          {t('public_list.header.date_with_year', {
            date: fromCalendarDate(eventDate).getTime(),
          })}{' '}
        </span>
      )}
      {description}
    </p>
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
    <div className="flex items-center gap-2 text-sm font-semibold lg:text-[15px]">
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
