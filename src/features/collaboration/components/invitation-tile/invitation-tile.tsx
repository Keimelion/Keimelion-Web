'use client'

import { OccasionIcon } from '@/components/shared/occasion-icon'
import { MoreMenu, MoreMenuTones } from '@/components/shared/more-menu'
import { Button } from '@/components/ui/button'
import { getInviterName } from '@/features/collaboration/collaboration'
import type { ReceivedInvite } from '@/features/collaboration/collaboration'
import { useOccasionTypes } from '@/features/lists/hooks/use-occasion-types'
import { useTranslate } from '@/lib/i18n/use-translate'
import { getOccasionPaper, OCCASION_PAPER_CLASS_NAMES } from '@/lib/occasions/occasion-paper'
import { OCCASION_SHAPE_BY_PAPER } from '@/lib/occasions/occasion-shape'
import { cn } from '@/lib/utils'

interface InvitationTileProps {
  invite: ReceivedInvite
  isAccepting: boolean
  isAnswerLocked: boolean
  onAccept: (invite: ReceivedInvite) => void
  onDecline: (invite: ReceivedInvite) => void
}

export function InvitationTile({
  invite,
  isAccepting,
  isAnswerLocked,
  onAccept,
  onDecline,
}: InvitationTileProps): React.JSX.Element {
  const t = useTranslate()
  const occasionTypesQuery = useOccasionTypes()
  const occasion =
    occasionTypesQuery.data?.find(({ id }) => id === invite.list.occasionTypeId) ?? null
  const paper = getOccasionPaper(occasion?.slug ?? null)
  const paperClassNames = OCCASION_PAPER_CLASS_NAMES[paper]
  const inviterName = getInviterName(invite)
  return (
    <article className="relative h-full min-h-[180px] p-2">
      <span
        aria-hidden="true"
        className={cn(
          'absolute inset-x-3 inset-y-1 -rotate-3 overflow-hidden rounded-card',
          paperClassNames.paper,
        )}
      >
        <svg
          viewBox="0 0 100 40"
          preserveAspectRatio="none"
          className={cn(
            'absolute inset-x-0 top-0 h-14 w-full fill-none',
            paperClassNames.giftStroke,
          )}
        >
          <path d="M0 0L50 34L100 0" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </svg>
      </span>
      <div className="invitation-tile-paper relative flex h-full flex-col bg-raised p-2 text-ink">
        <div
          className={cn(
            'flex h-full flex-col gap-1 rounded-[10px] border-[5px] border-double px-3.5 py-3',
            paperClassNames.rule,
          )}
        >
          <p className="flex items-center gap-2">
            <OccasionIcon shape={OCCASION_SHAPE_BY_PAPER[paper]} className="size-5 shrink-0" />
            <span className="font-hand text-xl leading-none font-semibold text-hand">
              {t('collaboration.invitation_tile.kicker')}
            </span>
          </p>
          <p className="truncate text-[13px]">
            {inviterName === null
              ? t('collaboration.invitations.someone_invited_you')
              : t('collaboration.invitation_tile.from', { name: inviterName })}
          </p>
          <h3 className="line-clamp-1 text-[19px] leading-[22px] wrap-anywhere">
            {invite.list.title}
          </h3>
          <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
            <Button
              size="sm"
              isLoading={isAccepting}
              disabled={isAnswerLocked && !isAccepting}
              onClick={() => {
                onAccept(invite)
              }}
            >
              {t('collaboration.invitations.accept')}{' '}
              <span className="sr-only">
                {t('collaboration.invitations.answer_details', { list: invite.list.title })}
              </span>
            </Button>
            <MoreMenu
              label={t('collaboration.invitation_tile.later_label', { list: invite.list.title })}
              trigger={
                <Button variant="ghost" size="sm" disabled={isAnswerLocked}>
                  {t('collaboration.invitation_tile.later')}
                </Button>
              }
              items={[
                {
                  id: 'decline',
                  label: t('collaboration.invitations.decline'),
                  icon: null,
                  tone: MoreMenuTones.DANGER,
                  onSelect: () => {
                    onDecline(invite)
                  },
                },
              ]}
              footerItem={null}
            />
          </div>
          <p className="font-mono text-[11px] text-muted-foreground uppercase">
            {t('collaboration.invitation_tile.rsvp_by', { date: invite.expiresAt.getTime() })}
          </p>
        </div>
      </div>
    </article>
  )
}
