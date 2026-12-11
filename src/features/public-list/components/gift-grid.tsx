'use client'

import { GiftCard } from '@/features/public-list/components/gift-card'
import type { GiftCardMode } from '@/features/public-list/gift-card-view'
import type { PublicListItem } from '@/features/public-list/public-list'
import { useTranslate } from '@/lib/i18n/use-translate'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'

interface GiftGridProps {
  items: readonly PublicListItem[]
  paper: OccasionPaper
  mode: GiftCardMode
}

export function GiftGrid({ items, paper, mode }: GiftGridProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <ul
      aria-label={t('public_list.items.label')}
      className="flex min-w-0 flex-col gap-2 lg:grid lg:grid-cols-2 lg:gap-[18px] min-[85rem]:grid-cols-3"
    >
      {items.map((listItem) => (
        <GiftCard key={listItem.id} listItem={listItem} paper={paper} mode={mode} />
      ))}
    </ul>
  )
}
