'use client'

import { usePathname } from 'next/navigation'
import { AppLink } from '@/components/shared/app-link'
import { isPathWithin } from '@/lib/app-paths'
import { stripPathLocale } from '@/lib/i18n/localized-path'
import { cn } from '@/lib/utils'

interface TopNavLinkProps {
  href: string
  children: React.ReactNode
}

export function TopNavLink({ href, children }: TopNavLinkProps): React.JSX.Element {
  const pathname = stripPathLocale(usePathname())
  const isActive = isPathWithin(pathname, href)
  return (
    <AppLink
      href={href}
      aria-current={isActive ? 'page' : undefined}
      className={cn(
        'touch-target px-0.5 py-1.5 text-[15px] font-semibold transition-press hover:text-ink',
        isActive ? 'text-ink shadow-[inset_0_-2px_0_var(--brand)]' : 'text-muted-foreground',
      )}
    >
      {children}
    </AppLink>
  )
}
