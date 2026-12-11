'use client'

import { Confetti } from '@/components/shared/confetti'
import { Button } from '@/components/ui/button'
import { CancelReservedGiftButton } from '@/features/reserve/components/cancel-reserved-gift-button'
import { ManageLinkCard } from '@/features/reserve/components/manage-link-card'
import { ShopButton } from '@/features/reserve/components/shop-button'
import type { ReserveConfirmation } from '@/features/reserve/hooks/use-reserve-flow'
import type { PublicListItem } from '@/features/public-list/public-list'
import { useTranslate } from '@/lib/i18n/use-translate'

interface ReservedConfirmationProps {
  listSlug: string
  listItem: PublicListItem
  ownerName: string | null
  confirmation: ReserveConfirmation | null
  onBackToList: () => void
  onCancelled: () => void
}

export function ReservedConfirmation({
  listSlug,
  listItem,
  ownerName,
  confirmation,
  onBackToList,
  onCancelled,
}: ReservedConfirmationProps): React.JSX.Element {
  const t = useTranslate()
  const manageUrl = confirmation?.manageUrl ?? null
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
      <Button variant="ghost" className="w-full" onClick={onBackToList}>
        {t('reserve.done.back_to_list')}
      </Button>
      {confirmation === null ? null : (
        <CancelReservedGiftButton
          listSlug={listSlug}
          confirmation={confirmation}
          onCancelled={onCancelled}
        />
      )}
    </>
  )
}

function ignoreDone(): void {
  return undefined
}
