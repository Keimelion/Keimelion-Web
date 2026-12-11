'use client'

import { THUMB_CARD_BOX_CLASS_NAME, ThumbSizes } from '@/components/shared/thumb'
import { WrappedGift } from '@/components/shared/wrapped-gift'
import type { WrappedGiftMode } from '@/components/shared/wrapped-gift'
import { ItemThumb } from '@/features/public-list/components/item-thumb'
import type { PublicListItem } from '@/features/public-list/public-list'
import { getGiftPattern } from '@/lib/occasions/gift-pattern'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'
import { cn } from '@/lib/utils'

interface GiftThumbProps {
  listItem: PublicListItem
  paper: OccasionPaper
  wrapMode: WrappedGiftMode | null
  onWrapDone: (() => void) | null
  className: string
}

export function GiftThumb({
  listItem,
  paper,
  wrapMode,
  onWrapDone,
  className,
}: GiftThumbProps): React.JSX.Element {
  const thumb = <ItemThumb listItem={listItem} size={ThumbSizes.CARD} />
  if (wrapMode === null) return <span className={cn('shrink-0', className)}>{thumb}</span>
  return (
    <WrappedGift
      paper={paper}
      pattern={getGiftPattern(listItem.id)}
      mode={wrapMode}
      onDone={onWrapDone ?? ignoreDone}
      isWideOnDesktop
      className={cn('shrink-0', THUMB_CARD_BOX_CLASS_NAME, className)}
    >
      {thumb}
    </WrappedGift>
  )
}

function ignoreDone(): void {
  return undefined
}
