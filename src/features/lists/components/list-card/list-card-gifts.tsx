import { ThumbSizes } from '@/components/shared/thumb'
import { ItemThumb } from '@/features/public-list/components/item-thumb'
import type { PublicListItem } from '@/features/public-list/public-list'
import { useTranslate } from '@/lib/i18n/use-translate'

const MAX_VISIBLE_GIFTS = 3

interface ListCardGiftsProps {
  gifts: readonly PublicListItem[]
  isJustCreated: boolean
}

export function ListCardGifts({ gifts, isJustCreated }: ListCardGiftsProps): React.JSX.Element {
  const t = useTranslate()
  if (isJustCreated && gifts.length === 0) {
    return <p className="text-sm font-semibold">{t('lists.card.ready_for_first_gift')}</p>
  }
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1">
      {gifts.length === 0 ? null : (
        <div aria-hidden="true" className="flex gap-1">
          {gifts.slice(0, MAX_VISIBLE_GIFTS).map((gift) => (
            <span
              key={gift.id}
              className="transition-[translate] duration-400 ease-spring nth-2:delay-50 nth-3:delay-100 motion-safe:group-hover/card:-translate-y-[5px]"
            >
              <ItemThumb listItem={gift} size={ThumbSizes.XS} />
            </span>
          ))}
        </div>
      )}
      <p className="font-mono text-label font-normal tracking-normal whitespace-nowrap text-muted-foreground">
        {t('lists.card.gift_count', { count: gifts.length })}
      </p>
    </div>
  )
}
