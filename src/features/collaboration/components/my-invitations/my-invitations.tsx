'use client'

import { MailIcon } from '@/components/icons'
import { AnimatedList, AnimatedListItem } from '@/components/shared/animated-list'
import { Callout, CalloutTones } from '@/components/shared/callout'
import { ErrorState } from '@/components/shared/error-state'
import { Button } from '@/components/ui/button'
import { collectUniqueInvites } from '@/features/collaboration/collaboration'
import type { ReceivedInvite } from '@/features/collaboration/collaboration'
import { useAcceptInviteById } from '@/features/collaboration/hooks/use-accept-invite-by-id'
import { useDeclineInviteById } from '@/features/collaboration/hooks/use-decline-invite-by-id'
import { useMyInvites } from '@/features/collaboration/hooks/use-my-invites'
import { isConnectionError } from '@/lib/api-errors'
import { useTranslate } from '@/lib/i18n/use-translate'
import { useCurrentTime } from '@/lib/use-current-time'
import { InvitationCard } from './invitation-card'
import { InvitationsEmpty } from './invitations-empty'
import type { InvitationsLayout } from './invitations-layout'
import { InvitationsSkeleton } from './invitations-skeleton'

const RELATIVE_TIME_TICK_MS = 60 * 1000

interface MyInvitationsProps {
  layout: InvitationsLayout
  isEmailVerified: boolean
}

export function MyInvitations({ layout, isEmailVerified }: MyInvitationsProps): React.JSX.Element {
  const t = useTranslate()
  const invitesQuery = useMyInvites(isEmailVerified)
  if (!isEmailVerified) return <UnverifiedEmailNotice />
  const pages = invitesQuery.data?.pages
  if (pages === undefined) {
    if (!invitesQuery.isError) {
      return (
        <InvitationsSkeleton
          layout={layout}
          loadingLabel={t('collaboration.invitations.loading')}
        />
      )
    }
    return <InvitationsError invitesQuery={invitesQuery} />
  }
  const invites = collectUniqueInvites(pages)
  if (invites.length === 0 && !invitesQuery.hasNextPage) return <InvitationsEmpty />
  return (
    <div className="flex flex-col gap-3">
      <InvitationCards invites={invites} layout={layout} />
      {invitesQuery.hasNextPage ? (
        <ShowMoreInvitations
          isLoading={invitesQuery.isFetchingNextPage}
          hasFailed={invitesQuery.isFetchNextPageError && !invitesQuery.isFetchingNextPage}
          onShowMore={() => void invitesQuery.fetchNextPage()}
        />
      ) : null}
    </div>
  )
}

interface InvitationsErrorProps {
  invitesQuery: ReturnType<typeof useMyInvites>
}

function InvitationsError({ invitesQuery }: InvitationsErrorProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <ErrorState
      title={t('collaboration.invitations.error_title')}
      description={
        isConnectionError(invitesQuery.error)
          ? t('collaboration.invitations.error_connection')
          : t('collaboration.invitations.error_description')
      }
      error={invitesQuery.error}
      isRetrying={invitesQuery.isFetching}
      onRetry={() => void invitesQuery.refetch()}
    />
  )
}

interface InvitationCardsProps {
  invites: readonly ReceivedInvite[]
  layout: InvitationsLayout
}

function InvitationCards({ invites, layout }: InvitationCardsProps): React.JSX.Element {
  const t = useTranslate()
  const accept = useAcceptInviteById()
  const decline = useDeclineInviteById()
  const now = useCurrentTime(RELATIVE_TIME_TICK_MS)
  const acceptingId = accept.isPending || accept.isSuccess ? accept.variables.id : null
  return (
    <AnimatedList label={t('collaboration.invitations.label')} className="gap-3">
      {invites.map((invite) => (
        <AnimatedListItem key={invite.id}>
          <InvitationCard
            invite={invite}
            layout={layout}
            now={now}
            isAccepting={acceptingId === invite.id}
            isAnswerLocked={acceptingId !== null}
            onAccept={accept.mutate}
            onDecline={decline.mutate}
          />
        </AnimatedListItem>
      ))}
    </AnimatedList>
  )
}

function UnverifiedEmailNotice(): React.JSX.Element {
  const t = useTranslate()
  return (
    <Callout
      tone={CalloutTones.INFO}
      title={t('collaboration.invitations.unverified_title')}
      kicker={null}
      icon={MailIcon}
      action={null}
      onDismiss={null}
    >
      {t('collaboration.invitations.unverified_description')}
    </Callout>
  )
}

interface ShowMoreInvitationsProps {
  isLoading: boolean
  hasFailed: boolean
  onShowMore: () => void
}

function ShowMoreInvitations({
  isLoading,
  hasFailed,
  onShowMore,
}: ShowMoreInvitationsProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <div className="flex flex-col items-center gap-2">
      <Button variant="ghost" size="sm" isLoading={isLoading} onClick={onShowMore}>
        {t('collaboration.invitations.show_more')}
      </Button>
      {hasFailed ? (
        <p role="alert" className="text-small text-danger">
          {t('collaboration.invitations.show_more_error')}
        </p>
      ) : null}
    </div>
  )
}
