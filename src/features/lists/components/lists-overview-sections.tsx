'use client'

import { useId } from 'react'
import { FriendsLists } from '@/features/lists/components/friends-lists'
import { MyReservations } from '@/features/my-reservations/components/my-reservations'
import { MyReservationsLayouts } from '@/features/my-reservations/my-reservations'
import { useTranslate } from '@/lib/i18n/use-translate'

export function ReservationsSection(): React.JSX.Element {
  const t = useTranslate()
  return (
    <OverviewSection
      title={t('profile.sections.reservations')}
      kicker={t('profile.reservations.kicker')}
    >
      <MyReservations layout={MyReservationsLayouts.SECTION} />
    </OverviewSection>
  )
}

export function FriendsListsSection(): React.JSX.Element {
  const t = useTranslate()
  return (
    <OverviewSection
      title={t('lists.overview.friends')}
      kicker={t('lists.overview.friends_kicker')}
    >
      <FriendsLists />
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
        <h2 id={titleId} className="text-2xl leading-7 lg:text-[26px]">
          {title}
        </h2>
        <p className="font-hand text-[22px] leading-none font-semibold text-hand lg:text-2xl">
          {kicker}
        </p>
      </div>
      {children}
    </section>
  )
}
