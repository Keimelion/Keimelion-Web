'use client'

import { PageStage, StageTones } from '@/components/shared/page-stage'
import { HeaderInvitation } from '@/features/lists/components/header-invitation'
import { ListsGreeting } from '@/features/lists/components/lists-greeting'
import { SeasonLandscape } from '@/features/lists/components/season-landscape'
import { usePendingInvitation } from '@/features/lists/hooks/use-pending-invitation'
import { useSeason } from '@/features/lists/hooks/use-season'
import { Seasons } from '@/features/lists/season'
import type { Season } from '@/features/lists/season'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'

const SKY_CLASS_NAMES: Readonly<Record<Season, string>> = {
  [Seasons.WINTER]: 'bg-sky-winter',
  [Seasons.SPRING]: 'bg-sky-spring',
  [Seasons.SUMMER]: 'bg-sky-summer',
  [Seasons.AUTUMN]: 'bg-sky-autumn',
}

interface ListsStageProps {
  serverSeason: Season
}

export function ListsStage({ serverSeason }: ListsStageProps): React.JSX.Element {
  const t = useTranslate()
  const season = useSeason(serverSeason)
  const invitation = usePendingInvitation()
  const isLetterShown = invitation.invite !== null
  return (
    <PageStage
      tone={StageTones.CATEGORY}
      colorClassName={SKY_CLASS_NAMES[season]}
      className="pb-[62px] min-[761px]:pb-32 lg:px-12"
    >
      <SeasonLandscape
        season={season}
        isMainGroupVisible={invitation.isSettled && !isLetterShown}
      />
      <header
        className={cn(
          'pointer-events-none relative flex flex-col gap-[18px] pt-2.5 *:pointer-events-auto min-[761px]:min-h-[255px] min-[761px]:flex-row min-[761px]:items-center min-[761px]:justify-between min-[761px]:gap-5 min-[1081px]:gap-10 min-[761px]:pt-1 min-[761px]:pb-[34px]',
          isLetterShown ? 'pb-[26px]' : 'pb-[124px]',
        )}
      >
        <div className="shrink-0">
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
