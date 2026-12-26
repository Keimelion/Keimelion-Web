import type { UserDetailParsed } from '@keimelion/sdk/schemas'
import { getUserDisplayName } from '@/features/account/user-identity'
import { ProfilePhoto } from '@/features/profile/components/profile-photo'

interface ProfileHeaderProps {
  user: UserDetailParsed
  action: React.ReactNode
}

export function ProfileHeader({ user, action }: ProfileHeaderProps): React.JSX.Element {
  return (
    <header className="flex items-center gap-3.5 px-1 pt-2">
      <ProfilePhoto user={user} className="size-[60px] text-[28px]" />
      <div className="flex min-w-0 flex-1 flex-col">
        <h1 className="text-[26px] leading-[30px] wrap-anywhere">{getUserDisplayName(user)}</h1>
        <p className="text-sm wrap-anywhere text-muted-foreground">{user.email}</p>
      </div>
      <div className="shrink-0">{action}</div>
    </header>
  )
}
