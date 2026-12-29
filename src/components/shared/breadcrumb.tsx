import { ChevronLeftIcon } from '@/components/icons'
import { AppLink } from '@/components/shared/app-link'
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

const SEGMENT_CLASS_NAME =
  'touch-target inline-flex h-11 min-w-0 items-center gap-2 text-[15px] text-ink transition-press outline-none hover:bg-surface focus-ring lg:text-base'

export function Breadcrumb({ label, links, icon, className }: BreadcrumbProps): React.JSX.Element {
  const [parentLink, ...otherLinks] = links
  return (
    <nav aria-label={label} className={cn('flex min-w-0', className)}>
      <ol className="inline-flex max-w-full min-w-0 items-center rounded-pill bg-raised shadow-card [text-shadow:none]">
        {parentLink === undefined ? null : (
          <li className="flex shrink-0">
            <AppLink
              href={parentLink.href}
              className={cn(
                SEGMENT_CLASS_NAME,
                'pl-3',
                otherLinks.length === 0
                  ? 'rounded-pill pr-4.5 font-bold'
                  : 'rounded-l-pill pr-3.5 font-medium',
              )}
            >
              <ChevronLeftIcon className="size-3.5 shrink-0" />
              {parentLink.label}
            </AppLink>
          </li>
        )}
        {otherLinks.map((link) => (
          <li
            key={link.href}
            className="group flex min-w-0 items-center before:h-5 before:w-px before:shrink-0 before:bg-rule-strong"
          >
            <AppLink
              href={link.href}
              className={cn(
                SEGMENT_CLASS_NAME,
                'pr-4.5 pl-3.5 font-bold group-last:rounded-r-pill',
              )}
            >
              <span aria-hidden="true" className="flex shrink-0 [&_svg]:size-5">
                {icon}
              </span>
              <span className="truncate">{link.label}</span>
            </AppLink>
          </li>
        ))}
      </ol>
    </nav>
  )
}
