import { cn } from '@/lib/utils'

interface ProgressProps {
  value: number
  max: number
  label: string
  valueText: string
  isStacked?: boolean
}

const PERCENT = 100

export function Progress({
  value,
  max,
  label,
  valueText,
  isStacked = false,
}: ProgressProps): React.JSX.Element {
  const percentage = max === 0 ? 0 : Math.min(PERCENT, Math.max(0, (value / max) * PERCENT))
  return (
    <div className={cn('flex min-w-0 gap-2', isStacked ? 'flex-col gap-1.5' : 'items-center')}>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={valueText}
        className={cn(
          'h-2 min-w-0 overflow-hidden rounded-[9px] bg-raised/70',
          isStacked ? 'shrink-0' : 'flex-1',
        )}
      >
        <div
          className="h-full rounded-[9px] bg-brand transition-[width] duration-700 ease-soft-out"
          style={{ width: `${String(percentage)}%` }}
        />
      </div>
      <span aria-hidden="true" className="shrink-0 font-mono text-label tracking-normal">
        {valueText}
      </span>
    </div>
  )
}
