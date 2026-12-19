import { cn } from '@/lib/utils'

interface AuthStatusMessageProps {
  message: string | null
  reservesLine: boolean
}

export function AuthStatusMessage({
  message,
  reservesLine,
}: AuthStatusMessageProps): React.JSX.Element {
  return (
    <p role="status" className={cn('text-small font-medium', reservesLine && 'min-h-[18px]')}>
      {message}
    </p>
  )
}
