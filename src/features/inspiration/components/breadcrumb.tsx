import { AppLink } from '@/components/shared/app-link'
import { getServerTranslate } from '@/lib/i18n/server-translate'

export interface BreadcrumbLink {
  href: string
  label: string
}

interface BreadcrumbProps {
  links: readonly BreadcrumbLink[]
  currentLabel: string
}

export async function Breadcrumb({
  links,
  currentLabel,
}: BreadcrumbProps): Promise<React.JSX.Element> {
  const t = await getServerTranslate()
  return (
    <nav aria-label={t('inspiration.breadcrumb.label')} className="min-w-0 text-sm">
      <ol className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1">
        {links.map(({ href, label }) => (
          <li key={href} className="flex items-center gap-1.5">
            <AppLink
              href={href}
              className="touch-target rounded-sm font-semibold underline-offset-4 outline-none hover:underline focus-ring"
            >
              {label}
            </AppLink>
            <span aria-hidden="true">/</span>
          </li>
        ))}
        <li aria-current="page" className="min-w-0 truncate">
          {currentLabel}
        </li>
      </ol>
    </nav>
  )
}
