'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import type { UseFormReturn } from 'react-hook-form'
import { ErrorCode } from '@keimelion/sdk/enums'
import type { UserDetailParsed, UsersUpdateProfileRequestInput } from '@keimelion/sdk/schemas'
import {
  AUTH_FORM_ROOT_ERROR,
  findRejectedField,
  resolveRequestErrorId,
} from '@/features/auth/auth-form-errors'
import type { AuthFormError } from '@/features/auth/auth-form-errors'
import { buildPersonalInfoInputSchema } from '@/features/profile/profile.input-schemas'
import type {
  PersonalInfoFormValues,
  PersonalInfoInput,
} from '@/features/profile/profile.input-schemas'
import { useUpdateCurrentUser } from '@/features/profile/hooks/use-update-current-user'
import type { Locale } from '@/lib/i18n/locale'
import { hasErrorCode } from '@/lib/api-errors'
import { useLocaleStore } from '@/lib/i18n/locale-store'
import { translate } from '@/lib/i18n/translate'
import { useLocale } from '@/lib/i18n/use-locale'

const PERSONAL_INFO_FIELDS = ['username'] as const

type PersonalInfoField = (typeof PERSONAL_INFO_FIELDS)[number]

type PersonalInfoFormReturn = UseFormReturn<PersonalInfoFormValues, unknown, PersonalInfoInput>

interface PersonalInfoForm {
  form: PersonalInfoFormReturn
  isUsernameOptional: boolean
  submit: (values: PersonalInfoInput) => void
  cancel: () => void
  isPending: boolean
  isDirty: boolean
  isSaved: boolean
}

export function usePersonalInfoForm(user: UserDetailParsed): PersonalInfoForm {
  const locale = useLocale()
  const applyLocale = useLocaleSwitch(locale)
  const update = useUpdateCurrentUser()
  const [isSaved, setIsSaved] = useState(false)
  const isUsernameOptional = user.username === null
  const form = useForm<PersonalInfoFormValues, unknown, PersonalInfoInput>({
    resolver: zodResolver(buildPersonalInfoInputSchema(isUsernameOptional)),
    mode: 'onTouched',
    defaultValues: { username: user.username ?? '', locale },
  })
  useActiveLocaleSync(form, locale)
  const { isDirty } = form.formState
  const markSaved = (values: PersonalInfoInput): void => {
    applyLocale(values.locale)
    form.reset({ ...values, username: values.username ?? '' })
    setIsSaved(true)
  }
  const submit = (values: PersonalInfoInput): void => {
    setIsSaved(false)
    const changes = collectProfileChanges(user, values)
    if (Object.keys(changes).length === 0) {
      markSaved(values)
      return
    }
    update.mutate(changes, {
      onSuccess: () => {
        markSaved(values)
      },
      onError: (error) => {
        const { field, message } = resolvePersonalInfoError(error)
        form.setError(field, { message }, { shouldFocus: true })
      },
    })
  }
  const cancel = (): void => {
    form.setFocus('username')
    form.reset()
  }
  return {
    form,
    isUsernameOptional,
    submit,
    cancel,
    isPending: update.isPending,
    isDirty,
    isSaved: isSaved && !isDirty,
  }
}

function collectProfileChanges(
  user: UserDetailParsed,
  values: PersonalInfoInput,
): UsersUpdateProfileRequestInput {
  return {
    ...(values.username === user.username ? {} : { username: values.username }),
    ...(values.locale === user.locale ? {} : { locale: values.locale }),
  }
}

function useActiveLocaleSync(form: PersonalInfoFormReturn, activeLocale: Locale): void {
  useEffect(() => {
    if (form.getFieldState('locale').isDirty) return
    form.resetField('locale', { defaultValue: activeLocale })
  }, [form, activeLocale])
}

function useLocaleSwitch(currentLocale: Locale): (nextLocale: Locale) => void {
  const setLocale = useLocaleStore((state) => state.setLocale)
  const router = useRouter()
  return (nextLocale) => {
    if (nextLocale === currentLocale) return
    setLocale(nextLocale)
    router.refresh()
  }
}

function resolvePersonalInfoError(error: Error): AuthFormError<PersonalInfoField> {
  if (hasErrorCode(error, ErrorCode.USERNAME_TAKEN)) {
    return { field: 'username', message: translate('auth.fields.username_taken') }
  }
  if (findRejectedField(error, PERSONAL_INFO_FIELDS) === 'username') {
    return { field: 'username', message: translate('auth.fields.username_invalid') }
  }
  return { field: AUTH_FORM_ROOT_ERROR, message: translate(resolveRequestErrorId(error)) }
}
