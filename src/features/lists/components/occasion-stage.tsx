import { PageStage, StageTones } from '@/components/shared/page-stage'
import { OccasionMist } from '@/features/lists/components/occasion-mist'
import { OccasionLandscape } from '@/features/lists/components/season-landscape'
import { SiteHeaderVeil } from '@/features/lists/components/site-header-veil'
import { OCCASION_HALO_CLASS_NAMES, OCCASION_SKY_CLASS_NAMES } from '@/features/lists/occasion-sky'
import type { OccasionSlug } from '@/lib/occasions/occasion-paper'
import { cn } from '@/lib/utils'

interface OccasionStageProps {
  occasionSlug: OccasionSlug
  className: string
  children: React.ReactNode
}

export function OccasionStage({
  occasionSlug,
  className,
  children,
}: OccasionStageProps): React.JSX.Element {
  return (
    <PageStage
      tone={StageTones.CATEGORY}
      colorClassName={OCCASION_SKY_CLASS_NAMES[occasionSlug]}
      className={className}
    >
      <OccasionLandscape occasionSlug={occasionSlug} />
      <SiteHeaderVeil occasionSlug={occasionSlug} />
      <header
        data-text-halo=""
        className={cn(
          'relative isolate flex min-w-0 flex-col pt-1.5 min-[761px]:max-w-[490px] min-[761px]:pt-4 min-[1301px]:max-w-[690px]',
          OCCASION_HALO_CLASS_NAMES[occasionSlug],
        )}
      >
        <OccasionMist
          occasionSlug={occasionSlug}
          className="min-[761px]:-inset-y-10 min-[761px]:-right-[60px] min-[761px]:-left-[120px] max-[760px]:hidden min-[1081px]:hidden"
        />
        {children}
      </header>
    </PageStage>
  )
}
