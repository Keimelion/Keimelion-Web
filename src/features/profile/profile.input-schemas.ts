import { z } from 'zod'
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from '@keimelion/sdk/schemas'
import {
  emailInputSchema,
  newPasswordInputSchema,
  optionalUsernameInputSchema,
  usernameInputSchema,
} from '@/features/auth/auth.input-schemas'
import { LOCALES } from '@/lib/i18n/locale'
import { translate } from '@/lib/i18n/translate'

export function buildPersonalInfoInputSchema(isUsernameOptional: boolean) {
  return z.object({
    username: isUsernameOptional ? optionalUsernameInputSchema : usernameInputSchema,
    locale: z.enum(LOCALES),
  })
}

export type PersonalInfoFormValues = z.input<ReturnType<typeof buildPersonalInfoInputSchema>>

export type PersonalInfoInput = z.output<ReturnType<typeof buildPersonalInfoInputSchema>>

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

export const setPasswordInputSchema = z
  .object({
    newPassword: z
      .string()
      .min(MIN_PASSWORD_LENGTH, {
        error: () => translate('profile.set_password.too_short', { min: MIN_PASSWORD_LENGTH }),
      })
      .max(MAX_PASSWORD_LENGTH, {
        error: () => translate('auth.fields.password_too_long', { max: MAX_PASSWORD_LENGTH }),
      }),
    confirmation: z.string(),
  })
  .refine((values) => values.newPassword === values.confirmation, {
    path: ['confirmation'],
    error: () => translate('profile.set_password.mismatch'),
    when: ({ value }) => value !== undefined,
  })

export type SetPasswordInput = z.infer<typeof setPasswordInputSchema>

export const unlinkProviderInputSchema = z.object({
  currentPassword: z.string().min(1, { error: () => translate('auth.fields.password_required') }),
})

export type UnlinkProviderInput = z.infer<typeof unlinkProviderInputSchema>

export function buildChangeEmailInputSchema(currentEmail: string) {
  return z.object({
    newEmail: emailInputSchema.refine((email) => email !== currentEmail.toLowerCase(), {
      error: () => translate('profile.email.unchanged'),
    }),
    currentPassword: z.string().min(1, { error: () => translate('auth.fields.password_required') }),
  })
}

export type ChangeEmailInput = z.infer<ReturnType<typeof buildChangeEmailInputSchema>>

export type ChangePasswordInput = z.infer<typeof changePasswordInputSchema>
