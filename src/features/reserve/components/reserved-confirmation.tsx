'use client'

import { Confetti } from '@/components/shared/confetti'
import { Button } from '@/components/ui/button'
import { ManageLinkCard } from '@/features/reserve/components/manage-link-card'
import { getCheapestPrice, getShopUrl } from '@/features/public-list/public-list'
import type { PublicListItem } from '@/features/public-list/public-list'
import { useFormatPrice } from '@/lib/i18n/use-format-price'
import { useTranslate } from '@/lib/i18n/use-translate'

const SHOP_LINK_REL = 'sponsored noopener noreferrer'
const NEW_TAB_TARGET = '_blank'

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
      <Button variant="ghost" className="w-full" onClick={onBackToList}>
        {t('reserve.done.back_to_list')}
      </Button>
    </>
  )
}

function ignoreDone(): void {
  return undefined
}

interface ShopButtonProps {
  listItem: PublicListItem
}

function ShopButton({ listItem }: ShopButtonProps): React.JSX.Element | null {
  const t = useTranslate()
  const formatPrice = useFormatPrice()
  const shopUrl = getShopUrl(listItem)
  if (shopUrl === null) return null
  const price = getCheapestPrice(listItem)
  return (
    <Button asChild className="w-full">
      <a href={shopUrl} target={NEW_TAB_TARGET} rel={SHOP_LINK_REL}>
        {price === null
          ? t('reserve.done.go_to_shop_no_price')
          : t('reserve.done.go_to_shop', { price: formatPrice(price.amount, price.currency) })}
        <span className="sr-only"> {t('public_list.item.opens_in_new_tab')}</span>
      </a>
    </Button>
  )
}
