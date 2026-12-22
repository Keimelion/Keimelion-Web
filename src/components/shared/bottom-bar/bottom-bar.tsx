'use client'

import { usePathname } from 'next/navigation'
import { AppLink } from '@/components/shared/app-link'
import { GiftIcon, ListIcon, SearchIcon, UserIcon } from '@/components/icons'
import type { LineIconProps } from '@/components/icons'
import { AppPaths, isPathWithin } from '@/lib/app-paths'
import { stripPathLocale } from '@/lib/i18n/localized-path'
import type { MessageId } from '@/lib/i18n/messages'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'

interface BottomBarTab {
  href: string
  labelId: MessageId
  icon: React.ComponentType<LineIconProps>
  pathPrefixes: readonly string[]
}

const TABS: readonly BottomBarTab[] = [
  {
    href: AppPaths.LISTS,
    labelId: 'common.nav.my_lists',
    icon: ListIcon,
    pathPrefixes: [AppPaths.LISTS],
  },
  {
    href: AppPaths.BROWSE,
    labelId: 'common.nav.browse',
    icon: SearchIcon,
    pathPrefixes: [AppPaths.BROWSE],
  },
  {
    href: AppPaths.INSPIRATION,
    labelId: 'common.nav.inspiration',
    icon: GiftIcon,
    pathPrefixes: [AppPaths.INSPIRATION],
  },
  {
    href: AppPaths.PROFILE,
    labelId: 'common.nav.profile',
    icon: UserIcon,
    pathPrefixes: [AppPaths.PROFILE],
  },
]

export function BottomBar(): React.JSX.Element {
  const t = useTranslate()
  const pathname = stripPathLocale(usePathname())
  return (
    <nav
      aria-label={t('common.nav.label')}
      className="fixed inset-x-0 bottom-0 z-40 h-bottom-bar bg-raised shadow-[0_-1px_0_var(--rule)] lg:hidden"
    >
      <ul className="mx-auto flex justify-around px-[18px] pt-2.5 md:max-w-tablet">
        {TABS.map((tab) => (
          <li key={tab.href}>
            <BottomBarLink
              tab={tab}
              isActive={tab.pathPrefixes.some((prefix) => isPathWithin(pathname, prefix))}
            >
              {t(tab.labelId)}
            </BottomBarLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

interface BottomBarLinkProps {
  tab: BottomBarTab
  isActive: boolean
  children: React.ReactNode
}

function BottomBarLink({ tab, isActive, children }: BottomBarLinkProps): React.JSX.Element {
  const Icon = tab.icon
  return (
    <AppLink
      href={tab.href}
      aria-current={isActive ? 'page' : undefined}
      className={cn(
        'flex min-h-11 min-w-16 flex-col items-center gap-[3px] text-[11px] font-semibold whitespace-nowrap transition-press',
        isActive ? 'text-brand' : 'text-muted-foreground',
      )}
    >
      <Icon className="size-6" />
      {children}
    </AppLink>
  )
}
