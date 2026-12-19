import { Skeleton } from '@/components/ui/skeleton'
import { MyReservationsLayouts } from '@/features/my-reservations/my-reservations'
import type { MyReservationsLayout } from '@/features/my-reservations/my-reservations'
import { cn } from '@/lib/utils'

const SKELETON_GROUPS = [
  { groupKey: 'first', rowKeys: ['first', 'second'] },
  { groupKey: 'second', rowKeys: ['first'] },
] as const

interface MyReservationsSkeletonProps {
  layout: MyReservationsLayout
  loadingLabel: string
}

export function MyReservationsSkeleton({
  layout,
  loadingLabel,
}: MyReservationsSkeletonProps): React.JSX.Element {
  const isSection = layout === MyReservationsLayouts.SECTION
  return (
    <div
      role="status"
      className={cn('grid gap-4', isSection && 'items-start gap-5 lg:grid-cols-2')}
    >
      <span className="sr-only">{loadingLabel}</span>
      {SKELETON_GROUPS.map(({ groupKey, rowKeys }) => (
        <div key={groupKey} className="flex flex-col gap-2">
          <Skeleton className="h-5 w-40" />
          {rowKeys.map((rowKey) => (
            <div
              key={rowKey}
              className="flex items-center gap-3 rounded-[18px] bg-raised py-2.5 pr-3 pl-2.5"
            >
              <Skeleton className="size-[52px] rounded-[12px]" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
              <Skeleton className="h-9 w-16 rounded-pill" />
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}
