'use client'

import { SharedQuietPlaceholder } from '@/features/lists/components/shared-quiet-placeholder'
import { useOccasionTypes } from '@/features/lists/hooks/use-occasion-types'
import { InvitationTile } from '@/features/collaboration/components/invitation-tile'
import { collectUniqueInvites } from '@/features/collaboration/collaboration'
import { useAcceptInviteById } from '@/features/collaboration/hooks/use-accept-invite-by-id'
import { useDeclineInviteById } from '@/features/collaboration/hooks/use-decline-invite-by-id'
import { useMyInvites } from '@/features/collaboration/hooks/use-my-invites'
import { Button } from '@/components/ui/button'
import { FULL_ROW_ITEM_PROPS, ListsSection } from '@/features/lists/components/lists-section'
import { useTranslate } from '@/lib/i18n/use-translate'

interface SharedWithMeProps {
  isEmailVerified: boolean
  hasSharedLists: boolean
  children: React.ReactNode
}

export function SharedWithMe({
  isEmailVerified,
  hasSharedLists,
  children,
}: SharedWithMeProps): React.JSX.Element {
  const t = useTranslate()
  const invitesQuery = useMyInvites(isEmailVerified)
  const occasionTypes = useOccasionTypes().data ?? []
  const accept = useAcceptInviteById()
  const decline = useDeclineInviteById()
  const pages = invitesQuery.data?.pages
  const invites = pages === undefined ? [] : collectUniqueInvites(pages)
  const acceptingId = accept.isPending || accept.isSuccess ? accept.variables.id : null
  const isQuiet =
    !hasSharedLists && invites.length === 0 && (!isEmailVerified || pages !== undefined)
  return (
    <ListsSection title={t('lists.overview.shared')} kicker={t('lists.overview.shared_kicker')}>
      {children}
      {invites.map((invite) => (
        <li key={invite.id} className="min-w-0">
          <InvitationTile
            invite={invite}
            occasionSlug={
              occasionTypes.find(({ id }) => id === invite.list.occasionTypeId)?.slug ?? null
            }
            isAccepting={acceptingId === invite.id}
            isAnswerLocked={acceptingId !== null}
            onAccept={accept.mutate}
            onDecline={decline.mutate}
          />
        </li>
      ))}
      {invitesQuery.isError && pages === undefined ? (
        <li
          {...FULL_ROW_ITEM_PROPS}
          className="flex w-full flex-wrap items-center gap-3 lg:col-span-3"
        >
          <p role="alert" className="text-small text-danger">
            {t('lists.overview.invitations_error')}
          </p>
          <Button
            variant="ghost"
            size="sm"
            isLoading={invitesQuery.isFetching}
            onClick={() => void invitesQuery.refetch()}
          >
            {t('common.error_state.try_again')}
          </Button>
        </li>
      ) : null}
      {isQuiet ? <SharedQuietPlaceholder /> : null}
    </ListsSection>
  )
}
