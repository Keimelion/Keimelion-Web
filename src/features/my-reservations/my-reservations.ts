import type { UserReservationSummaryParsed } from '@keimelion/sdk/schemas'

export const MyReservationsLayouts = {
  SCREEN: 'screen',
  SECTION: 'section',
} as const

export type MyReservationsLayout =
  (typeof MyReservationsLayouts)[keyof typeof MyReservationsLayouts]

export type MyReservation = UserReservationSummaryParsed

export type ReservedList = MyReservation['list']

export interface ReservedListGroup {
  list: ReservedList
  reservations: readonly MyReservation[]
}

export function collectUniqueReservations(
  pages: readonly { items: readonly MyReservation[] }[],
): readonly MyReservation[] {
  const seenIds = new Set<string>()
  return pages
    .flatMap(({ items }) => items)
    .filter(({ reservation }) => {
      if (seenIds.has(reservation.id)) return false
      seenIds.add(reservation.id)
      return true
    })
}

export function groupReservationsByList(
  reservations: readonly MyReservation[],
): readonly ReservedListGroup[] {
  const groups = new Map<string, ReservedListGroup>()
  for (const reservation of reservations) {
    const group = groups.get(reservation.list.id)
    groups.set(reservation.list.id, {
      list: group?.list ?? reservation.list,
      reservations: [...(group?.reservations ?? []), reservation],
    })
  }
  return [...groups.values()]
}

export class ReservationCancelUndoneError extends Error {
  constructor() {
    super('Reservation cancel undone')
    this.name = 'ReservationCancelUndoneError'
  }
}
