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
      title={t('lists.overview.reservations')}
      kicker={t('lists.overview.reservations_kicker')}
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
    <section
      aria-labelledby={titleId}
      className="flex min-w-0 flex-col gap-3 min-[761px]:gap-[18px]"
    >
      <div className="flex flex-wrap items-baseline gap-x-3.5">
        <h2
          id={titleId}
          className="text-[23px] leading-7 min-[761px]:text-[32px] min-[761px]:leading-9"
        >
          {title}
        </h2>
        <p className="font-hand text-2xl leading-7 font-bold text-hand min-[761px]:text-[28px] min-[761px]:leading-8">
          {kicker}
        </p>
      </div>
      {children}
    </section>
  )
}
