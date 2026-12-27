import { cn } from '@/lib/utils'

export const StageTones = {
  CATEGORY: 'category',
  PAPER: 'paper',
} as const

export type StageTone = (typeof StageTones)[keyof typeof StageTones]

interface PageStageProps {
  tone: StageTone
  colorClassName: string
  className?: string | undefined
  children: React.ReactNode
}

export function PageStage({
  tone,
  colorClassName,
  className,
  children,
}: PageStageProps): React.JSX.Element {
  return (
    <div data-page-stage={tone} className={cn('relative', className)}>
      <div
        aria-hidden="true"
        className={cn(
          'absolute -top-[600px] bottom-0 left-1/2 w-screen -translate-x-1/2 transition-colors duration-600',
          colorClassName,
        )}
      />
      {children}
    </div>
  )
}
