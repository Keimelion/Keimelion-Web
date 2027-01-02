'use client'

import { SlidingGrid } from '@/components/shared/sliding-grid'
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
    <SlidingGrid
      label={t('public_list.items.label')}
      items={items}
      renderItem={(listItem) => <GiftCard listItem={listItem} paper={paper} mode={mode} />}
      className="grid-cols-2 gap-x-3 gap-y-[18px] lg:gap-[18px] min-[90rem]:grid-cols-3"
    />
  )
}
