import { FeedbackIcon } from '@/components/icons'
import { cn } from '@/lib/utils'

interface AuthAlertProps {
  className?: string
  children: React.ReactNode
}

export function AuthAlert({ className, children }: AuthAlertProps): React.JSX.Element | null {
  if (children === undefined || children === null) return null
  return (
    <p
      role="alert"
      className={cn(
        'flex gap-[11px] rounded-[18px] bg-brand-soft px-4 py-[13px] text-[15px] leading-[21px] text-on-brand-soft',
        className,
      )}
    >
      <FeedbackIcon className="mt-px" />
      <span className="min-w-0 wrap-anywhere">{children}</span>
    </p>
  )
}
