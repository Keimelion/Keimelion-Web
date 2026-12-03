'use client'

import { useState } from 'react'
import type {
  ReservationsCreateRequestInput,
  ReservationsCreateResponseParsed,
} from '@keimelion/sdk/schemas'
import { getRemainingQuantity } from '@/features/public-list/public-list'
import type { PublicListItem } from '@/features/public-list/public-list'
import { useReserveGift } from '@/features/reserve/hooks/use-reserve-gift'
import type { ReserveGiftMutation } from '@/features/reserve/hooks/use-reserve-gift'
import { buildManageReservationUrl } from '@/features/reserve/manage-reservation-url'
import { ReserveErrorKinds, resolveReserveError } from '@/features/reserve/reserve-errors'
import type { ReserveError } from '@/features/reserve/reserve-errors'
import type { GuestReservationInput } from '@/features/reserve/reserve.input-schemas'

export const ReserveSteps = {
  CHOOSE: 'choose',
  GUEST: 'guest',
  DONE: 'done',
  CONFLICT: 'conflict',
} as const

export type ReserveStep = (typeof ReserveSteps)[keyof typeof ReserveSteps]

const MIN_QUANTITY = 1

export interface ReserveConfirmation {
  reserverName: string | null
  manageUrl: string | null
}

interface ReserveFlowInput {
  listSlug: string
  listItem: PublicListItem
  onReserved: (listItemId: string) => void
}

export interface ReserveFlow {
  step: ReserveStep
  goTo: (step: ReserveStep) => void
  quantity: number
  maxQuantity: number
  setQuantity: (quantity: number) => void
  confirmation: ReserveConfirmation | null
  isPending: boolean
  reserve: (guest: GuestReservationInput | null, onFailure: (error: ReserveError) => void) => void
}

export function useReserveFlow({ listSlug, listItem, onReserved }: ReserveFlowInput): ReserveFlow {
  const [selectedStep, goTo] = useState<ReserveStep>(ReserveSteps.CHOOSE)
  const [requestedQuantity, setQuantity] = useState(MIN_QUANTITY)
  const reserveMutation = useReserveGift({ listSlug, onReserved })
  const maxQuantity = Math.max(MIN_QUANTITY, getRemainingQuantity(listItem))
  const quantity = Math.min(requestedQuantity, maxQuantity)
  return {
    step: resolveStep(selectedStep, reserveMutation),
    goTo,
    quantity,
    maxQuantity,
    setQuantity,
    confirmation: reserveMutation.data === undefined ? null : toConfirmation(reserveMutation.data),
    isPending: reserveMutation.isPending,
    reserve: (guest, onFailure) => {
      reserveMutation.mutate(buildReservationRequest({ listItem, quantity, guest }), {
        onError: (error) => {
          onFailure(resolveReserveError(error))
        },
      })
    },
  }
}

function resolveStep(
  selectedStep: ReserveStep,
  { isSuccess, error }: ReserveGiftMutation,
): ReserveStep {
  if (isSuccess) return ReserveSteps.DONE
  if (error !== null && resolveReserveError(error).kind === ReserveErrorKinds.CONFLICT) {
    return ReserveSteps.CONFLICT
  }
  return selectedStep
}

interface ReservationRequestInput {
  listItem: PublicListItem
  quantity: number
  guest: GuestReservationInput | null
}

function buildReservationRequest({
  listItem,
  quantity,
  guest,
}: ReservationRequestInput): ReservationsCreateRequestInput {
  return {
    listItemId: listItem.id,
    quantityBooked: quantity,
    reserverName: guest?.reserverName ?? null,
    reserverEmail: guest?.reserverEmail ?? null,
  }
}

function toConfirmation({
  reservation,
  token,
}: ReservationsCreateResponseParsed): ReserveConfirmation {
  return {
    reserverName: reservation.reserverName,
    manageUrl: token === undefined ? null : buildManageReservationUrl(reservation.id, token),
  }
}
