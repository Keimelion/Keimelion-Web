'use client'

import { ShopOfferList } from '@/components/shared/shop-offer-list'
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { IconInput } from '@/components/shared/icon-input'
import { LinkIcon } from '@/components/icons'
import { listWhereToBuy } from '@/features/item-sheet/item-sheet'
import type { PublicListItem } from '@/features/public-list/public-list'
import { useFormatPrice } from '@/lib/i18n/use-format-price'
import { useTranslate } from '@/lib/i18n/use-translate'
import type { GiftFormControl } from './gift-form-fields'

interface ShopLinksSectionProps {
  control: GiftFormControl
  listItem: PublicListItem
}

export function ShopLinksSection({ control, listItem }: ShopLinksSectionProps): React.JSX.Element {
  const t = useTranslate()
  const formatPrice = useFormatPrice()
  return (
    <section className="flex min-w-0 flex-col gap-3 rounded-[18px] bg-brand-soft p-3 lg:rounded-[22px] lg:p-4">
      <ShopOfferList
        title={t('item_sheet.where_to_buy')}
        offers={listWhereToBuy(listItem).map((offer) => ({
          id: offer.id,
          shopName: offer.shopName ?? t('item_sheet.shop_unknown'),
          priceLabel:
            offer.price === null ? null : formatPrice(offer.price.amount, offer.price.currency),
          href: offer.url,
          linkLabel: t('item_sheet.offer_link', { name: listItem.name }),
        }))}
      />
      <FormField
        control={control}
        name="sourceUrl"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-on-brand-soft">
              {t('item_sheet.details.link_label')}
            </FormLabel>
            <FormControl>
              <IconInput
                icon={LinkIcon}
                type="url"
                inputMode="url"
                autoComplete="off"
                placeholder={t('item_sheet.details.link_placeholder')}
                className="font-mono text-sm"
                {...field}
              />
            </FormControl>
            <FormDescription className="text-on-brand-soft">
              {t('item_sheet.details.link_hint')}
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    </section>
  )
}
