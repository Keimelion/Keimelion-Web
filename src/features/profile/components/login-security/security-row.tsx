import type { LineIconProps } from '@/components/icons'
import { Button } from '@/components/ui/button'

interface SecurityRowProps {
  icon: React.ComponentType<LineIconProps>
  label: string
  value: React.ReactNode
  actionLabel: React.ReactNode
  onAction: (() => void) | null
}

export function SecurityRow({
  icon: Icon,
  label,
  value,
  actionLabel,
  onAction,
}: SecurityRowProps): React.JSX.Element {
  return (
    <li className="flex items-center gap-4 border-b border-rule py-3.5 last:border-b-0 last:pb-0 lg:grid lg:min-h-[68px] lg:grid-cols-[200px_minmax(0,1fr)_auto] lg:py-4 lg:last:pb-0">
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 lg:contents">
        <span className="flex items-center gap-2.5 text-[15px] font-bold lg:text-base">
          <Icon className="hidden size-[18px] shrink-0 lg:block" />
          {label}
        </span>
        <span className="text-sm wrap-anywhere text-muted-foreground lg:text-base lg:font-bold lg:text-ink">
          {value}
        </span>
      </div>
      {onAction === null ? null : (
        <Button
          variant="ghost"
          size="sm"
          className="shrink-0 max-lg:-mr-3.5 max-lg:text-brand max-lg:shadow-none"
          onClick={onAction}
        >
          <span>{actionLabel}</span>
        </Button>
      )}
    </li>
  )
}
