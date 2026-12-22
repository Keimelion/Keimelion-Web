'use client'

import Image from 'next/image'
import { pickCoverUrl } from '@/features/inspiration/cover-url'
import type { InspirationList } from '@/features/inspiration/inspiration'

const NO_ALTERNATIVE_TEXT = ''

interface CoverPhotoProps {
  cover: NonNullable<InspirationList['cover']>
  sizes: string
  isPriority: boolean
}

export function CoverPhoto({ cover, sizes, isPriority }: CoverPhotoProps): React.JSX.Element {
  return (
    <Image
      src={cover.urls.md}
      loader={({ width }) => pickCoverUrl(cover.urls, width)}
      alt={NO_ALTERNATIVE_TEXT}
      fill
      priority={isPriority}
      sizes={sizes}
      className="object-cover brightness-(--photo-brightness)"
    />
  )
}
