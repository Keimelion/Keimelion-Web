import { OCCASION_PAPER_CLASS_NAMES } from '@/lib/occasions/occasion-paper'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'
import { cn } from '@/lib/utils'

interface InvitationFrameProps {
  paper: OccasionPaper
  className?: string | undefined
  children: React.ReactNode
}

export function InvitationFrame({
  paper,
  className,
  children,
}: InvitationFrameProps): React.JSX.Element {
  const { rule } = OCCASION_PAPER_CLASS_NAMES[paper]
  return (
    <div className={cn('h-full rounded-[8px] border-[1.5px] p-[3px]', rule)}>
      <div className={cn('flex h-full min-w-0 flex-col rounded-[4px] border', rule, className)}>
        {children}
      </div>
    </div>
  )
}
