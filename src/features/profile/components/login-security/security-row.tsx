import type { LineIconProps } from '@/components/icons'
import { cn } from '@/lib/utils'

interface SecurityRowProps {
  icon: React.ComponentType<LineIconProps>
  label: string
  value: React.ReactNode
  action: React.ReactNode
  hasLongAction?: boolean
}

export function SecurityRow({
  icon: Icon,
  label,
  value,
  action,
  hasLongAction = false,
}: SecurityRowProps): React.JSX.Element {
  return (
    <li
      className={cn(
        'flex items-center gap-4 border-b border-rule py-3.5 last:border-b-0 last:pb-0 lg:grid lg:min-h-[68px] lg:grid-cols-[200px_minmax(0,1fr)_auto] lg:py-4 lg:last:pb-0',
        hasLongAction &&
          'max-lg:flex-col max-lg:items-start max-lg:gap-1 lg:max-xl:grid-cols-[200px_minmax(0,1fr)] lg:max-xl:gap-y-2 lg:max-xl:*:last:col-start-2 lg:max-xl:*:last:justify-self-start',
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 lg:contents">
        <span className="flex items-center gap-2.5 text-[15px] font-bold lg:text-base">
          <Icon className="hidden size-[18px] shrink-0 lg:block" />
          {label}
        </span>
        <span className="text-sm wrap-anywhere text-muted-foreground lg:text-base lg:font-bold lg:text-ink">
          {value}
        </span>
      </div>
      {action}
    </li>
  )
}
