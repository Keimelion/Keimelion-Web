'use client'

import { getStageLook } from '@/features/browse/category-look'
import { cn } from '@/lib/utils'
import { StageTitle } from './stage-title'

interface BrowseStageProps {
  categorySlug: string | null
  search: React.ReactNode
  shelf: React.ReactNode
}

export function BrowseStage({ categorySlug, search, shelf }: BrowseStageProps): React.JSX.Element {
  return (
    <div data-browse-stage="" className="relative pt-3 pb-9 lg:pt-[34px] lg:pb-[72px]">
      <div
        aria-hidden="true"
        className={cn(
          'absolute -top-[600px] bottom-0 left-1/2 w-screen -translate-x-1/2 transition-colors duration-600',
          getStageLook(categorySlug).stageClassName,
        )}
      />
      <div className="relative flex flex-col items-center gap-4 text-center lg:gap-[26px]">
        <StageTitle categorySlug={categorySlug} />
        {search}
      </div>
      {shelf}
    </div>
  )
}
