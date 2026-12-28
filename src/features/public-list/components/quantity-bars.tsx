'use client'

import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'

const MAX_DRAWN_BARS = 8

interface QuantityBarsProps {
  wanted: number
  remaining: number
  className: string
}

export function QuantityBars({
  wanted,
  remaining,
  className,
}: QuantityBarsProps): React.JSX.Element {
  const t = useTranslate()
  const given = wanted - remaining
  const barCount = Math.min(wanted, MAX_DRAWN_BARS)
  const filledCount = Math.round((given / wanted) * barCount)
  return (
    <p
      role="img"
      aria-label={t('public_list.item.given', { given, wanted })}
      className={cn('flex min-w-0 items-center gap-2', className)}
    >
      <span className="flex min-w-0 gap-[3px]">
        {Array.from({ length: barCount }, (_bar, position) => (
          <span
            key={position}
            className={cn(
              'h-2 w-3.5 min-w-1 shrink rounded-[4px]',
              position < filledCount ? 'bg-success' : 'bg-rule',
            )}
          />
        ))}
      </span>
      <span className="font-mono text-[11px] whitespace-nowrap text-muted-foreground">
        {t('public_list.item.given_short', { given, wanted })}
      </span>
    </p>
  )
}
