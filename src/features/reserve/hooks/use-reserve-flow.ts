'use client'

import { useState } from 'react'
import type {
  ReservationsCreateRequestInput,
  ReservationsCreateResponseParsed,
} from '@keimelion/sdk/schemas'
import { getRemainingQuantity } from '@/features/public-list/public-list'
import type { PublicListItem } from '@/features/public-list/public-list'
import { useReserveGift } from '@/features/reserve/hooks/use-reserve-gift'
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
  const [step, setStep] = useState<ReserveStep>(ReserveSteps.CHOOSE)
  const [quantity, setQuantity] = useState(MIN_QUANTITY)
  const [confirmation, setConfirmation] = useState<ReserveConfirmation | null>(null)
  const reserveMutation = useReserveGift(listSlug)
  const reserve: ReserveFlow['reserve'] = (guest, onFailure) => {
    reserveMutation.mutate(buildReservationRequest({ listItem, quantity, guest }), {
      onSuccess: (response) => {
        setConfirmation(toConfirmation(response))
        setStep(ReserveSteps.DONE)
        onReserved(listItem.id)
      },
      onError: (error) => {
        const reserveError = resolveReserveError(error)
        if (reserveError.kind === ReserveErrorKinds.CONFLICT) setStep(ReserveSteps.CONFLICT)
        onFailure(reserveError)
      },
    })
  }
  return {
    step,
    goTo: setStep,
    quantity,
    maxQuantity: Math.max(MIN_QUANTITY, getRemainingQuantity(listItem)),
    setQuantity,
    confirmation,
    isPending: reserveMutation.isPending,
    reserve,
  }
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
