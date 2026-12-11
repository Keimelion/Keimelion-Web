import { Skeleton } from '@/components/ui/skeleton'

const NAV_KEYS = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth'] as const
const CARD_KEYS = ['first', 'second'] as const

interface ProfileSkeletonProps {
  loadingLabel: string
}

export function ProfileSkeleton({ loadingLabel }: ProfileSkeletonProps): React.JSX.Element {
  return (
    <div role="status">
      <span className="sr-only">{loadingLabel}</span>
      <SectionsSkeleton />
    </div>
  )
}

function SectionsSkeleton(): React.JSX.Element {
  return (
    <div className="flex flex-col gap-4 py-4 lg:grid lg:grid-cols-[260px_minmax(0,1fr)] lg:items-start lg:gap-9 lg:py-8">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-9 w-32 lg:mb-3" />
        {NAV_KEYS.map((navKey) => (
          <Skeleton key={navKey} className="hidden h-11 w-full lg:block" />
        ))}
      </div>
      <div className="flex flex-col gap-5">
        {CARD_KEYS.map((cardKey) => (
          <div
            key={cardKey}
            className="flex flex-col gap-4 rounded-card bg-raised px-5 py-[22px] lg:px-7 lg:py-[26px]"
          >
            <Skeleton className="h-7 w-48" />
            <div className="grid gap-3.5 lg:grid-cols-2">
              <Skeleton className="h-13" />
              <Skeleton className="h-13" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
