'use client'

import type { ReservationDetailParsed } from '@keimelion/sdk/schemas'
import { Thumb, ThumbSizes } from '@/components/shared/thumb'
import { WrappedGift } from '@/components/shared/wrapped-gift'
import type { WrappedGiftMode } from '@/components/shared/wrapped-gift'
import type { ReservedGiftContext } from '@/features/manage-reservation/hooks/use-reserved-gift-context'
import { getCategoryIcon } from '@/features/public-list/category-icon'
import { ItemThumb } from '@/features/public-list/components/item-thumb'
import { getGiftPattern } from '@/lib/occasions/gift-pattern'
import { getItemPaper, getOccasionPaper } from '@/lib/occasions/occasion-paper'

const NO_CATEGORIES: readonly string[] = []

interface ReservedGiftArtProps {
  reservation: ReservationDetailParsed
  context: ReservedGiftContext
  mode: WrappedGiftMode
}

export function ReservedGiftArt({
  reservation,
  context,
  mode,
}: ReservedGiftArtProps): React.JSX.Element {
  return (
    <span aria-hidden="true" className="block">
      <WrappedGift
        paper={getOccasionPaper(context.occasion?.slug ?? null)}
        pattern={getGiftPattern(reservation.listItem.id)}
        mode={mode}
        onDone={ignoreDone}
      >
        {context.listItem === null ? (
          <ReservationThumb reservation={reservation} />
        ) : (
          <ItemThumb listItem={context.listItem} size={ThumbSizes.LG} />
        )}
      </WrappedGift>
    </span>
  )
}

function ignoreDone(): void {
  return undefined
}

interface ReservationThumbProps {
  reservation: ReservationDetailParsed
}

function ReservationThumb({ reservation }: ReservationThumbProps): React.JSX.Element {
  const { id, item } = reservation.listItem
  if (item.image === null) {
    return (
      <Thumb
        kind="drawing"
        size={ThumbSizes.LG}
        paper={getItemPaper(id)}
        icon={getCategoryIcon(NO_CATEGORIES)}
      />
    )
  }
  return <Thumb kind="photo" size={ThumbSizes.LG} src={item.image.urls.sm} alt={item.name} />
}
