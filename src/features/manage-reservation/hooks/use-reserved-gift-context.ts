'use client'

import type { OccasionTypeSummaryParsed, ReservationDetailParsed } from '@keimelion/sdk/schemas'
import { useOccasionTypes } from '@/features/lists/hooks/use-occasion-types'
import { usePublicList } from '@/features/public-list/hooks/use-public-list'
import type { PublicListItem } from '@/features/public-list/public-list'
import { fromCalendarDate } from '@/lib/calendar-date'

export interface ReservedGiftContext {
  listItem: PublicListItem | null
  occasion: OccasionTypeSummaryParsed | null
  eventDay: Date | null
  isLoading: boolean
}

export function useReservedGiftContext(reservation: ReservationDetailParsed): ReservedGiftContext {
  const publicListQuery = usePublicList(reservation.list.slug)
  const occasionTypesQuery = useOccasionTypes()
  const list = publicListQuery.data ?? null
  const occasionTypeId = list?.occasionTypeId ?? null
  return {
    listItem: list?.items.find(({ id }) => id === reservation.listItem.id) ?? null,
    occasion: occasionTypesQuery.data?.find(({ id }) => id === occasionTypeId) ?? null,
    eventDay: readEventDay(list?.eventDate ?? null),
    isLoading: publicListQuery.isPending,
  }
}

function readEventDay(eventDate: string | null): Date | null {
  return eventDate === null ? null : fromCalendarDate(new Date(eventDate))
}
