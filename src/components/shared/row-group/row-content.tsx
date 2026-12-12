import { ArrowUpRight } from 'lucide-react'
import { ChevronRightIcon } from '@/components/icons'
import type { LineIconProps } from '@/components/icons'
import { cn } from '@/lib/utils'

export const RowIndicators = {
  OPEN_HERE: 'open-here',
  GO_TO_PAGE: 'go-to-page',
} as const

type RowIndicator = (typeof RowIndicators)[keyof typeof RowIndicators]

export interface RowContentProps {
  icon: React.ComponentType<LineIconProps>
  label: string
  detail: React.ReactNode
  trailing: React.ReactNode
  isDanger: boolean
}

interface RowContentWithIndicatorProps extends RowContentProps {
  indicator: RowIndicator
}

export function RowContent({
  icon: Icon,
  label,
  detail,
  trailing,
  isDanger,
  indicator,
}: RowContentWithIndicatorProps): React.JSX.Element {
  return (
    <>
      <span
        className={cn(
          'flex size-9 shrink-0 items-center justify-center rounded-xl',
          isDanger ? 'bg-brand-soft text-danger' : 'bg-surface text-ink',
        )}
      >
        <Icon className="size-[18px]" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className={cn('text-[15px] font-bold', isDanger ? 'text-danger' : 'text-ink')}>
          {label}
        </span>
        {detail === null ? null : (
          <span className="text-[13px] text-muted-foreground empty:hidden">{detail}</span>
        )}
      </span>
      {trailing === null ? null : <span className="text-sm text-muted-foreground">{trailing}</span>}
      {indicator === RowIndicators.GO_TO_PAGE ? (
        <ArrowUpRight aria-hidden="true" className="size-4 shrink-0 text-rule-strong" />
      ) : (
        <ChevronRightIcon className="size-4 shrink-0 text-rule-strong" />
      )}
    </>
  )
}
