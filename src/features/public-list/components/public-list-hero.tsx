'use client'

import type { OccasionTypeSummaryParsed } from '@keimelion/sdk/schemas'
import { CountdownKicker } from '@/components/shared/countdown'
import { OccasionStage } from '@/features/lists/components/occasion-stage'
import {
  STAGE_DETAILS_CLASS_NAME,
  STAGE_TITLE_CLASS_NAME,
} from '@/features/lists/components/occasion-stage-styles'
import { ListDetailsLine } from '@/features/public-list/components/list-details-line'
import { translateListKicker } from '@/features/public-list/public-list'
import type { PublicList } from '@/features/public-list/public-list'
import { useTranslate } from '@/lib/i18n/use-translate'
import { toKnownOccasionSlug } from '@/lib/occasions/occasion-paper'
import { cn } from '@/lib/utils'

const NO_OCCASION = ''

interface PublicListHeroProps {
  list: Pick<PublicList, 'title' | 'eventDate'>
  occasion: OccasionTypeSummaryParsed | null
  titleRef: React.RefObject<HTMLHeadingElement | null>
}

export function PublicListHero({
  list,
  occasion,
  titleRef,
}: PublicListHeroProps): React.JSX.Element {
  const t = useTranslate()
  const occasionSlug = toKnownOccasionSlug(occasion?.slug ?? NO_OCCASION)
  const eventDate = list.eventDate === null ? null : new Date(list.eventDate)
  return (
    <OccasionStage
      occasionSlug={occasionSlug}
      className="pb-[208px] [--landscape-top:0px] min-[761px]:min-h-[380px] min-[761px]:pb-[110px] lg:pb-[158px] xl:px-12"
    >
      <ListDetailsLine
        occasion={occasion}
        eventDate={list.eventDate}
        dateLabelId="public_list.header.date_with_year"
        className={cn(STAGE_DETAILS_CLASS_NAME, '[&_svg]:size-[22px] [&_svg]:shrink-0')}
      />
      <CountdownKicker
        date={eventDate}
        today={null}
        occasionKicker={translateListKicker({ isInspiration: false, occasion }, t)}
        className="text-[29px] leading-8 font-bold min-[761px]:text-[34px] min-[761px]:leading-[38px] lg:text-[34px]"
      />
      <h1 ref={titleRef} className={STAGE_TITLE_CLASS_NAME}>
        {list.title}
      </h1>
    </OccasionStage>
  )
}
