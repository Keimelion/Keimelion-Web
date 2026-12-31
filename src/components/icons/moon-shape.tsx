import { cn } from '@/lib/utils'
import type { ShapeProps } from './shape-props'

export function MoonShape({ className }: ShapeProps): React.JSX.Element {
  return (
    <svg aria-hidden="true" viewBox="0 0 120 120" className={cn('size-6 shrink-0', className)}>
      <path d="M74 18a44 44 0 1 0 30 62A38 38 0 0 1 74 18z" fill="currentColor" />
    </svg>
  )
}
