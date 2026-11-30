import { Skeleton } from '@/components/ui/skeleton'
import { ItemsSkeleton } from '@/features/list-editor/components/items-skeleton'

interface ListEditorSkeletonProps {
  loadingLabel: string
}

export function ListEditorSkeleton({ loadingLabel }: ListEditorSkeletonProps): React.JSX.Element {
  return (
    <div role="status" className="flex flex-col gap-3 pt-3 lg:gap-4 lg:pt-7">
      <span className="sr-only">{loadingLabel}</span>
      <Skeleton className="h-10 w-48 self-center rounded-pill lg:self-start" />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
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
