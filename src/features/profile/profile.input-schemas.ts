import { z } from 'zod'
import { MAX_FIRST_NAME_LENGTH, MAX_LAST_NAME_LENGTH } from '@keimelion/sdk/schemas'
import { newPasswordInputSchema } from '@/features/auth/auth.input-schemas'
import { LOCALES } from '@/lib/i18n/locale'
import { translate } from '@/lib/i18n/translate'

export const personalInfoInputSchema = z.object({
  firstName: z
    .string()
    .trim()
    .max(MAX_FIRST_NAME_LENGTH, {
      error: () =>
        translate('profile.personal_info.first_name_too_long', { max: MAX_FIRST_NAME_LENGTH }),
    }),
  lastName: z
    .string()
    .trim()
    .max(MAX_LAST_NAME_LENGTH, {
      error: () =>
        translate('profile.personal_info.last_name_too_long', { max: MAX_LAST_NAME_LENGTH }),
    }),
  locale: z.enum(LOCALES),
})

export type PersonalInfoInput = z.infer<typeof personalInfoInputSchema>

export const changePasswordInputSchema = z
  .object({
    currentPassword: z.string().min(1, { error: () => translate('auth.fields.password_required') }),
    newPassword: newPasswordInputSchema,
    confirmation: z.string(),
  })
  .refine((values) => values.newPassword === values.confirmation, {
    path: ['confirmation'],
    error: () => translate('auth.fields.confirmation_mismatch'),
  })

export type ChangePasswordInput = z.infer<typeof changePasswordInputSchema>
