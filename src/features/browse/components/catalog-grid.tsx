'use client'

import { resolvePromoCardSlot } from '@/features/browse/browse'
import type { CatalogItem } from '@/features/browse/browse'
import { useExtensionPromotion } from '@/features/browse/hooks/use-extension-promotion'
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

export function CatalogGrid({ items, sheet }: CatalogGridProps): React.JSX.Element | null {
  const t = useTranslate()
  const { listIdsByItemId } = useMyListsLibrary()
  const storeUrl = useExtensionPromotion()
  if (items.length === 0 && storeUrl === null) return null
  const promoSlot = resolvePromoCardSlot(items.length)
  const renderCard = (item: CatalogItem): React.JSX.Element => (
    <ProductCard
      key={item.id}
      item={item}
      isInMyLists={listIdsByItemId.has(item.id)}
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
      {storeUrl === null ? null : (
        <PromoCard storeUrl={storeUrl} columnSpan={promoSlot.columnSpan} />
      )}
      {items.slice(promoSlot.position).map(renderCard)}
    </ProductGrid>
  )
}
