'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { UserIcon } from '@/components/icons'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { useStoredUserInitial } from '@/features/account/hooks/use-stored-user-initial'
import { AppPaths, isPathWithin } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'

export function AccountLink(): React.JSX.Element {
  const t = useTranslate()
  const pathname = usePathname()
  const initial = useStoredUserInitial()
  return (
    <Link
      href={AppPaths.PROFILE}
      aria-current={isPathWithin(pathname, AppPaths.PROFILE) ? 'page' : undefined}
      className="group touch-target flex rounded-pill outline-none focus-ring"
    >
      <Avatar className="size-9 transition-press group-hover:scale-105 group-active:scale-95">
        <AvatarFallback className="bg-paper-rose text-[17px]">
          {initial === null ? (
            <UserIcon className="size-5" />
          ) : (
            <span aria-hidden="true">{initial}</span>
          )}
        </AvatarFallback>
      </Avatar>
      <span className="sr-only">{t('common.account_link.label')}</span>
    </Link>
  )
}
