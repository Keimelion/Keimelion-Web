'use client'

import { motion } from 'motion/react'
import type { MotionProps } from 'motion/react'
import { OccasionIcon } from '@/components/shared/occasion-icon'
import { MoreMenu, MoreMenuTones } from '@/components/shared/more-menu'
import { PersonAvatar } from '@/components/shared/person-avatar'
import { Button } from '@/components/ui/button'
import { getInviterName } from '@/features/collaboration/collaboration'
import type { ReceivedInvite } from '@/features/collaboration/collaboration'
import { useTranslate } from '@/lib/i18n/use-translate'
import { useTranslateRich } from '@/lib/i18n/use-translate-rich'
import { envelopeRise, useShouldReduceMotion } from '@/lib/motion'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'
import { getOccasionPaper, OCCASION_PAPER_CLASS_NAMES } from '@/lib/occasions/occasion-paper'
import { OCCASION_SHAPE_BY_PAPER } from '@/lib/occasions/occasion-shape'
import { cn } from '@/lib/utils'
import { InvitationFrame } from './invitation-frame'

const STILL: MotionProps = { initial: false, transition: { duration: 0 } }

interface InvitationTileProps {
  invite: ReceivedInvite
  occasionSlug: string | null
  isAccepting: boolean
  isAnswerLocked: boolean
  onAccept: (invite: ReceivedInvite) => void
  onDecline: (invite: ReceivedInvite) => void
}

export function InvitationTile({
  invite,
  occasionSlug,
  isAccepting,
  isAnswerLocked,
  onAccept,
  onDecline,
}: InvitationTileProps): React.JSX.Element {
  const t = useTranslate()
  const shouldReduceMotion = useShouldReduceMotion()
  const paper = getOccasionPaper(occasionSlug)
  const paperClassNames = OCCASION_PAPER_CLASS_NAMES[paper]
  return (
    <article className="relative h-full min-h-[180px] px-2.5 pt-1 pb-2 lg:px-4 lg:pt-1.5 lg:pb-2.5">
      <span
        aria-hidden="true"
        className={cn(
          'absolute inset-x-3 top-2 bottom-0.5 rotate-2 overflow-hidden rounded-[14px] lg:inset-x-3.5 lg:top-3 lg:bottom-0 lg:rounded-[18px]',
          paperClassNames.paper,
        )}
      >
        <svg
          viewBox="0 0 100 40"
          preserveAspectRatio="none"
          className={cn(
            'absolute inset-x-0 top-0 hidden h-14 w-full fill-none lg:block',
            paperClassNames.giftStroke,
          )}
        >
          <path d="M0 0L50 34L100 0" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </svg>
      </span>
      <motion.div
        {...envelopeRise}
        {...(shouldReduceMotion ? STILL : {})}
        className="relative h-full -rotate-1 drop-shadow-lg lg:-rotate-[1.2deg] dark:drop-shadow-none"
      >
        <div className="invitation-tile-paper h-full rounded-[14px] bg-raised p-2 text-ink">
          <InvitationFrame
            paper={paper}
            className="items-center justify-center gap-1 p-2.5 text-center lg:px-3.5 lg:py-3"
          >
            <p className="flex items-center gap-2">
              <OccasionIcon
                shape={OCCASION_SHAPE_BY_PAPER[paper]}
                className={cn('size-[18px] shrink-0 lg:size-[22px]', paperClassNames.tint)}
              />
              <span className="font-hand text-[19px] leading-5 font-semibold text-hand lg:text-[22px]">
                {t('collaboration.invitation_tile.kicker')}
              </span>
            </p>
            <InviterLine invite={invite} paper={paper} />
            <h3 className="line-clamp-2 text-lg leading-[22px] wrap-anywhere lg:text-[22px] lg:leading-6">
              {invite.list.title}
            </h3>
            <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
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
            <p className="hidden font-mono text-[10px] text-muted-foreground lg:block">
              {t('collaboration.invitation_tile.rsvp_by', { date: invite.expiresAt.getTime() })}
            </p>
          </InvitationFrame>
        </div>
      </motion.div>
    </article>
  )
}

interface InviterLineProps {
  invite: ReceivedInvite
  paper: OccasionPaper
}

function InviterLine({ invite, paper }: InviterLineProps): React.JSX.Element {
  const t = useTranslate()
  const translateRich = useTranslateRich()
  const name = getInviterName(invite)
  if (name === null) {
    return (
      <p className="text-xs text-muted-foreground">
        {t('collaboration.invitations.someone_invited_you')}
      </p>
    )
  }
  return (
    <p className="flex max-w-full items-center gap-[5px] text-[11px] text-muted-foreground lg:text-xs">
      <PersonAvatar
        name={name}
        seed={invite.inviter?.id ?? name}
        backgroundPaper={paper}
        className="hidden size-[18px] lg:inline-flex"
      />
      <span className="min-w-0 truncate">
        {translateRich('collaboration.invitation_tile.from', {
          name,
          b: (chunks) => <b className="text-ink">{chunks}</b>,
        })}
      </span>
    </p>
  )
}
