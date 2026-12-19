import { z } from 'zod'
import { RESERVER_EMAIL_MAX_LENGTH, RESERVER_NAME_MAX_LENGTH } from '@keimelion/sdk/schemas'
import { translate } from '@/lib/i18n/translate'

const reserverNameInputSchema = z
  .string()
  .trim()
  .min(1, { error: () => translate('reserve.guest.name_required') })
  .max(RESERVER_NAME_MAX_LENGTH, {
    error: () => translate('reserve.guest.name_too_long', { max: RESERVER_NAME_MAX_LENGTH }),
  })

const reserverEmailInputSchema = z
  .string()
  .trim()
  .toLowerCase()
  .transform((value) => (value === '' ? null : value))
  .pipe(
    z
      .email({ error: () => translate('reserve.guest.email_invalid') })
      .max(RESERVER_EMAIL_MAX_LENGTH, { error: () => translate('reserve.guest.email_invalid') })
      .nullable(),
  )

export const guestReservationInputSchema = z.object({
  reserverName: reserverNameInputSchema,
  reserverEmail: reserverEmailInputSchema,
})

export type GuestReservationFormValues = z.input<typeof guestReservationInputSchema>

export type GuestReservationInput = z.output<typeof guestReservationInputSchema>
