import { Thumb, ThumbSizes } from '@/components/shared/thumb'
import type { ThumbSize } from '@/components/shared/thumb'
import { getCategoryIcon } from '@/features/public-list/category-icon'
import type { PublicListItem } from '@/features/public-list/public-list'
import { getItemPaper } from '@/lib/occasions/occasion-paper'

interface ItemThumbProps {
  listItem: PublicListItem
  size: ThumbSize
}

export function ItemThumb({ listItem, size }: ItemThumbProps): React.JSX.Element {
  const { image } = listItem.item
  if (image === null) {
    return (
      <Thumb
        kind="drawing"
        size={size}
        paper={getItemPaper(listItem.id)}
        icon={getCategoryIcon(listItem.item.categories.map(({ slug }) => slug))}
      />
    )
  }
  const source = size === ThumbSizes.CARD ? image.urls.md : image.urls.sm
  return <Thumb kind="photo" size={size} src={source} alt={listItem.name} />
}
