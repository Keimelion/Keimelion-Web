'use client'

import { PageStage, StageTones } from '@/components/shared/page-stage'
import { HeaderInvitation } from '@/features/lists/components/header-invitation'
import { ListsGreeting } from '@/features/lists/components/lists-greeting'
import { SeasonLandscape } from '@/features/lists/components/season-landscape'
import { useFirstVisitStore } from '@/features/lists/first-visit-store'
import { usePendingInvitation } from '@/features/lists/hooks/use-pending-invitation'
import { useSeason } from '@/features/lists/hooks/use-season'
import { OCCASION_MIST_CLASS_NAMES, OCCASION_SKY_CLASS_NAMES } from '@/features/lists/occasion-sky'
import type { Season } from '@/features/lists/season'
import { SKY_CLASS_NAMES } from '@/features/lists/season-sky'
import { useTranslate } from '@/lib/i18n/use-translate'
import { toKnownOccasionSlug } from '@/lib/occasions/occasion-paper'
import type { OccasionSlug } from '@/lib/occasions/occasion-paper'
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
      <SeasonLandscape
        season={season}
        occasionSlug={occasionSlug}
        isMainGroupVisible={invitation.isSettled && !isLetterShown}
      />
      {occasionSlug === null ? null : <SiteHeaderVeil occasionSlug={occasionSlug} />}
      <header
        className={cn(
          'pointer-events-none relative flex flex-col gap-[18px] pt-2.5 *:pointer-events-auto min-[761px]:min-h-[255px] min-[761px]:flex-row min-[761px]:items-center min-[761px]:justify-between min-[761px]:gap-5 min-[1081px]:gap-10 min-[761px]:pt-1 min-[761px]:pb-[34px]',
          isLetterShown ? 'pb-[26px]' : 'pb-[124px]',
        )}
      >
        <div className="relative isolate shrink-0">
          {occasionSlug === null ? null : <TitleMist occasionSlug={occasionSlug} />}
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

interface OccasionBackdropProps {
  occasionSlug: OccasionSlug
}

function TitleMist({ occasionSlug }: OccasionBackdropProps): React.JSX.Element {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute -inset-y-10 -right-[70px] -left-[90px] -z-10 bg-[radial-gradient(closest-side,color-mix(in_srgb,currentColor_var(--mist-strength),transparent)_var(--mist-core),transparent)] [--mist-core:50%] [--mist-strength:80%] min-[761px]:max-[1080px]:[--mist-core:65%] min-[761px]:max-[1080px]:[--mist-strength:100%] transition-opacity duration-400 min-[761px]:-inset-y-[60px] min-[761px]:-right-[150px] min-[761px]:-left-[190px] starting:opacity-0',
        OCCASION_MIST_CLASS_NAMES[occasionSlug],
      )}
    />
  )
}

function SiteHeaderVeil({ occasionSlug }: OccasionBackdropProps): React.JSX.Element {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute -top-[90px] left-1/2 h-[100px] w-[360px] -translate-x-1/2 mask-[radial-gradient(closest-side,black_60%,transparent)] max-[760px]:hidden lg:-left-24 lg:w-[760px] lg:translate-x-0',
        OCCASION_SKY_CLASS_NAMES[occasionSlug],
      )}
    />
  )
}
