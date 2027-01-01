'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import type { UseFormReturn } from 'react-hook-form'
import { ErrorCode } from '@keimelion/sdk/enums'
import type { ExternalProvider } from '@keimelion/sdk/enums'
import { unlinkProvider } from '@/data-access/users/users.api'
import { AUTH_FORM_ROOT_ERROR, resolveRequestErrorId } from '@/features/auth/auth-form-errors'
import { EXTERNAL_PROVIDER_DETAILS } from '@/features/auth/external-providers'
import { SignInNoticeKinds, showSignInNotice } from '@/features/auth/sign-in-notice-store'
import { writeCurrentUser } from '@/features/profile/current-user-cache'
import { unlinkProviderInputSchema } from '@/features/profile/profile.input-schemas'
import type { UnlinkProviderInput } from '@/features/profile/profile.input-schemas'
import { hasErrorCode } from '@/lib/api-errors'
import { translate } from '@/lib/i18n/translate'

interface UnlinkProviderForm {
  form: UseFormReturn<UnlinkProviderInput>
  submit: (values: UnlinkProviderInput) => void
  isPending: boolean
}

export function useUnlinkProviderForm(
  provider: ExternalProvider,
  onUnlinked: () => void,
): UnlinkProviderForm {
  const queryClient = useQueryClient()
  const { mutate, isPending } = useMutation({
    mutationFn: async (input: UnlinkProviderInput) => unlinkProvider(provider, input),
    meta: { silent: true },
  })
  const form = useForm<UnlinkProviderInput>({
    resolver: zodResolver(unlinkProviderInputSchema),
    mode: 'onSubmit',
    defaultValues: { currentPassword: '' },
  })
  const submit = (input: UnlinkProviderInput): void => {
    mutate(input, {
      onSuccess: (user) => {
        onUnlinked()
        writeCurrentUser(queryClient, user)
        showSignInNotice({
          kind: SignInNoticeKinds.PROVIDER_UNLINKED,
          providerName: EXTERNAL_PROVIDER_DETAILS[provider].name,
        })
      },
      onError: (error) => {
        if (hasErrorCode(error, ErrorCode.INVALID_CREDENTIALS)) {
          const message = translate('profile.unlink.wrong_password')
          form.setError('currentPassword', { message }, { shouldFocus: true })
          return
        }
        form.setError(AUTH_FORM_ROOT_ERROR, { message: translate(resolveRequestErrorId(error)) })
      },
    })
  }
  return { form, submit, isPending }
}
