import { Skeleton } from '@/components/ui/skeleton'
import { ItemsSkeleton } from '@/features/list-editor/components/items-skeleton'

interface ListEditorSkeletonProps {
  loadingLabel: string
}

export function ListEditorSkeleton({ loadingLabel }: ListEditorSkeletonProps): React.JSX.Element {
  return (
    <div role="status" className="flex flex-col gap-3 pt-3 lg:gap-[18px] lg:pt-8 xl:px-12">
      <span className="sr-only">{loadingLabel}</span>
      <Skeleton className="h-9 w-48 rounded-pill" />
      <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex flex-col gap-3 lg:gap-4">
          <Skeleton className="h-[140px] w-full rounded-[24px] lg:h-[170px]" />
          <Skeleton className="h-12 w-full rounded-field lg:h-[52px]" />
          <ItemsSkeleton />
        </div>
        <Skeleton className="hidden h-80 rounded-card lg:block" />
      </div>
    </div>
  )
}
