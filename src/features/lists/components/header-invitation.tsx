'use client'

import { Button } from '@/components/ui/button'
import { InvitationTile } from '@/features/collaboration/components/invitation-tile'
import { useAcceptInviteById } from '@/features/collaboration/hooks/use-accept-invite-by-id'
import { useDeclineInviteById } from '@/features/collaboration/hooks/use-decline-invite-by-id'
import { useOccasionTypes } from '@/features/lists/hooks/use-occasion-types'
import type { PendingInvitation } from '@/features/lists/hooks/use-pending-invitation'
import { useTranslate } from '@/lib/i18n/use-translate'

interface HeaderInvitationProps {
  invitation: PendingInvitation
}

export function HeaderInvitation({
  invitation: { invite, hasFailed, isRetrying, retry },
}: HeaderInvitationProps): React.JSX.Element | null {
  const occasionTypes = useOccasionTypes().data ?? []
  const accept = useAcceptInviteById()
  const decline = useDeclineInviteById()
  const acceptingId = accept.isPending || accept.isSuccess ? accept.variables.id : null
  if (hasFailed) return <InvitationsError isRetrying={isRetrying} onRetry={retry} />
  if (invite === null) return null
  return (
    <div className="min-w-0 min-[761px]:w-[380px] min-[1081px]:w-[430px]">
      <InvitationTile
        key={invite.id}
        invite={invite}
        occasionSlug={
          occasionTypes.find(({ id }) => id === invite.list.occasionTypeId)?.slug ?? null
        }
        isAccepting={acceptingId === invite.id}
        isAnswerLocked={acceptingId !== null}
        onAccept={accept.mutate}
        onDecline={decline.mutate}
      />
    </div>
  )
}

interface InvitationsErrorProps {
  isRetrying: boolean
  onRetry: () => void
}

function InvitationsError({ isRetrying, onRetry }: InvitationsErrorProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-card bg-raised px-4 py-3">
      <p role="alert" className="text-small text-danger">
        {t('lists.overview.invitations_error')}
      </p>
      <Button variant="ghost" size="sm" isLoading={isRetrying} onClick={onRetry}>
        {t('common.error_state.try_again')}
      </Button>
    </div>
  )
}
