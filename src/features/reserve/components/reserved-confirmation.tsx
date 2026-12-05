'use client'

import { Confetti } from '@/components/shared/confetti'
import { Button } from '@/components/ui/button'
import { ReservationFeedback } from '@/features/feedback/components/reservation-feedback'
import { ManageLinkCard } from '@/features/reserve/components/manage-link-card'
import { ShopButton } from '@/features/reserve/components/shop-button'
import type { PublicListItem } from '@/features/public-list/public-list'
import { useTranslate } from '@/lib/i18n/use-translate'

interface ReservedConfirmationProps {
  listItem: PublicListItem
  ownerName: string | null
  manageUrl: string | null
  onBackToList: () => void
}

export function ReservedConfirmation({
  listItem,
  ownerName,
  manageUrl,
  onBackToList,
}: ReservedConfirmationProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <>
      <Confetti onDone={ignoreDone} />
      <p className="text-center text-[15px] leading-[22px] text-muted-foreground">
        {ownerName === null
          ? t('reserve.done.description_no_owner')
          : t('reserve.done.description', { owner: ownerName })}
      </p>
      <ShopButton listItem={listItem} />
      {manageUrl === null ? null : <ManageLinkCard manageUrl={manageUrl} />}
      <ReservationFeedback />
      <Button variant="ghost" className="w-full" onClick={onBackToList}>
        {t('reserve.done.back_to_list')}
      </Button>
    </>
  )
}

function ignoreDone(): void {
  return undefined
}
