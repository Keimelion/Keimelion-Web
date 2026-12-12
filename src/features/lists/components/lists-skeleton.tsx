import { Skeleton } from '@/components/ui/skeleton'

const SKELETON_CARD_KEYS = ['first', 'second', 'third'] as const
const SKELETON_THUMB_KEYS = ['first', 'second', 'third'] as const

interface ListsSkeletonProps {
  loadingLabel: string
}

export function ListsSkeleton({ loadingLabel }: ListsSkeletonProps): React.JSX.Element {
  return (
    <div
      role="status"
      className="-mx-4 flex gap-3 overflow-hidden px-4 pt-1 pb-3 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-5 lg:p-0"
    >
      <span className="sr-only">{loadingLabel}</span>
      {SKELETON_CARD_KEYS.map((cardKey) => (
        <ListCardSkeleton key={cardKey} />
      ))}
    </div>
  )
}

function ListCardSkeleton(): React.JSX.Element {
  return (
    <div className="w-[82%] max-w-[320px] shrink-0 overflow-hidden rounded-[24px] bg-raised shadow-card lg:w-auto lg:max-w-none">
      <div className="flex flex-col gap-1.5 bg-rule px-5 pt-[18px] pb-[30px]">
        <div className="flex h-7 items-center justify-between gap-2">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-7 w-20 rounded-pill" />
        </div>
        <Skeleton className="h-[30px] w-52 max-w-full" />
        <div className="flex h-6 items-center">
          <Skeleton className="h-4 w-24" />
        </div>
      </div>
      <div className="flex items-center gap-2.5 px-5 pt-3.5 pb-4">
        <div className="flex gap-1">
          {SKELETON_THUMB_KEYS.map((thumbKey) => (
            <Skeleton key={thumbKey} className="size-[34px] rounded-[10px]" />
          ))}
        </div>
        <Skeleton className="h-3 w-16" />
        <Skeleton className="ml-auto size-7 rounded-pill" />
      </div>
    </div>
  )
}
