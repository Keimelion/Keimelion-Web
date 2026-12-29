'use client'

import { motion } from 'motion/react'
import { useState } from 'react'
import { ConfirmDialog, ConfirmTones } from '@/components/shared/confirm-dialog'
import { OccasionIcon } from '@/components/shared/occasion-icon'
import { PersonAvatar } from '@/components/shared/person-avatar'
import { Button } from '@/components/ui/button'
import { getInviterName } from '@/features/collaboration/collaboration'
import type { ReceivedInvite } from '@/features/collaboration/collaboration'
import { useTranslate } from '@/lib/i18n/use-translate'
import { useTranslateRich } from '@/lib/i18n/use-translate-rich'
import { envelopeCard, useShouldReduceMotion } from '@/lib/motion'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'
import { getOccasionPaper, OCCASION_PAPER_CLASS_NAMES } from '@/lib/occasions/occasion-paper'
import { OCCASION_SHAPE_BY_PAPER } from '@/lib/occasions/occasion-shape'
import { cn } from '@/lib/utils'
import { InvitationEnvelope, STILL } from './invitation-envelope'
import { InvitationFrame } from './invitation-frame'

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
  const [isConfirmingDecline, setIsConfirmingDecline] = useState(false)
  const paper = getOccasionPaper(occasionSlug)
  const paperClassNames = OCCASION_PAPER_CLASS_NAMES[paper]
  return (
    <article className="relative isolate h-full min-h-[180px] px-2.5 pt-1 pb-2 lg:px-4 lg:pt-1.5 lg:pb-2.5">
      <InvitationEnvelope paper={paper} />
      <motion.div
        {...envelopeCard}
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
              <Button
                variant="ghost"
                size="sm"
                disabled={isAnswerLocked}
                onClick={() => {
                  setIsConfirmingDecline(true)
                }}
              >
                {t('collaboration.invitations.decline')}{' '}
                <span className="sr-only">
                  {t('collaboration.invitations.answer_details', { list: invite.list.title })}
                </span>
              </Button>
            </div>
            <p className="hidden font-mono text-[10px] text-muted-foreground lg:block">
              {t('collaboration.invitation_tile.rsvp_by', { date: invite.expiresAt.getTime() })}
            </p>
          </InvitationFrame>
        </div>
      </motion.div>
      <ConfirmDialog
        open={isConfirmingDecline}
        onOpenChange={setIsConfirmingDecline}
        title={t('invites.accept.decline_title')}
        description={t('invites.accept.decline_description', { list: invite.list.title })}
        confirmLabel={t('invites.accept.decline_confirm')}
        cancelLabel={null}
        tone={ConfirmTones.DANGER}
        isPending={false}
        onConfirm={() => {
          setIsConfirmingDecline(false)
          onDecline(invite)
        }}
      />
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
        photoUrl={invite.inviter?.avatar?.urls.sm ?? null}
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
