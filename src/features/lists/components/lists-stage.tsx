'use client'

import { PageStage, StageTones } from '@/components/shared/page-stage'
import { HeaderInvitation } from '@/features/lists/components/header-invitation'
import { ListsGreeting } from '@/features/lists/components/lists-greeting'
import { OccasionMist } from '@/features/lists/components/occasion-mist'
import { OccasionLandscape, SeasonLandscape } from '@/features/lists/components/season-landscape'
import { SiteHeaderVeil } from '@/features/lists/components/site-header-veil'
import { useFirstVisitStore } from '@/features/lists/first-visit-store'
import { usePendingInvitation } from '@/features/lists/hooks/use-pending-invitation'
import { useSeason } from '@/features/lists/hooks/use-season'
import { OCCASION_SKY_CLASS_NAMES } from '@/features/lists/occasion-sky'
import type { Season } from '@/features/lists/season'
import { SKY_CLASS_NAMES } from '@/features/lists/season-sky'
import { useTranslate } from '@/lib/i18n/use-translate'
import { toKnownOccasionSlug } from '@/lib/occasions/occasion-paper'
import { cn } from '@/lib/utils'

interface ListsStageProps {
  serverSeason: Season
}

export function ListsStage({ serverSeason }: ListsStageProps): React.JSX.Element {
  const t = useTranslate()
  const season = useSeason(serverSeason)
  const invitation = usePendingInvitation()
  const isLetterShown = invitation.invite !== null
  const pickedOccasion = useFirstVisitStore(({ occasionSlug }) => occasionSlug)
  const occasionSlug =
    pickedOccasion === null || isLetterShown ? null : toKnownOccasionSlug(pickedOccasion)
  return (
    <PageStage
      tone={StageTones.CATEGORY}
      colorClassName={
        occasionSlug === null ? SKY_CLASS_NAMES[season] : OCCASION_SKY_CLASS_NAMES[occasionSlug]
      }
      className="pb-[62px] min-[761px]:pb-32 lg:px-12"
    >
      {occasionSlug === null ? (
        <SeasonLandscape
          season={season}
          isMainGroupVisible={invitation.isSettled && !isLetterShown}
        />
      ) : (
        <>
          <OccasionLandscape occasionSlug={occasionSlug} />
          <SiteHeaderVeil occasionSlug={occasionSlug} />
        </>
      )}
      <header
        className={cn(
          'pointer-events-none relative flex flex-col gap-[18px] pt-2.5 *:pointer-events-auto min-[761px]:min-h-[255px] min-[761px]:flex-row min-[761px]:items-center min-[761px]:justify-between min-[761px]:gap-5 min-[1081px]:gap-10 min-[761px]:pt-1 min-[761px]:pb-[34px]',
          isLetterShown ? 'pb-[26px]' : 'pb-[124px]',
        )}
      >
        <div className="relative isolate shrink-0">
          {occasionSlug === null ? null : <OccasionMist occasionSlug={occasionSlug} />}
          <ListsGreeting />
          <h1 className="text-[50px] leading-[52px] tracking-[-0.04em] whitespace-nowrap min-[761px]:text-[64px] min-[761px]:leading-[68px] min-[1081px]:text-[80px] min-[1081px]:leading-[84px]">
            {t('lists.overview.title')}
          </h1>
        </div>
        <HeaderInvitation invitation={invitation} />
      </header>
    </PageStage>
  )
}
