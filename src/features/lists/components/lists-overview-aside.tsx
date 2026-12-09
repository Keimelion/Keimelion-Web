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

export function ListsOverviewAside(): React.JSX.Element {
  const t = useTranslate()
  const user = useCurrentUser().data
  return (
    <div className="flex min-w-0 flex-col gap-8 lg:gap-6">
      {user === undefined ? null : (
        <PendingInvitations isEmailVerified={user.emailVerifiedAt !== null} />
      )}
      <AsideSection
        title={t('profile.sections.reservations')}
        kicker={t('profile.reservations.kicker')}
      >
        <MyReservations layout={MyReservationsLayouts.SECTION} />
      </AsideSection>
    </div>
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
    <AsideSection
      title={t('profile.sections.invitations')}
      kicker={t('profile.invitations.kicker')}
    >
      <MyInvitations layout={InvitationsLayouts.SECTION} isEmailVerified={isEmailVerified} />
    </AsideSection>
  )
}

interface AsideSectionProps {
  title: string
  kicker: string
  children: React.ReactNode
}

function AsideSection({ title, kicker, children }: AsideSectionProps): React.JSX.Element {
  const titleId = useId()
  return (
    <section aria-labelledby={titleId} className="flex min-w-0 flex-col gap-3 lg:gap-4">
      <div className="flex flex-wrap items-baseline gap-x-2.5">
        <h2 id={titleId} className="text-2xl leading-7">
          {title}
        </h2>
        <p className="font-hand text-[22px] leading-none font-semibold text-hand">{kicker}</p>
      </div>
      <Card className="flex flex-col gap-4 p-4 lg:p-5">{children}</Card>
    </section>
  )
}
