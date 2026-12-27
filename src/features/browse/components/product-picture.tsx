import Image from 'next/image'
import type { CatalogItem } from '@/features/browse/browse'
import { getCategoryLook } from '@/features/browse/category-look'
import { cn } from '@/lib/utils'

const PHOTO_SIZES = '(min-width: 1024px) 300px, 50vw'

interface ProductPictureProps {
  item: CatalogItem
  children: React.ReactNode
}

export function ProductPicture({ item, children }: ProductPictureProps): React.JSX.Element {
  const look = getCategoryLook(item.categories.map(({ slug }) => slug))
  const CategoryObject = look.object
  return (
    <span
      className={cn(
        'relative flex h-[138px] items-center justify-center overflow-hidden rounded-[17px] lg:h-[210px]',
        look.colorClassName,
      )}
    >
      {item.image === null ? (
        <>
          <span className="absolute size-28 rounded-pill bg-object-cream/50 lg:size-[166px]" />
          <CategoryObject className="product-motion relative size-[94px] lg:size-[138px]" />
        </>
      ) : (
        <span className="product-motion relative h-[82%] w-[78%] overflow-hidden rounded-xl bg-photo-surface brightness-(--photo-brightness)">
          <Image
            src={item.image.urls.md}
            alt=""
            fill
            unoptimized
            sizes={PHOTO_SIZES}
            className="object-contain p-[6%]"
          />
        </span>
      )}
      {children}
    </span>
  )
}
