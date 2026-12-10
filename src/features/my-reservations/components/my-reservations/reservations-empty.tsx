'use client'

import { EmptyState } from '@/components/shared/empty-state'
import { WrappedGift, WrappedGiftModes } from '@/components/shared/wrapped-gift'
import { useTranslate } from '@/lib/i18n/use-translate'
import { GiftPatterns } from '@/lib/occasions/gift-pattern'
import { OccasionPapers } from '@/lib/occasions/occasion-paper'

export function ReservationsEmpty(): React.JSX.Element {
  const t = useTranslate()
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

function ignoreDone(): void {
  return undefined
}
