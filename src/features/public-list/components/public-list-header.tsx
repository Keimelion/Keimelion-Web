'use client'

import type { OccasionTypeSummaryParsed } from '@keimelion/sdk/schemas'
import { Countdown } from '@/components/shared/countdown'
import { PaperEdge } from '@/components/shared/paper-edge'
import { getOccasionKickerId } from '@/features/public-list/public-list'
import type { PublicList } from '@/features/public-list/public-list'
import { useTranslate } from '@/lib/i18n/use-translate'
import { getOccasionPaper, OCCASION_PAPER_CLASS_NAMES } from '@/lib/occasions/occasion-paper'
import { cn } from '@/lib/utils'

interface PublicListHeaderProps {
  list: Pick<PublicList, 'title' | 'description' | 'eventDate'>
  occasion: OccasionTypeSummaryParsed | null
  giftCount: number
}

export function PublicListHeader({
  list,
  occasion,
  giftCount,
}: PublicListHeaderProps): React.JSX.Element {
  const t = useTranslate()
  const occasionSlug = occasion?.slug ?? null
  return (
    <header
      className={cn(
        'relative flex min-w-0 flex-col gap-2 overflow-hidden rounded-[24px] px-[18px] pt-[18px] pb-8 text-ink lg:rounded-[26px] lg:px-[26px] lg:pt-[22px] lg:pb-[38px]',
        OCCASION_PAPER_CLASS_NAMES[getOccasionPaper(occasionSlug)].paper,
      )}
    >
      <Countdown
        date={list.eventDate === null ? null : new Date(list.eventDate)}
        today={null}
        occasionKicker={t(getOccasionKickerId(occasionSlug))}
      >
        <h2 className="text-[30px] leading-8 wrap-anywhere lg:text-[42px] lg:leading-[44px]">
          {list.title}
        </h2>
      </Countdown>
      {list.description === null ? null : (
        <p className="text-sm leading-5 wrap-anywhere">{list.description}</p>
      )}
      <p className="font-mono text-label tracking-normal">
        {t('public_list.header.gift_count', { count: giftCount })}
      </p>
      <PaperEdge occasionSlug={occasionSlug} />
    </header>
  )
}
