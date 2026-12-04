import { ChevronRightIcon } from '@/components/icons'
import { NEW_TAB_TARGET, SHOP_LINK_REL } from '@/lib/shop-link'
import { cn } from '@/lib/utils'

const OFFER_ROW_CLASS_NAME =
  'flex min-h-11 items-center justify-between gap-3 py-2.5 shadow-[inset_0_-1px_0_var(--rule)]'

interface ShopOfferListEntry {
  id: string
  shopName: string
  priceLabel: string | null
  href: string | null
  linkLabel: string
}

interface ShopOfferListProps {
  title: string
  offers: readonly ShopOfferListEntry[]
}

export function ShopOfferList({ title, offers }: ShopOfferListProps): React.JSX.Element | null {
  if (offers.length === 0) return null
  return (
    <section className="flex flex-col">
      <h3 className="font-mono text-label tracking-normal text-muted-foreground uppercase">
        {title}
      </h3>
      <ul>
        {offers.map((offer) => (
          <ShopOfferRow key={offer.id} offer={offer} />
        ))}
      </ul>
    </section>
  )
}

interface ShopOfferRowProps {
  offer: ShopOfferListEntry
}

function ShopOfferRow({ offer }: ShopOfferRowProps): React.JSX.Element {
  const content = (
    <>
      <span className="min-w-0 truncate text-sm font-semibold">{offer.shopName}</span>
      <span className="flex shrink-0 items-center gap-2">
        {offer.priceLabel === null ? null : (
          <span className="font-mono text-sm">{offer.priceLabel}</span>
        )}
        {offer.href === null ? null : <ChevronRightIcon className="size-4" />}
      </span>
    </>
  )
  if (offer.href === null) return <li className={OFFER_ROW_CLASS_NAME}>{content}</li>
  return (
    <li>
      <a
        href={offer.href}
        target={NEW_TAB_TARGET}
        rel={SHOP_LINK_REL}
        className={cn(
          OFFER_ROW_CLASS_NAME,
          'outline-none hover:text-brand focus-visible:outline-2 focus-visible:outline-focus',
        )}
      >
        {content}
        <span className="sr-only">{offer.linkLabel}</span>
      </a>
    </li>
  )
}
