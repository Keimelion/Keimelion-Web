import { z } from 'zod'
import { usernameInputSchema, newPasswordInputSchema } from '@/features/auth/auth.input-schemas'
import { LOCALES } from '@/lib/i18n/locale'
import { translate } from '@/lib/i18n/translate'

export const personalInfoInputSchema = z.object({
  username: usernameInputSchema,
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
