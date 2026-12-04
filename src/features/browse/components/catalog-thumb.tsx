import { Thumb, ThumbSizes } from '@/components/shared/thumb'
import type { ThumbSize } from '@/components/shared/thumb'
import type { CatalogItem } from '@/features/browse/browse'
import { getCategoryIcon } from '@/features/public-list/category-icon'
import { getItemPaper } from '@/lib/occasions/occasion-paper'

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
        paper={getItemPaper(item.id)}
        icon={getCategoryIcon(item.categories.map(({ slug }) => slug))}
      />
    )
  }
  const source = LARGE_PHOTO_SIZES.has(size) ? item.image.urls.lg : item.image.urls.md
  return <Thumb kind="photo" size={size} src={source} alt={item.name} />
}
