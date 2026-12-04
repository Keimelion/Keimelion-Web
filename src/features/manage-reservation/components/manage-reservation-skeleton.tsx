import { Skeleton } from '@/components/ui/skeleton'

export function ManageReservationSkeleton(): React.JSX.Element {
  return (
    <div aria-hidden="true" className="flex flex-col items-center gap-4">
      <Skeleton className="h-7 w-40 rounded-pill" />
      <Skeleton className="size-[90px] rounded-thumb" />
      <Skeleton className="h-[30px] w-3/4 rounded-pill" />
      <Skeleton className="h-4 w-1/2 rounded-pill" />
      <Skeleton className="h-[92px] w-full rounded-card" />
      <Skeleton className="h-12 w-full rounded-pill" />
      <Skeleton className="h-12 w-full rounded-pill" />
    </div>
  )
}
