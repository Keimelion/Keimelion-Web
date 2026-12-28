import { AppLink } from '@/components/shared/app-link'
import { BackPill } from '@/components/shared/back-pill'
import { cn } from '@/lib/utils'

export interface BreadcrumbLink {
  href: string
  label: string
}

interface BreadcrumbProps {
  label: string
  links: readonly BreadcrumbLink[]
  currentLabel: string
  className?: string | undefined
}

export function Breadcrumb({
  label,
  links,
  currentLabel,
  className,
}: BreadcrumbProps): React.JSX.Element {
  const [parentLink, ...otherLinks] = links
  return (
    <nav aria-label={label} className={cn('min-w-0', className)}>
      <ol className="flex min-w-0 items-center gap-2 text-sm">
        {parentLink === undefined ? null : (
          <li className="shrink-0">
            <BackPill href={parentLink.href} label={parentLink.label} />
          </li>
        )}
        {otherLinks.map((link) => (
          <li key={link.href} className="flex shrink-0 items-center gap-2">
            <span aria-hidden="true">/</span>
            <AppLink
              href={link.href}
              className="touch-target rounded-sm font-semibold underline-offset-4 outline-none hover:underline focus-ring"
            >
              {link.label}
            </AppLink>
          </li>
        ))}
        <li aria-current="page" className="flex min-w-0 items-center gap-2 font-medium">
          <span aria-hidden="true">/</span>
          <span className="truncate">{currentLabel}</span>
        </li>
      </ol>
    </nav>
  )
}
