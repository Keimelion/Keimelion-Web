'use client'

import { PaperEdge, PaperEdgeVariants } from '@/components/shared/paper-edge'
import { CreatorAvatar } from '@/features/inspiration/components/creator-avatar'
import { PersonalNote } from '@/features/inspiration/components/personal-note'
import { StartListButton } from '@/features/inspiration/components/start-list-button'
import type { StartListAction } from '@/features/inspiration/components/start-list-button'
import type { InspirationCreator, InspirationOccasion } from '@/features/inspiration/inspiration'
import { PublicListRecap } from '@/features/public-list/components/public-list-recap'
import type { PublicList } from '@/features/public-list/public-list'
import { useTranslate } from '@/lib/i18n/use-translate'
import { getOccasionPaper, OCCASION_PAPER_CLASS_NAMES } from '@/lib/occasions/occasion-paper'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'
import { cn } from '@/lib/utils'

interface InspirationAsideProps {
  list: Pick<PublicList, 'title' | 'creator' | 'personalNote'>
  occasion: InspirationOccasion | null
  summary: string
  action: StartListAction
  isHeroPassed: boolean
}

export function InspirationAside({
  list,
  occasion,
  summary,
  action,
  isHeroPassed,
}: InspirationAsideProps): React.JSX.Element {
  const t = useTranslate()
  const occasionSlug = occasion?.slug ?? null
  const paper = getOccasionPaper(occasionSlug)
  return (
    <aside
      aria-label={t('public_list.header.about')}
      className={cn(
        'relative mx-1 -mt-9 flex min-w-0 flex-col gap-3.5 overflow-hidden rounded-[24px] px-[18px] pt-[18px] pb-8 text-ink shadow-float ring-5 ring-raised dark:shadow-none min-[761px]:-mt-[90px] lg:sticky lg:top-6 lg:mx-0 lg:-mt-[138px] lg:rounded-[26px] lg:px-[22px] lg:pt-[22px] lg:pb-9',
        OCCASION_PAPER_CLASS_NAMES[paper].paper,
      )}
    >
      <PublicListRecap
        list={{ title: list.title, eventDate: null }}
        occasion={occasion}
        isShown={isHeroPassed}
        className="-mb-3.5"
      />
      <ListCreator creator={list.creator} paper={paper} />
      {list.personalNote === null ? null : (
        <PersonalNote
          note={list.personalNote}
          className="text-[25px] leading-7 font-bold lg:text-[26px] lg:leading-[29px]"
        />
      )}
      <StartListButton action={action} className="mt-1 max-[760px]:hidden" />
      <p className="text-sm">{summary}</p>
      <PaperEdge occasionSlug={occasionSlug} variant={PaperEdgeVariants.BITES} />
    </aside>
  )
}

interface ListCreatorProps {
  creator: InspirationCreator
  paper: OccasionPaper
}

function ListCreator({ creator, paper }: ListCreatorProps): React.JSX.Element | null {
  const t = useTranslate()
  const username = creator?.username ?? null
  if (creator === null || username === null) return null
  return (
    <div className="flex min-w-0 items-center gap-3">
      <CreatorAvatar
        creator={creator}
        name={username}
        backgroundPaper={paper}
        className="size-13"
        initialClassName="text-[21px]"
      />
      <p className="flex min-w-0 flex-col text-sm leading-[19px]">
        {t('inspiration.list.imagined_by')}{' '}
        <span className="font-display text-[22px] leading-[26px] font-extrabold tracking-[-0.02em] wrap-anywhere">
          {username}
        </span>
      </p>
    </div>
  )
}
