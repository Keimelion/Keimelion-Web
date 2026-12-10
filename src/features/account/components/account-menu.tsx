'use client'

import { usePathname, useRouter } from 'next/navigation'
import { UserIcon } from '@/components/icons'
import { MoreMenu, MoreMenuTones } from '@/components/shared/more-menu'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { useStoredUserInitial } from '@/features/account/hooks/use-stored-user-initial'
import { useLogout } from '@/features/account/hooks/use-logout'
import { useFeedbackMenuItem } from '@/features/feedback/hooks/use-feedback-menu-item'
import { AppPaths, isPathWithin } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'

export function AccountMenu(): React.JSX.Element {
  const t = useTranslate()
  const router = useRouter()
  const pathname = usePathname()
  const initial = useStoredUserInitial()
  const logout = useLogout()
  const feedbackItem = useFeedbackMenuItem()
  const isOnProfile = isPathWithin(pathname, AppPaths.PROFILE)
  return (
    <MoreMenu
      label={t('common.account_menu.label')}
      trigger={
        <button
          type="button"
          className="group touch-target flex cursor-pointer rounded-pill outline-none focus-ring"
        >
          <Avatar
            className={cn(
              'size-9 transition-press group-hover:scale-105 group-active:scale-95',
              isOnProfile && 'ring-2 ring-brand ring-offset-2 ring-offset-surface',
            )}
          >
            <AvatarFallback className="bg-paper-rose text-[17px]">
              {initial === null ? (
                <UserIcon className="size-5" />
              ) : (
                <span aria-hidden="true">{initial}</span>
              )}
            </AvatarFallback>
          </Avatar>
          <span className="sr-only">{t('common.account_menu.label')}</span>
        </button>
      }
      items={[
        {
          id: 'profile',
          label: t('common.account_menu.profile'),
          icon: UserIcon,
          tone: MoreMenuTones.DEFAULT,
          onSelect: () => {
            router.push(AppPaths.PROFILE)
          },
        },
        feedbackItem,
      ]}
      footerItem={{
        id: 'log-out',
        label: t('common.account_menu.log_out'),
        icon: null,
        tone: MoreMenuTones.DEFAULT,
        onSelect: () => {
          logout.mutate()
        },
      }}
    />
  )
}
