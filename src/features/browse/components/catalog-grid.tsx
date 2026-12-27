'use client'

import { resolvePromoCardSlot } from '@/features/browse/browse'
import type { CatalogItem } from '@/features/browse/browse'
import type { ProductSheetState } from '@/features/browse/hooks/use-product-sheet'
import { useMyListsLibrary } from '@/features/lists/hooks/use-my-lists-library'
import { useTranslate } from '@/lib/i18n/use-translate'
import { ProductCard } from './product-card'
import { ProductGrid } from './product-grid'
import { PromoCard } from './promo-card'

interface CatalogGridProps {
  items: readonly CatalogItem[]
  sheet: ProductSheetState
}

export function CatalogGrid({ items, sheet }: CatalogGridProps): React.JSX.Element {
  const t = useTranslate()
  const { listIdsByItemId } = useMyListsLibrary()
  const promoSlot = resolvePromoCardSlot(items.length)
  const renderCard = (item: CatalogItem): React.JSX.Element => (
    <ProductCard
      key={item.id}
      item={item}
      isInMyLists={listIdsByItemId.has(item.id)}
      isJustAdded={sheet.addedItemIds.has(item.id)}
      onOpen={() => {
        sheet.openDetails(item)
      }}
      onAdd={() => {
        sheet.openAdd(item)
      }}
    />
  )
  return (
    <ProductGrid label={t('browse.catalog.grid_label')}>
      {items.slice(0, promoSlot.position).map(renderCard)}
      <PromoCard columnSpan={promoSlot.columnSpan} />
      {items.slice(promoSlot.position).map(renderCard)}
    </ProductGrid>
  )
}
