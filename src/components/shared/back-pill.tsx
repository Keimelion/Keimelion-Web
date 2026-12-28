import { ChevronLeftIcon } from '@/components/icons'
import { AppLink } from '@/components/shared/app-link'
import { cn } from '@/lib/utils'

interface BackPillProps {
  href: string
  label: string
  className?: string | undefined
}

export function BackPill({ href, label, className }: BackPillProps): React.JSX.Element {
  return (
    <AppLink
      href={href}
      className={cn(
        'touch-target inline-flex h-9 items-center gap-1.5 rounded-pill bg-raised pr-3.5 pl-2 text-sm font-bold text-ink shadow-card transition-press outline-none hover:bg-surface focus-ring',
        className,
      )}
    >
      <ChevronLeftIcon className="size-3.5" />
      {label}
    </AppLink>
  )
}
