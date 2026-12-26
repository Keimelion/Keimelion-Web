'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import type { UseFormReturn } from 'react-hook-form'
import { ErrorCode } from '@keimelion/sdk/enums'
import { requestEmailChange } from '@/data-access/users/users.api'
import {
  AUTH_FORM_ROOT_ERROR,
  findRejectedField,
  resolveRequestErrorId,
} from '@/features/auth/auth-form-errors'
import type { AuthFormError } from '@/features/auth/auth-form-errors'
import { buildChangeEmailInputSchema } from '@/features/profile/profile.input-schemas'
import type { ChangeEmailInput } from '@/features/profile/profile.input-schemas'
import { hasErrorCode } from '@/lib/api-errors'
import { translate } from '@/lib/i18n/translate'
import { notifyError, notifySuccess } from '@/lib/notify'

const CHANGE_EMAIL_FIELDS = ['newEmail', 'currentPassword'] as const

type ChangeEmailField = (typeof CHANGE_EMAIL_FIELDS)[number]

interface ChangeEmailFormInput {
  currentEmail: string
  onSent: (email: string) => void
}

interface ChangeEmailForm {
  form: UseFormReturn<ChangeEmailInput>
  submit: (values: ChangeEmailInput) => void
  resend: () => void
  isPending: boolean
}

export function useChangeEmailForm({
  currentEmail,
  onSent,
}: ChangeEmailFormInput): ChangeEmailForm {
  const request = useMutation({
    mutationFn: requestEmailChange,
    meta: { silent: true, skipEmailNotVerifiedRedirect: true },
  })
  const form = useForm<ChangeEmailInput>({
    resolver: zodResolver(buildChangeEmailInputSchema(currentEmail)),
    mode: 'onSubmit',
    defaultValues: { newEmail: '', currentPassword: '' },
  })
  const submit = (values: ChangeEmailInput): void => {
    request.mutate(values, {
      onSuccess: () => {
        onSent(values.newEmail)
      },
      onError: (error) => {
        const { field, message } = resolveChangeEmailError(error)
        form.setError(field, { message }, { shouldFocus: true })
      },
    })
  }
  const resend = (): void => {
    request.mutate(form.getValues(), {
      onSuccess: () => {
        notifySuccess({ title: translate('profile.email.resent') })
      },
      onError: (error) => {
        notifyError({ title: resolveChangeEmailError(error).message })
      },
    })
  }
  return { form, submit, resend, isPending: request.isPending }
}

function resolveChangeEmailError(error: Error): AuthFormError<ChangeEmailField> {
  if (hasErrorCode(error, ErrorCode.CONFLICT)) {
    return { field: 'newEmail', message: translate('profile.email.taken') }
  }
  if (hasErrorCode(error, ErrorCode.INVALID_CREDENTIALS)) {
    return { field: 'currentPassword', message: translate('profile.password.current_incorrect') }
  }
  if (hasErrorCode(error, ErrorCode.EMAIL_NOT_VERIFIED)) {
    return { field: AUTH_FORM_ROOT_ERROR, message: translate('profile.email.verify_first') }
  }
  if (hasErrorCode(error, ErrorCode.INVALID_OPERATION)) {
    return { field: AUTH_FORM_ROOT_ERROR, message: translate('profile.personal_info.email_google') }
  }
  switch (findRejectedField(error, CHANGE_EMAIL_FIELDS)) {
    case 'newEmail':
      return { field: 'newEmail', message: translate('auth.fields.email_invalid') }
    case 'currentPassword':
      return { field: 'currentPassword', message: translate('profile.password.current_incorrect') }
    case null:
      return { field: AUTH_FORM_ROOT_ERROR, message: translate(resolveRequestErrorId(error)) }
  }
}
