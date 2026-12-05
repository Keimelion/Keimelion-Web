'use client'

import {
  InvitationsLayouts,
  InvitationsSkeleton,
  MyInvitations,
} from '@/features/collaboration/components/my-invitations'
import { useTranslate } from '@/lib/i18n/use-translate'
import { CurrentUserBoundary } from './current-user-boundary'

export function InvitationsScreen(): React.JSX.Element {
  const t = useTranslate()
  return (
    <CurrentUserBoundary
      skeleton={
        <InvitationsSkeleton
          layout={InvitationsLayouts.SCREEN}
          loadingLabel={t('collaboration.invitations.loading')}
        />
      }
    >
      {(user) => (
        <MyInvitations
          layout={InvitationsLayouts.SCREEN}
          isEmailVerified={user.emailVerifiedAt !== null}
        />
      )}
    </CurrentUserBoundary>
  )
}
