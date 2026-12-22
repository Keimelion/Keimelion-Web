'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { UserIcon } from '@/components/icons'
import { AvatarPhoto } from '@/components/shared/avatar-photo'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { useStoredUser } from '@/features/account/hooks/use-stored-user'
import { getUserDisplayName, getUserInitial } from '@/features/account/user-identity'
import { AppPaths, isPathWithin } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'

export function AccountLink(): React.JSX.Element {
  const t = useTranslate()
  const pathname = usePathname()
  const user = useStoredUser()
  const initial = user === null ? null : getUserInitial(user)
  const isOnProfile = isPathWithin(pathname, AppPaths.PROFILE)
  return (
    <Link
      href={AppPaths.PROFILE}
      aria-current={isOnProfile ? 'page' : undefined}
      className={cn(
        'inline-flex h-11 items-center gap-2.5 rounded-pill bg-raised pr-4 pl-1 text-[15px] font-semibold text-ink outline-none transition-press hover:bg-sunken focus-ring active:scale-95',
        isOnProfile
          ? 'shadow-[inset_0_0_0_2px_var(--brand)]'
          : 'shadow-[inset_0_0_0_1.5px_var(--rule)]',
      )}
    >
      <Avatar className="size-9">
        <AvatarPhoto src={user?.avatar?.urls.sm ?? null} />
        <AvatarFallback className="bg-paper-rose text-base">
          {initial === null ? (
            <UserIcon className="size-5" />
          ) : (
            <span aria-hidden="true">{initial}</span>
          )}
        </AvatarFallback>
      </Avatar>
      <span className={user === null ? undefined : 'sr-only'}>
        {t('common.account_link.label')}
      </span>{' '}
      {user === null ? null : <span className="max-w-40 truncate">{getUserDisplayName(user)}</span>}
    </Link>
  )
}
