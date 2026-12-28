import { PageStage, StageTones } from '@/components/shared/page-stage'
import { Skeleton } from '@/components/ui/skeleton'
import {
  EDITOR_COLUMNS_CLASS_NAME,
  EDITOR_STAGE_CLASS_NAME,
} from '@/features/list-editor/components/editor-layout'
import { ItemsSkeleton } from '@/features/list-editor/components/items-skeleton'

interface ListEditorSkeletonProps {
  loadingLabel: string
}

export function ListEditorSkeleton({ loadingLabel }: ListEditorSkeletonProps): React.JSX.Element {
  return (
    <div role="status" className="flex min-w-0 flex-col">
      <span className="sr-only">{loadingLabel}</span>
      <PageStage
        tone={StageTones.CATEGORY}
        colorClassName="bg-rule"
        className={EDITOR_STAGE_CLASS_NAME}
      >
        <div className="relative flex flex-col gap-3 pt-2.5 min-[761px]:pt-5">
          <Skeleton className="h-9 w-28 rounded-pill" />
          <Skeleton className="h-6 w-64 rounded-pill min-[761px]:mt-3" />
          <Skeleton className="h-11 w-80 max-w-full min-[1301px]:h-14 min-[1301px]:w-[560px]" />
          <Skeleton className="h-8 w-52 rounded-pill" />
          <Skeleton className="h-8 w-56 rounded-pill" />
        </div>
      </PageStage>
      <div className={EDITOR_COLUMNS_CLASS_NAME}>
        <div className="flex min-w-0 flex-col gap-3.5 lg:gap-4">
          <ItemsSkeleton />
        </div>
        <Skeleton className="hidden h-[494px] rounded-[28px] lg:block" />
      </div>
    </div>
  )
}
