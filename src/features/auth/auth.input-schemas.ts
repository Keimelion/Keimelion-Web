import { z } from 'zod'
import {
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
  USERNAME_MAX_LENGTH,
  USERNAME_REGEX,
  resetPasswordRequestSchema,
  usersConfirmEmailChangeRequestSchema,
  verifyEmailRequestSchema,
} from '@keimelion/sdk/schemas'
import { translate } from '@/lib/i18n/translate'
import { readLinkToken } from '@/lib/url-fragment'

export const emailInputSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, { error: () => translate('auth.fields.email_required') })
  .pipe(z.email({ error: () => translate('auth.fields.email_invalid') }))

export const newPasswordInputSchema = z
  .string()
  .min(MIN_PASSWORD_LENGTH, {
    error: () => translate('auth.fields.password_too_short', { min: MIN_PASSWORD_LENGTH }),
  })
  .max(MAX_PASSWORD_LENGTH, {
    error: () => translate('auth.fields.password_too_long', { max: MAX_PASSWORD_LENGTH }),
  })

export const usernameInputSchema = z
  .string()
  .trim()
  .max(USERNAME_MAX_LENGTH, {
    error: () => translate('auth.fields.username_too_long', { max: USERNAME_MAX_LENGTH }),
  })
  .regex(USERNAME_REGEX, { error: () => translate('auth.fields.username_invalid') })

export const optionalUsernameInputSchema = z
  .string()
  .trim()
  .transform((username) => (username === '' ? null : username))
  .pipe(usernameInputSchema.nullable())

export const resendVerificationInputSchema = z.object({ email: emailInputSchema })

export type ResendVerificationInput = z.infer<typeof resendVerificationInputSchema>

export const loginInputSchema = z.object({
  email: emailInputSchema,
  password: z.string().min(1, { error: () => translate('auth.fields.password_required') }),
})

export type LoginInput = z.infer<typeof loginInputSchema>

export const signupInputSchema = z.object({
  username: optionalUsernameInputSchema,
  email: emailInputSchema,
  password: newPasswordInputSchema,
})

export type SignupFormValues = z.input<typeof signupInputSchema>

export type SignupInput = z.output<typeof signupInputSchema>

export const forgotPasswordInputSchema = z.object({ email: emailInputSchema })

export type ForgotPasswordInput = z.infer<typeof forgotPasswordInputSchema>

export const resetPasswordInputSchema = z
  .object({ password: newPasswordInputSchema, confirmation: z.string() })
  .refine((values) => values.password === values.confirmation, {
    path: ['confirmation'],
    error: () => translate('auth.fields.confirmation_mismatch'),
  })

export type ResetPasswordInput = z.infer<typeof resetPasswordInputSchema>

export function parseVerificationToken(urlFragment: string): string | null {
  const parsed = verifyEmailRequestSchema.shape.token.safeParse(readLinkToken(urlFragment))
  return parsed.success ? parsed.data : null
}

export function parseEmailChangeToken(urlFragment: string): string | null {
  const parsed = usersConfirmEmailChangeRequestSchema.shape.token.safeParse(
    readLinkToken(urlFragment),
  )
  return parsed.success ? parsed.data : null
}

export function parseResetToken(urlFragment: string): string | null {
  const parsed = resetPasswordRequestSchema.shape.passwordResetToken.safeParse(
    readLinkToken(urlFragment),
  )
  return parsed.success ? parsed.data : null
}
