import { Skeleton } from '@/components/ui/skeleton'

const FIELD_KEYS = ['first', 'second', 'third'] as const

interface ProfileFormSkeletonProps {
  loadingLabel: string
}

export function ProfileFormSkeleton({ loadingLabel }: ProfileFormSkeletonProps): React.JSX.Element {
  return (
    <div role="status" className="flex flex-col gap-3.5">
      <span className="sr-only">{loadingLabel}</span>
      {FIELD_KEYS.map((fieldKey) => (
        <div key={fieldKey} className="flex flex-col gap-1.5">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-13 rounded-field" />
        </div>
      ))}
      <Skeleton className="h-12 rounded-pill" />
    </div>
  )
}
