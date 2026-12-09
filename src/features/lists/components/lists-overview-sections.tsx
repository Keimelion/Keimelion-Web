'use client'

import { useId } from 'react'
import { Card } from '@/components/ui/card'
import { useCurrentUser } from '@/features/auth/hooks/use-current-user'
import {
  InvitationsLayouts,
  MyInvitations,
} from '@/features/collaboration/components/my-invitations'
import { useMyInvitesCount } from '@/features/collaboration/hooks/use-my-invites-count'
import { MyReservations } from '@/features/my-reservations/components/my-reservations'
import { MyReservationsLayouts } from '@/features/my-reservations/my-reservations'
import { useTranslate } from '@/lib/i18n/use-translate'

export function PendingInvitationsSection(): React.JSX.Element | null {
  const user = useCurrentUser().data
  if (user === undefined) return null
  return <PendingInvitations isEmailVerified={user.emailVerifiedAt !== null} />
}

export function ReservationsSection(): React.JSX.Element {
  const t = useTranslate()
  return (
    <OverviewSection
      title={t('profile.sections.reservations')}
      kicker={t('profile.reservations.kicker')}
    >
      <Card className="flex flex-col gap-4 p-4 lg:p-6">
        <MyReservations layout={MyReservationsLayouts.SECTION} />
      </Card>
    </OverviewSection>
  )
}

interface PendingInvitationsProps {
  isEmailVerified: boolean
}

function PendingInvitations({
  isEmailVerified,
}: PendingInvitationsProps): React.JSX.Element | null {
  const t = useTranslate()
  const countQuery = useMyInvitesCount(isEmailVerified)
  if (countQuery.data === undefined || countQuery.data === 0) return null
  return (
    <OverviewSection
      title={t('profile.sections.invitations')}
      kicker={t('profile.invitations.kicker')}
    >
      <Card className="flex flex-col gap-4 p-4 lg:p-6">
        <MyInvitations layout={InvitationsLayouts.SECTION} isEmailVerified={isEmailVerified} />
      </Card>
    </OverviewSection>
  )
}

interface OverviewSectionProps {
  title: string
  kicker: string
  children: React.ReactNode
}

function OverviewSection({ title, kicker, children }: OverviewSectionProps): React.JSX.Element {
  const titleId = useId()
  return (
    <section aria-labelledby={titleId} className="flex min-w-0 flex-col gap-3 lg:gap-4">
      <div className="flex flex-wrap items-baseline gap-x-2.5">
        <h2 id={titleId} className="text-2xl leading-7">
          {title}
        </h2>
        <p className="font-hand text-[22px] leading-none font-semibold text-hand">{kicker}</p>
      </div>
      {children}
    </section>
  )
}
