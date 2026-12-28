'use client'

import type { OccasionTypeSummaryParsed } from '@keimelion/sdk/schemas'
import { AvatarStack } from '@/components/shared/avatar-stack'
import { Countdown } from '@/components/shared/countdown'
import { PaperEdge, PaperEdgeVariants } from '@/components/shared/paper-edge'
import { Progress } from '@/components/shared/progress'
import { PersonalNote } from '@/features/lists/components/personal-note'
import { PublicListRecap } from '@/features/public-list/components/public-list-recap'
import type { PublicList } from '@/features/public-list/public-list'
import type { ReservedProgress } from '@/features/public-list/reserved-progress'
import { useTranslate } from '@/lib/i18n/use-translate'
import {
  getOccasionPaper,
  getPersonPaper,
  OCCASION_PAPER_CLASS_NAMES,
} from '@/lib/occasions/occasion-paper'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'
import { cn } from '@/lib/utils'

interface PublicListAsideProps {
  list: Pick<PublicList, 'title' | 'description' | 'personalNote' | 'eventDate' | 'owner'>
  occasion: OccasionTypeSummaryParsed | null
  progress: ReservedProgress | null
  isHeroPassed: boolean
}

export function PublicListAside({
  list,
  occasion,
  progress,
  isHeroPassed,
}: PublicListAsideProps): React.JSX.Element {
  const t = useTranslate()
  const occasionSlug = occasion?.slug ?? null
  const paper = getOccasionPaper(occasionSlug)
  const eventDate = list.eventDate === null ? null : new Date(list.eventDate)
  return (
    <aside
      aria-label={t('public_list.header.about')}
      className={cn(
        'relative mx-1 -mt-9 flex min-w-0 flex-col gap-2 overflow-hidden rounded-[24px] px-[18px] pt-[18px] pb-8 text-ink shadow-float ring-5 ring-raised dark:shadow-none min-[761px]:-mt-[90px] lg:sticky lg:top-6 lg:mx-0 lg:-mt-[138px] lg:gap-2.5 lg:rounded-[26px] lg:px-[22px] lg:pt-[22px] lg:pb-9',
        OCCASION_PAPER_CLASS_NAMES[paper].paper,
      )}
    >
      <PublicListRecap list={list} occasion={occasion} isShown={isHeroPassed} />
      <Countdown date={eventDate} today={null} occasionKicker={null} aside={null}>
        <ListOwner owner={list.owner} paper={paper} />
      </Countdown>
      {list.description === null ? null : (
        <p className="text-sm leading-5 wrap-anywhere lg:text-[15px] lg:leading-[22px]">
          {list.description}
        </p>
      )}
      {list.personalNote === null ? null : <PersonalNote note={list.personalNote} />}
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
    </aside>
  )
}

interface ListOwnerProps {
  owner: PublicList['owner']
  paper: OccasionPaper
}

function ListOwner({ owner, paper }: ListOwnerProps): React.JSX.Element | null {
  const t = useTranslate()
  if (owner === null) return null
  const { id, username, avatar } = owner
  if (username === null) return null
  return (
    <div className="flex items-center gap-2 text-sm font-semibold">
      <div aria-hidden="true">
        <AvatarStack
          people={[
            {
              id,
              name: username,
              paper: getPersonPaper(id, paper),
              photoUrl: avatar?.urls.sm ?? null,
            },
          ]}
          maxVisible={1}
          label={username}
        />
      </div>
      <p>{t('public_list.header.owner', { name: username })}</p>
    </div>
  )
}
