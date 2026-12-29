import { Thumb, ThumbSizes } from '@/components/shared/thumb'
import type { ThumbSize } from '@/components/shared/thumb'
import { getGiftThumbStyle } from '@/lib/gift-thumb'
import type { PublicListItem } from '@/features/public-list/public-list'

const LARGE_PHOTO_SIZES: ReadonlySet<ThumbSize> = new Set([ThumbSizes.CARD])

interface ItemThumbProps {
  listItem: PublicListItem
  size: ThumbSize
  className?: string | undefined
}

export function ItemThumb({ listItem, size, className }: ItemThumbProps): React.JSX.Element {
  const { image } = listItem.item
  if (image === null) {
    return (
      <Thumb
        kind="drawing"
        size={size}
        className={className}
        {...getGiftThumbStyle(listItem.item.categories.map(({ slug }) => slug))}
      />
    )
  }
  const source = LARGE_PHOTO_SIZES.has(size) ? image.urls.md : image.urls.sm
  return <Thumb kind="photo" size={size} src={source} alt={listItem.name} className={className} />
}
