import type { UserDetailParsed } from '@keimelion/sdk/schemas'
import { UserIcon } from '@/components/icons'
import { AvatarPhoto } from '@/components/shared/avatar-photo'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { getUserInitial } from '@/features/account/user-identity'
import { cn } from '@/lib/utils'

interface UserAvatarProps {
  user: UserDetailParsed
  className: string
}

export function UserAvatar({ user, className }: UserAvatarProps): React.JSX.Element {
  const initial = getUserInitial(user)
  return (
    <Avatar className={cn('shrink-0', className)}>
      <AvatarPhoto src={user.avatar?.urls.sm ?? null} />
      <AvatarFallback className="bg-paper-rose">
        {initial === null ? (
          <UserIcon className="size-1/2" />
        ) : (
          <span
            aria-hidden="true"
            className="group-hover/photo:opacity-0 group-focus-visible/photo:opacity-0 group-data-dragging/photo:opacity-0"
          >
            {initial}
          </span>
        )}
      </AvatarFallback>
    </Avatar>
  )
}
