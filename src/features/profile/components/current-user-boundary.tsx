'use client'

import type { CurrentUserDetailParsed } from '@keimelion/sdk/schemas'
import { useCurrentUser } from '@/features/auth/hooks/use-current-user'
import { ProfileError } from './profile-error'

interface CurrentUserBoundaryProps {
  skeleton: React.ReactNode
  children: (user: CurrentUserDetailParsed) => React.ReactNode
}

export function CurrentUserBoundary({
  skeleton,
  children,
}: CurrentUserBoundaryProps): React.JSX.Element {
  const userQuery = useCurrentUser()
  if (userQuery.data !== undefined) return <>{children(userQuery.data)}</>
  if (userQuery.isError) {
    return (
      <ProfileError
        error={userQuery.error}
        isRetrying={userQuery.isFetching}
        onRetry={() => void userQuery.refetch()}
      />
    )
  }
  return <>{skeleton}</>
}
