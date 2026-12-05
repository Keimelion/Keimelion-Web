import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { InvitationsLayouts } from './invitations-layout'
import type { InvitationsLayout } from './invitations-layout'

interface InvitationsSkeletonProps {
  layout: InvitationsLayout
  loadingLabel: string
}

export function InvitationsSkeleton({
  layout,
  loadingLabel,
}: InvitationsSkeletonProps): React.JSX.Element {
  const isSection = layout === InvitationsLayouts.SECTION
  return (
    <div role="status" className="flex flex-col gap-3">
      <span className="sr-only">{loadingLabel}</span>
      <div
        className={cn(
          'flex gap-3 p-4',
          isSection
            ? 'items-center rounded-[18px] bg-surface p-3.5'
            : 'flex-col rounded-card bg-raised',
        )}
      >
        <div className="flex flex-1 items-center gap-3">
          <Skeleton
            className={cn(
              'shrink-0',
              isSection ? 'size-12 rounded-[14px]' : 'size-[52px] rounded-thumb',
            )}
          />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
        <div className="flex gap-2">
          <Skeleton className={cn('h-9 rounded-pill', isSection ? 'w-20' : 'flex-1')} />
          <Skeleton className={cn('h-9 rounded-pill', isSection ? 'w-20' : 'flex-1')} />
        </div>
      </div>
    </div>
  )
}
