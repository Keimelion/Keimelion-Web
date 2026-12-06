'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import type { UseFormReturn } from 'react-hook-form'
import { ErrorCode } from '@keimelion/sdk/enums'
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from '@keimelion/sdk/schemas'
import { clearSession } from '@/data-access/_shared/auth-storage'
import {
  AUTH_FORM_ROOT_ERROR,
  findRejectedField,
  resolveRequestErrorId,
} from '@/features/auth/auth-form-errors'
import type { AuthFormError } from '@/features/auth/auth-form-errors'
import {
  PasswordChangeOutcomes,
  useChangePassword,
} from '@/features/profile/hooks/use-change-password'
import { changePasswordInputSchema } from '@/features/profile/profile.input-schemas'
import type { ChangePasswordInput } from '@/features/profile/profile.input-schemas'
import { hasErrorCode } from '@/lib/api-errors'
import { AppPaths } from '@/lib/app-paths'
import { translate } from '@/lib/i18n/translate'
import { notifySuccess } from '@/lib/notify'

const CHANGE_PASSWORD_FIELDS = ['currentPassword', 'newPassword'] as const

type ChangePasswordField = (typeof CHANGE_PASSWORD_FIELDS)[number]

interface ChangePasswordFormInput {
  email: string
  onChanged: (() => void) | null
}

interface ChangePasswordForm {
  form: UseFormReturn<ChangePasswordInput>
  submit: (values: ChangePasswordInput) => void
  isPending: boolean
}

export function useChangePasswordForm({
  email,
  onChanged,
}: ChangePasswordFormInput): ChangePasswordForm {
  const changePassword = useChangePassword()
  const sendToLogin = useLoginAfterPasswordChange()
  const form = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordInputSchema),
    mode: 'onTouched',
    defaultValues: { currentPassword: '', newPassword: '', confirmation: '' },
  })
  const submit = ({ currentPassword, newPassword }: ChangePasswordInput): void => {
    changePassword.mutate(
      { email, currentPassword, newPassword },
      {
        onSuccess: (outcome) => {
          form.reset()
          if (outcome === PasswordChangeOutcomes.SESSION_ENDED) {
            sendToLogin()
            return
          }
          notifySuccess({ title: translate('profile.password.saved') })
          onChanged?.()
        },
        onError: (error) => {
          const { field, message } = resolveChangePasswordError(error)
          form.setError(field, { message }, { shouldFocus: true })
        },
      },
    )
  }
  return { form, submit, isPending: changePassword.isPending }
}

function useLoginAfterPasswordChange(): () => void {
  const queryClient = useQueryClient()
  const router = useRouter()
  return () => {
    clearSession()
    queryClient.clear()
    notifySuccess({ title: translate('profile.password.saved_log_in_again') })
    router.replace(AppPaths.LOGIN)
    router.refresh()
  }
}

function resolveChangePasswordError(error: Error): AuthFormError<ChangePasswordField> {
  if (hasErrorCode(error, ErrorCode.INVALID_CREDENTIALS)) {
    return { field: 'currentPassword', message: translate('profile.password.current_incorrect') }
  }
  if (hasErrorCode(error, ErrorCode.INVALID_OPERATION)) {
    return { field: AUTH_FORM_ROOT_ERROR, message: translate('profile.password.no_password') }
  }
  switch (findRejectedField(error, CHANGE_PASSWORD_FIELDS)) {
    case 'currentPassword':
      return { field: 'currentPassword', message: translate('profile.password.current_incorrect') }
    case 'newPassword':
      return {
        field: 'newPassword',
        message: translate('auth.fields.password_rules', {
          min: MIN_PASSWORD_LENGTH,
          max: MAX_PASSWORD_LENGTH,
        }),
      }
    case null:
      return { field: AUTH_FORM_ROOT_ERROR, message: translate(resolveRequestErrorId(error)) }
  }
}
