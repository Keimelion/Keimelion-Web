import type { ReservationDetailParsed } from '@keimelion/sdk/schemas'
import type { ReservedGiftContext } from '@/features/manage-reservation/hooks/use-reserved-gift-context'

export function getOwnerName(reservation: ReservationDetailParsed): string | null {
  return reservation.list.owner?.username ?? null
}

export function getGiftName(
  reservation: ReservationDetailParsed,
  context: ReservedGiftContext,
): string {
  return context.listItem?.name ?? reservation.listItem.item.name
}
