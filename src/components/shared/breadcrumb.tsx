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
  icon: React.ReactNode
  className?: string | undefined
}

export function Breadcrumb({ label, links, icon, className }: BreadcrumbProps): React.JSX.Element {
  const [parentLink, ...otherLinks] = links
  return (
    <nav aria-label={label} className={cn('min-w-0', className)}>
      <ol className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2 text-[15px]">
        {parentLink === undefined ? null : (
          <li className="shrink-0">
            <BackPill
              href={parentLink.href}
              label={parentLink.label}
              className="h-11 gap-2 pr-4.5 pl-3 text-base"
            />
          </li>
        )}
        {otherLinks.map((link) => (
          <li key={link.href} className="flex min-w-0">
            <AppLink
              href={link.href}
              className="touch-target inline-flex items-center gap-2 rounded-sm font-semibold underline-offset-4 outline-none [text-shadow:inherit]! hover:underline focus-ring [&_svg]:size-[22px] [&_svg]:shrink-0"
            >
              {icon}
              {link.label}
            </AppLink>
          </li>
        ))}
      </ol>
    </nav>
  )
}
