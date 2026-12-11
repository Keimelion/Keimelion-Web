'use client'

import { EmptyState } from '@/components/shared/empty-state'
import { WrappedGift, WrappedGiftModes } from '@/components/shared/wrapped-gift'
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
    <div className="flex flex-col items-center gap-4 rounded-[24px] border-2 border-rule bg-raised p-5 text-center lg:flex-row lg:gap-[22px] lg:px-[26px] lg:py-[22px] lg:text-left">
      <WrappedGift
        paper={OccasionPapers.ROSE}
        pattern={GiftPatterns.DOTS}
        mode={WrappedGiftModes.STATIC}
        onDone={ignoreDone}
        className="size-[76px] shrink-0 -rotate-8 opacity-40"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h3 className="text-xl">{t('my_reservations.empty.title')}</h3>
        <p className="text-[15px] leading-[22px] text-muted-foreground">
          {t('my_reservations.empty.description')}
        </p>
      </div>
      <p className="shrink-0 -rotate-4 font-hand text-[22px] leading-none font-semibold text-hand">
        {t('my_reservations.empty.sign_off')}
      </p>
    </div>
  )
}

function ignoreDone(): void {
  return undefined
}
