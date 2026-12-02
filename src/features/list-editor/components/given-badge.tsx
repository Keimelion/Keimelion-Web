import { CheckIcon } from '@/components/icons'
import { cn } from '@/lib/utils'

interface GivenBadgeProps {
  label: string
  className?: string | undefined
}

export function GivenBadge({ label, className }: GivenBadgeProps): React.JSX.Element {
  return (
    <span
      className={cn(
        'inline-flex h-[22px] w-fit shrink-0 items-center gap-1 rounded-pill bg-success px-2 text-[11px] font-bold whitespace-nowrap text-on-success lg:h-6 lg:px-[9px] lg:text-xs',
        className,
      )}
    >
      <CheckIcon className="size-[11px] lg:size-3" />
      {label}
    </span>
  )
}
