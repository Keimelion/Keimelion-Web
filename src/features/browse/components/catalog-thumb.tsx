import { Thumb, ThumbSizes } from '@/components/shared/thumb'
import type { ThumbSize } from '@/components/shared/thumb'
import type { CatalogItem } from '@/features/browse/browse'
import { getGiftThumbStyle } from '@/lib/gift-thumb'

const LARGE_PHOTO_SIZES: ReadonlySet<ThumbSize> = new Set([ThumbSizes.PRODUCT_DETAIL])

interface CatalogThumbProps {
  item: CatalogItem
  size: ThumbSize
}

export function CatalogThumb({ item, size }: CatalogThumbProps): React.JSX.Element {
  if (item.image === null) {
    return (
      <Thumb
        kind="drawing"
        size={size}
        {...getGiftThumbStyle(item.categories.map(({ slug }) => slug))}
      />
    )
  }
  const source = LARGE_PHOTO_SIZES.has(size) ? item.image.urls.lg : item.image.urls.md
  return <Thumb kind="photo" size={size} src={source} alt={item.name} />
}
