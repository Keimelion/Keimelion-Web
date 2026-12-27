import { cn } from '@/lib/utils'

interface ObjectFrameProps {
  className?: string | undefined
  children: React.ReactNode
}

export function ObjectFrame({ className, children }: ObjectFrameProps): React.JSX.Element {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 120"
      className={cn('shrink-0 overflow-visible', className)}
    >
      {children}
    </svg>
  )
}
