'use client'

import { ExternalLink } from 'lucide-react'
import { useState } from 'react'
import { useFormContext, useWatch } from 'react-hook-form'
import { LinkIcon, PlusIcon, TrashIcon } from '@/components/icons'
import { IconInput } from '@/components/shared/icon-input'
import { ShopOfferList } from '@/components/shared/shop-offer-list'
import { Button } from '@/components/ui/button'
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { getShopHost } from '@/features/add-gift/add-gift'
import { parseProductUrl } from '@/features/add-gift/add-gift.input-schemas'
import type { GiftFormOutput, GiftFormValues } from '@/features/add-gift/add-gift.input-schemas'
import { listWhereToBuy } from '@/features/item-sheet/item-sheet'
import type { PublicListItem } from '@/features/public-list/public-list'
import { useFormatPrice } from '@/lib/i18n/use-format-price'
import { useTranslate } from '@/lib/i18n/use-translate'
import { NEW_TAB_TARGET, SHOP_LINK_REL } from '@/lib/shop-link'
import type { GiftFormControl } from './gift-form-fields'

const LUCIDE_BRAND_STROKE_WIDTH = 1.75

interface WhereToBuyProps {
  control: GiftFormControl
  listItem: PublicListItem
}

export function WhereToBuy({ control, listItem }: WhereToBuyProps): React.JSX.Element {
  const t = useTranslate()
  const formatPrice = useFormatPrice()
  const sourceUrl = useWatch({ control, name: 'sourceUrl' })
  const [isAddingShop, setIsAddingShop] = useState(false)
  const customUrl = parseProductUrl(sourceUrl)
  return (
    <section className="flex min-w-0 flex-col gap-3 rounded-[18px] bg-sunken p-3 lg:rounded-[22px] lg:p-4">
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
      {customUrl !== null && !isAddingShop ? (
        <CustomShopRow
          url={customUrl}
          onRemove={() => {
            setIsAddingShop(false)
          }}
        />
      ) : null}
      {customUrl === null && !isAddingShop ? (
        <Button
          variant="ghost"
          size="sm"
          className="self-start shadow-none"
          onClick={() => {
            setIsAddingShop(true)
          }}
        >
          <PlusIcon />
          {t('item_sheet.add_shop')}
        </Button>
      ) : null}
      {isAddingShop ? <ShopLinkField control={control} /> : null}
    </section>
  )
}

interface CustomShopRowProps {
  url: string
  onRemove: () => void
}

function CustomShopRow({ url, onRemove }: CustomShopRowProps): React.JSX.Element {
  const t = useTranslate()
  const { setValue } = useFormContext<GiftFormValues, unknown, GiftFormOutput>()
  const shopHost = getShopHost(url)
  return (
    <div className="flex min-h-11 items-center gap-2 border-t border-rule pt-2">
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-sm font-semibold">{shopHost}</span>
        <span className="text-small text-muted-foreground">{t('item_sheet.your_link')}</span>
      </span>
      <Button asChild variant="ghost" size="icon-sm" className="shadow-none">
        <a href={url} target={NEW_TAB_TARGET} rel={SHOP_LINK_REL}>
          <ExternalLink aria-hidden="true" strokeWidth={LUCIDE_BRAND_STROKE_WIDTH} />
          <span className="sr-only">{t('item_sheet.open_shop', { shop: shopHost })}</span>
        </a>
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        className="shadow-none hover:bg-danger-soft hover:text-danger"
        onClick={() => {
          setValue('sourceUrl', '', { shouldDirty: true })
          onRemove()
        }}
      >
        <TrashIcon />
        <span className="sr-only">{t('item_sheet.remove_shop', { shop: shopHost })}</span>
      </Button>
    </div>
  )
}

interface ShopLinkFieldProps {
  control: GiftFormControl
}

function ShopLinkField({ control }: ShopLinkFieldProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <FormField
      control={control}
      name="sourceUrl"
      render={({ field }) => (
        <FormItem>
          <FormLabel>{t('item_sheet.details.link_label')}</FormLabel>
          <FormControl>
            <IconInput
              icon={LinkIcon}
              type="url"
              inputMode="url"
              autoComplete="off"
              autoFocus
              placeholder={t('item_sheet.details.link_placeholder')}
              className="rounded-pill font-mono text-sm"
              {...field}
            />
          </FormControl>
          <FormDescription>{t('item_sheet.details.link_hint')}</FormDescription>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}
