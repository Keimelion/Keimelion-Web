'use client'

import { PageStage, StageTones } from '@/components/shared/page-stage'
import { getStageLook } from '@/features/browse/category-look'
import { StageTitle } from './stage-title'

interface BrowseStageProps {
  categorySlug: string | null
  search: React.ReactNode
  shelf: React.ReactNode
}

export function BrowseStage({ categorySlug, search, shelf }: BrowseStageProps): React.JSX.Element {
  return (
    <PageStage
      tone={StageTones.CATEGORY}
      colorClassName={getStageLook(categorySlug).stageClassName}
      className="pt-3 pb-9 lg:pt-[34px] lg:pb-[72px]"
    >
      <div className="relative flex flex-col items-center gap-4 text-center lg:gap-[26px]">
        <StageTitle categorySlug={categorySlug} />
        {search}
      </div>
      {shelf}
    </PageStage>
  )
}
