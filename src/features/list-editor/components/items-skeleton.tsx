import { Skeleton } from '@/components/ui/skeleton'

const SKELETON_ROW_KEYS = ['first', 'second', 'third', 'fourth', 'fifth'] as const

export function ItemsSkeleton(): React.JSX.Element {
  return (
    <div className="flex flex-col gap-2 lg:gap-4">
      <Skeleton className="mb-1.5 h-32 rounded-[28px] min-[761px]:h-[84px] lg:mb-0" />
      {SKELETON_ROW_KEYS.map((rowKey) => (
        <div key={rowKey} className="flex items-center gap-3 rounded-[20px] bg-raised px-3 py-2.5">
          <Skeleton className="size-16 rounded-[14px] lg:size-14" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-3.5 w-4/5 rounded-xl" />
            <Skeleton className="h-3 w-1/2 rounded-xl" />
          </div>
        </div>
      ))}
    </div>
  )
}
