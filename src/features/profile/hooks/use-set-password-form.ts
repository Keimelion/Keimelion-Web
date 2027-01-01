'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import type { UseFormReturn } from 'react-hook-form'
import { ErrorCode } from '@keimelion/sdk/enums'
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from '@keimelion/sdk/schemas'
import { setPassword } from '@/data-access/users/users.api'
import {
  AUTH_FORM_ROOT_ERROR,
  findRejectedField,
  resolveRequestErrorId,
} from '@/features/auth/auth-form-errors'
import type { AuthFormError } from '@/features/auth/auth-form-errors'
import { formatProviderNames } from '@/features/auth/format-provider-names'
import { SignInNoticeKinds, showSignInNotice } from '@/features/auth/sign-in-notice-store'
import { writeCurrentUser } from '@/features/profile/current-user-cache'
import { setPasswordInputSchema } from '@/features/profile/profile.input-schemas'
import type { SetPasswordInput } from '@/features/profile/profile.input-schemas'
import { hasErrorCode } from '@/lib/api-errors'
import { translate } from '@/lib/i18n/translate'
import { useLocale } from '@/lib/i18n/use-locale'
import { forgetPasswordRemoved } from '@/lib/password-removed-reminder'

const SET_PASSWORD_FIELDS = ['newPassword'] as const

type SetPasswordField = (typeof SET_PASSWORD_FIELDS)[number]

interface SetPasswordForm {
  form: UseFormReturn<SetPasswordInput>
  submit: (values: SetPasswordInput) => void
  isPending: boolean
}

export function useSetPasswordForm(onSaved: () => void): SetPasswordForm {
  const queryClient = useQueryClient()
  const locale = useLocale()
  const { mutate, isPending } = useMutation({ mutationFn: setPassword, meta: { silent: true } })
  const form = useForm<SetPasswordInput>({
    resolver: zodResolver(setPasswordInputSchema),
    mode: 'onSubmit',
    defaultValues: { newPassword: '', confirmation: '' },
  })
  const submit = ({ newPassword }: SetPasswordInput): void => {
    mutate(
      { newPassword },
      {
        onSuccess: (user) => {
          onSaved()
          writeCurrentUser(queryClient, user)
          forgetPasswordRemoved(user.id)
          showSignInNotice({
            kind: SignInNoticeKinds.PASSWORD_SET,
            providerName: formatProviderNames(user.linkedProviders, locale),
          })
        },
        onError: (error) => {
          const { field, message } = resolveSetPasswordError(error)
          form.setError(field, { message }, { shouldFocus: true })
        },
      },
    )
  }
  return { form, submit, isPending }
}

function resolveSetPasswordError(error: Error): AuthFormError<SetPasswordField> {
  if (hasErrorCode(error, ErrorCode.PASSWORD_ALREADY_SET)) {
    return { field: AUTH_FORM_ROOT_ERROR, message: translate('profile.set_password.already_set') }
  }
  if (findRejectedField(error, SET_PASSWORD_FIELDS) === null) {
    return { field: AUTH_FORM_ROOT_ERROR, message: translate(resolveRequestErrorId(error)) }
  }
  return {
    field: 'newPassword',
    message: translate('auth.fields.password_rules', {
      min: MIN_PASSWORD_LENGTH,
      max: MAX_PASSWORD_LENGTH,
    }),
  }
}
