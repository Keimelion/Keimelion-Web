'use client'

import { useCurrentUser } from '@/features/auth/hooks/use-current-user'
import { collectUniqueInvites } from '@/features/collaboration/collaboration'
import type { ReceivedInvite } from '@/features/collaboration/collaboration'
import { useMyInvites } from '@/features/collaboration/hooks/use-my-invites'

export interface PendingInvitation {
  invite: ReceivedInvite | null
  isSettled: boolean
  hasFailed: boolean
  isRetrying: boolean
  retry: () => void
}

export function usePendingInvitation(): PendingInvitation {
  const userQuery = useCurrentUser()
  const isEmailVerified = (userQuery.data?.emailVerifiedAt ?? null) !== null
  const invitesQuery = useMyInvites(isEmailVerified)
  const pages = invitesQuery.data?.pages
  return {
    invite: pages === undefined ? null : (collectUniqueInvites(pages)[0] ?? null),
    isSettled: !userQuery.isPending && (!isEmailVerified || !invitesQuery.isPending),
    hasFailed: invitesQuery.isError && pages === undefined,
    isRetrying: invitesQuery.isFetching,
    retry: () => void invitesQuery.refetch(),
  }
}
