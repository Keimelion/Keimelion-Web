'use client'

import { OccasionIcon } from '@/components/shared/occasion-icon'
import { Button } from '@/components/ui/button'
import { getInviterName } from '@/features/collaboration/collaboration'
import type { ReceivedInvite } from '@/features/collaboration/collaboration'
import { useOccasionTypes } from '@/features/lists/hooks/use-occasion-types'
import {
  getTimeAgo,
  getTimeLeft,
  hasExpired,
  useFormatTimeAgo,
  useFormatTimeLeft,
} from '@/lib/i18n/use-format-time-ago'
import { useTranslate } from '@/lib/i18n/use-translate'
import { useTranslateRich } from '@/lib/i18n/use-translate-rich'
import { getOccasionPaper, OCCASION_PAPER_CLASS_NAMES } from '@/lib/occasions/occasion-paper'
import { OCCASION_SHAPE_BY_PAPER } from '@/lib/occasions/occasion-shape'
import { cn } from '@/lib/utils'
import { InvitationsLayouts } from './invitations-layout'
import type { InvitationsLayout } from './invitations-layout'

interface InvitationCardProps {
  invite: ReceivedInvite
  layout: InvitationsLayout
  now: number
  isAccepting: boolean
  isAnswerLocked: boolean
  onAccept: (invite: ReceivedInvite) => void
  onDecline: (invite: ReceivedInvite) => void
}

export function InvitationCard({
  invite,
  layout,
  now,
  isAccepting,
  isAnswerLocked,
  onAccept,
  onDecline,
}: InvitationCardProps): React.JSX.Element {
  const isSection = layout === InvitationsLayouts.SECTION
  return (
    <article
      className={cn(
        'flex gap-3',
        isSection
          ? 'items-center gap-3.5 rounded-[18px] bg-surface p-3.5'
          : 'flex-col rounded-card bg-raised p-4',
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <InvitationOccasion invite={invite} isSection={isSection} />
        <InvitationText invite={invite} now={now} isSection={isSection} />
      </div>
      <div className="flex shrink-0 gap-2">
        <Button
          variant="ghost"
          size="sm"
          className={cn(!isSection && 'flex-1')}
          disabled={isAnswerLocked}
          onClick={() => {
            onDecline(invite)
          }}
        >
          <AnswerLabel invite={invite} labelId="collaboration.invitations.decline" />
        </Button>
        <Button
          size="sm"
          className={cn(!isSection && 'flex-1')}
          isLoading={isAccepting}
          disabled={isAnswerLocked && !isAccepting}
          onClick={() => {
            onAccept(invite)
          }}
        >
          <AnswerLabel invite={invite} labelId="collaboration.invitations.accept" />
        </Button>
      </div>
    </article>
  )
}

interface InvitationOccasionProps {
  invite: ReceivedInvite
  isSection: boolean
}

function InvitationOccasion({ invite, isSection }: InvitationOccasionProps): React.JSX.Element {
  const occasionTypesQuery = useOccasionTypes()
  const occasion =
    occasionTypesQuery.data?.find(({ id }) => id === invite.list.occasionTypeId) ?? null
  const paper = getOccasionPaper(occasion?.slug ?? null)
  return (
    <span
      className={cn(
        'flex shrink-0 items-center justify-center text-ink',
        isSection ? 'size-12 rounded-[14px]' : 'size-[52px] rounded-thumb',
        OCCASION_PAPER_CLASS_NAMES[paper].paper,
      )}
    >
      <OccasionIcon shape={OCCASION_SHAPE_BY_PAPER[paper]} className="size-6" />
    </span>
  )
}

interface InvitationTextProps {
  invite: ReceivedInvite
  now: number
  isSection: boolean
}

function InvitationText({ invite, now, isSection }: InvitationTextProps): React.JSX.Element {
  const t = useTranslate()
  const translateRich = useTranslateRich()
  const name = getInviterName(invite)
  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <p className="text-[15px] leading-5 wrap-anywhere">
        {name === null
          ? t('collaboration.invitations.someone_invited_you')
          : translateRich('collaboration.invitations.invited_you', {
              name,
              b: (chunks) => <b>{chunks}</b>,
            })}
      </p>
      <h3
        className={cn(
          'wrap-anywhere',
          isSection
            ? 'font-sans text-[15px] leading-5 font-bold tracking-normal'
            : 'text-[19px] leading-[22px]',
        )}
      >
        {invite.list.title}
      </h3>
      <InvitationTiming invite={invite} now={now} />
    </div>
  )
}

interface InvitationTimingProps {
  invite: ReceivedInvite
  now: number
}

function InvitationTiming({ invite, now }: InvitationTimingProps): React.JSX.Element {
  const t = useTranslate()
  const formatTimeAgo = useFormatTimeAgo()
  const formatTimeLeft = useFormatTimeLeft()
  const timeAgo = getTimeAgo(invite.createdAt, now)
  const ago = timeAgo === null ? t('collaboration.invitations.just_now') : formatTimeAgo(timeAgo)
  if (hasExpired(invite.expiresAt, now)) {
    return <TimingText>{t('collaboration.invitations.age_expired', { ago })}</TimingText>
  }
  const timeLeft = getTimeLeft(invite.expiresAt, now)
  const left =
    timeLeft === null ? t('collaboration.invitations.expires_soon') : formatTimeLeft(timeLeft)
  return <TimingText>{t('collaboration.invitations.age', { ago, left })}</TimingText>
}

interface TimingTextProps {
  children: string
}

function TimingText({ children }: TimingTextProps): React.JSX.Element {
  return <p className="text-xs text-muted-foreground lg:text-[13px]">{children}</p>
}

interface AnswerLabelProps {
  invite: ReceivedInvite
  labelId: 'collaboration.invitations.accept' | 'collaboration.invitations.decline'
}

function AnswerLabel({ invite, labelId }: AnswerLabelProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <>
      {t(labelId)}{' '}
      <span className="sr-only">
        {t('collaboration.invitations.answer_details', { list: invite.list.title })}
      </span>
    </>
  )
}
