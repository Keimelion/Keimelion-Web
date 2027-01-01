import { cn } from '@/lib/utils'

interface SecurityRowProps {
  icon: React.ReactNode
  label: string
  value: React.ReactNode
  hint?: string | null
  action: React.ReactNode
  hasLongAction?: boolean
  isHighlighted?: boolean
}

export function SecurityRow({
  icon,
  label,
  value,
  hint = null,
  action,
  hasLongAction = false,
  isHighlighted = false,
}: SecurityRowProps): React.JSX.Element {
  return (
    <li
      data-highlighted={isHighlighted || undefined}
      className={cn(
        'flex items-center gap-4 border-b border-rule py-3.5 has-[+[data-highlighted]]:border-transparent last:border-b-0 last:pb-0 lg:grid lg:min-h-[68px] lg:grid-cols-[200px_minmax(0,1fr)_auto] lg:py-4 lg:last:pb-0',
        hasLongAction &&
          'max-lg:flex-col max-lg:items-start max-lg:gap-1 lg:max-xl:grid-cols-[200px_minmax(0,1fr)] lg:max-xl:gap-y-2 lg:max-xl:*:last:col-start-2 lg:max-xl:*:last:justify-self-start',
        isHighlighted &&
          '-mx-3.5 rounded-[18px] bg-surface px-3.5 last:pb-3.5 max-lg:flex-col max-lg:items-stretch max-lg:gap-3 lg:last:pb-4',
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 lg:contents">
        <span className="flex items-center gap-2.5 text-[15px] font-bold lg:text-base">
          {icon}
          {label}
        </span>
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="text-sm wrap-anywhere text-muted-foreground lg:text-base lg:font-bold lg:text-ink">
            {value}
          </span>
          {hint === null ? null : <span className="text-small text-muted-foreground">{hint}</span>}
        </span>
      </div>
      {action}
    </li>
  )
}
