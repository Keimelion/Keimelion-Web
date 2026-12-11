'use client'

import { InvitationTile } from '@/features/collaboration/components/invitation-tile'
import { collectUniqueInvites } from '@/features/collaboration/collaboration'
import { useAcceptInviteById } from '@/features/collaboration/hooks/use-accept-invite-by-id'
import { useDeclineInviteById } from '@/features/collaboration/hooks/use-decline-invite-by-id'
import { useMyInvites } from '@/features/collaboration/hooks/use-my-invites'
import { Button } from '@/components/ui/button'
import { ListsSection } from '@/features/lists/components/lists-section'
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
            isAccepting={acceptingId === invite.id}
            isAnswerLocked={acceptingId !== null}
            onAccept={accept.mutate}
            onDecline={decline.mutate}
          />
        </li>
      ))}
      {invitesQuery.isError && pages === undefined ? (
        <li className="flex flex-wrap items-center gap-3 lg:col-span-3">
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

function SharedQuietPlaceholder(): React.JSX.Element {
  const t = useTranslate()
  return (
    <li className="quiet-hatch flex flex-col items-center gap-4 rounded-[24px] border-2 border-rule p-5 sm:flex-row lg:col-span-3 lg:gap-6 lg:px-[26px] lg:py-[18px]">
      <span
        aria-hidden="true"
        className="invitation-tile-paper h-[92px] w-[150px] shrink-0 bg-raised p-1.5"
      >
        <span className="block size-full rounded-[8px] border-2 border-dashed border-rule-strong" />
      </span>
      <div className="flex flex-col gap-1 text-center sm:text-left">
        <p className="font-display text-xl font-extrabold tracking-[-0.035em]">
          {t('lists.overview.shared_quiet_title')}
        </p>
        <p className="text-small text-muted-foreground">{t('lists.overview.shared_quiet_body')}</p>
      </div>
    </li>
  )
}
