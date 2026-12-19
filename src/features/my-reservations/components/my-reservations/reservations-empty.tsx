'use client'

import { GiftIcon } from '@/components/icons'
import { EmptyState } from '@/components/shared/empty-state'
import { WrappedGift, WrappedGiftModes } from '@/components/shared/wrapped-gift'
import {
  QUIET_ICON_CLASS_NAME,
  QuietPlaceholder,
} from '@/features/lists/components/quiet-placeholder'
import { MyReservationsLayouts } from '@/features/my-reservations/my-reservations'
import type { MyReservationsLayout } from '@/features/my-reservations/my-reservations'
import { useTranslate } from '@/lib/i18n/use-translate'
import { GiftPatterns } from '@/lib/occasions/gift-pattern'
import { OccasionPapers } from '@/lib/occasions/occasion-paper'

interface ReservationsEmptyProps {
  layout: MyReservationsLayout
}

export function ReservationsEmpty({ layout }: ReservationsEmptyProps): React.JSX.Element {
  const t = useTranslate()
  if (layout === MyReservationsLayouts.SECTION) return <ReservationsEmptyBand />
  return (
    <EmptyState
      art={
        <WrappedGift
          paper={OccasionPapers.MUSTARD}
          pattern={GiftPatterns.DOTS}
          mode={WrappedGiftModes.STATIC}
          onDone={ignoreDone}
          className="h-[88px] w-[100px] opacity-50"
        />
      }
      title={t('my_reservations.empty.title')}
      description={t('my_reservations.empty.description')}
      action={
        <p className="font-hand text-2xl leading-none font-semibold text-hand">
          {t('my_reservations.empty.sign_off')}
        </p>
      }
    />
  )
}

function ReservationsEmptyBand(): React.JSX.Element {
  const t = useTranslate()
  return (
    <QuietPlaceholder
      paper={OccasionPapers.MINT}
      icon={<GiftIcon className={QUIET_ICON_CLASS_NAME} />}
      title={t('my_reservations.empty.title')}
      body={t('my_reservations.empty.description')}
    />
  )
}

function ignoreDone(): void {
  return undefined
}
