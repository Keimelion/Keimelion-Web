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
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-[18px] border-2 border-rule/60 bg-raised px-3.5 py-3 lg:flex-nowrap lg:gap-[22px] lg:rounded-[24px] lg:px-[26px] lg:py-[22px]">
      <WrappedGift
        paper={OccasionPapers.ROSE}
        pattern={GiftPatterns.DOTS}
        mode={WrappedGiftModes.STATIC}
        onDone={ignoreDone}
        className="size-[52px] shrink-0 -rotate-8 opacity-35 lg:size-[76px]"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h3 className="text-base leading-5 lg:text-xl">{t('my_reservations.empty.title')}</h3>
        <p className="text-[13px] leading-[18px] text-muted-foreground lg:text-[15px] lg:leading-[22px]">
          {t('my_reservations.empty.description')}
        </p>
      </div>
      <p className="ml-auto shrink-0 -rotate-4 font-hand text-[22px] leading-none font-semibold text-hand">
        {t('my_reservations.empty.sign_off')}
      </p>
    </div>
  )
}

function ignoreDone(): void {
  return undefined
}
