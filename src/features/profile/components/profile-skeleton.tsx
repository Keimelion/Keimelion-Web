import { Skeleton } from '@/components/ui/skeleton'

const MOBILE_GROUPS = [
  { key: 'account', rowKeys: ['first', 'second', 'third', 'fourth'] },
  { key: 'privacy', rowKeys: ['first', 'second', 'third', 'fourth'] },
] as const
const DESKTOP_NAV_KEYS = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth'] as const
const DESKTOP_CARD_KEYS = ['first', 'second'] as const

interface ProfileSkeletonProps {
  loadingLabel: string
}

export function ProfileSkeleton({ loadingLabel }: ProfileSkeletonProps): React.JSX.Element {
  return (
    <div role="status">
      <span className="sr-only">{loadingLabel}</span>
      <MobileSkeleton />
      <DesktopSkeleton />
    </div>
  )
}

function MobileSkeleton(): React.JSX.Element {
  return (
    <div className="flex flex-col gap-3.5 py-4 lg:hidden">
      <div className="flex items-center gap-3.5 px-1 pt-2">
        <Skeleton className="size-[60px] rounded-pill" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-3.5 w-52" />
        </div>
      </div>
      {MOBILE_GROUPS.map((group) => (
        <div key={group.key} className="rounded-[20px] bg-raised px-4 py-1.5">
          {group.rowKeys.map((rowKey) => (
            <SkeletonRow key={rowKey} />
          ))}
        </div>
      ))}
    </div>
  )
}

function SkeletonRow(): React.JSX.Element {
  return (
    <div className="flex items-center gap-3.5 py-3">
      <Skeleton className="size-9" />
      <div className="flex flex-1 flex-col gap-1.5">
        <Skeleton className="h-3 w-3/5" />
        <Skeleton className="h-2.5 w-[35%]" />
      </div>
    </div>
  )
}

function DesktopSkeleton(): React.JSX.Element {
  return (
    <div className="hidden grid-cols-[260px_minmax(0,1fr)] items-start gap-9 py-8 lg:grid">
      <div className="flex flex-col gap-2">
        <Skeleton className="mb-3 h-9 w-32" />
        {DESKTOP_NAV_KEYS.map((navKey) => (
          <Skeleton key={navKey} className="h-11 w-full" />
        ))}
      </div>
      <div className="flex max-w-[860px] flex-col gap-5">
        {DESKTOP_CARD_KEYS.map((cardKey) => (
          <div key={cardKey} className="flex flex-col gap-4 rounded-card bg-raised px-7 py-[26px]">
            <Skeleton className="h-7 w-48" />
            <div className="grid grid-cols-2 gap-3.5">
              <Skeleton className="h-13" />
              <Skeleton className="h-13" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
