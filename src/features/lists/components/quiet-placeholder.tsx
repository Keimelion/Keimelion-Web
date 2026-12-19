import { InvitationFrame } from '@/features/collaboration/components/invitation-tile'
import { OCCASION_PAPER_CLASS_NAMES } from '@/lib/occasions/occasion-paper'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'
import { cn } from '@/lib/utils'

export const QUIET_ICON_CLASS_NAME = 'size-3.5 lg:size-[18px]'

interface QuietPlaceholderProps {
  paper: OccasionPaper
  icon: React.ReactNode
  title: string
  body: string
}

export function QuietPlaceholder({
  paper,
  icon,
  title,
  body,
}: QuietPlaceholderProps): React.JSX.Element {
  return (
    <div className="quiet-hatch flex items-center gap-3 rounded-[18px] border-2 border-rule px-3.5 py-3 lg:gap-6 lg:rounded-[24px] lg:px-[26px] lg:py-[18px]">
      <QuietCard paper={paper} icon={icon} />
      <div className="flex min-w-0 flex-col gap-1">
        <h3 className="text-base leading-5 lg:text-xl">{title}</h3>
        <p className="text-[13px] leading-[18px] text-muted-foreground lg:text-[15px] lg:leading-[22px]">
          {body}
        </p>
      </div>
    </div>
  )
}

interface QuietCardProps {
  paper: OccasionPaper
  icon: React.ReactNode
}

function QuietCard({ paper, icon }: QuietCardProps): React.JSX.Element {
  const { paper: paperClassName, tint } = OCCASION_PAPER_CLASS_NAMES[paper]
  return (
    <div aria-hidden="true" className="relative shrink-0 lg:h-24 lg:w-[150px]">
      <span
        className={cn(
          'absolute top-2 right-0 bottom-0 left-2.5 hidden rotate-4 rounded-[12px] opacity-55 lg:block',
          paperClassName,
        )}
      />
      <div className="relative h-[38px] w-[54px] -rotate-4 rounded-[10px] bg-raised lg:h-[86px] lg:w-[138px] lg:-rotate-3">
        <InvitationFrame paper={paper} className="items-center justify-center gap-1">
          <span className={tint}>{icon}</span>
          <span
            className={cn('hidden h-1.5 w-[70px] rounded-pill opacity-50 lg:block', paperClassName)}
          />
          <span
            className={cn('h-1 w-6 rounded-pill opacity-50 lg:h-1.5 lg:w-[46px]', paperClassName)}
          />
        </InvitationFrame>
      </div>
    </div>
  )
}
