'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import type { UseFormReturn } from 'react-hook-form'
import type { UserDetailParsed, UsersUpdateProfileRequestInput } from '@keimelion/sdk/schemas'
import {
  AUTH_FORM_ROOT_ERROR,
  findRejectedField,
  resolveRequestErrorId,
} from '@/features/auth/auth-form-errors'
import type { AuthFormError } from '@/features/auth/auth-form-errors'
import { personalInfoInputSchema } from '@/features/profile/profile.input-schemas'
import type { PersonalInfoInput } from '@/features/profile/profile.input-schemas'
import { useUpdateCurrentUser } from '@/features/profile/hooks/use-update-current-user'
import type { Locale } from '@/lib/i18n/locale'
import type { MessageId } from '@/lib/i18n/messages'
import { useLocaleStore } from '@/lib/i18n/locale-store'
import { translate } from '@/lib/i18n/translate'
import { useLocale } from '@/lib/i18n/use-locale'

const PERSONAL_INFO_FIELDS = ['firstName', 'lastName'] as const

type PersonalInfoField = (typeof PERSONAL_INFO_FIELDS)[number]

const REJECTED_FIELD_MESSAGE_IDS: Readonly<Record<PersonalInfoField, MessageId>> = {
  firstName: 'profile.personal_info.first_name_invalid',
  lastName: 'profile.personal_info.last_name_invalid',
}

interface PersonalInfoForm {
  form: UseFormReturn<PersonalInfoInput>
  submit: (values: PersonalInfoInput) => void
  isPending: boolean
  isDirty: boolean
  isSaved: boolean
}

export function usePersonalInfoForm(user: UserDetailParsed): PersonalInfoForm {
  const locale = useLocale()
  const applyLocale = useLocaleSwitch(locale)
  const update = useUpdateCurrentUser()
  const [isSaved, setIsSaved] = useState(false)
  const form = useForm<PersonalInfoInput>({
    resolver: zodResolver(personalInfoInputSchema),
    mode: 'onTouched',
    defaultValues: { firstName: user.firstName ?? '', lastName: user.lastName ?? '', locale },
  })
  useActiveLocaleSync(form, locale)
  const { isDirty } = form.formState
  const markSaved = (values: PersonalInfoInput): void => {
    applyLocale(values.locale)
    form.reset(values)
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
  return { form, submit, isPending: update.isPending, isDirty, isSaved: isSaved && !isDirty }
}

function collectProfileChanges(
  user: UserDetailParsed,
  values: PersonalInfoInput,
): UsersUpdateProfileRequestInput {
  const firstName = toNullableName(values.firstName)
  const lastName = toNullableName(values.lastName)
  return {
    ...(firstName === user.firstName ? {} : { firstName }),
    ...(lastName === user.lastName ? {} : { lastName }),
    ...(values.locale === user.locale ? {} : { locale: values.locale }),
  }
}

function toNullableName(name: string): string | null {
  return name === '' ? null : name
}

function useActiveLocaleSync(form: UseFormReturn<PersonalInfoInput>, activeLocale: Locale): void {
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
  const rejectedField = findRejectedField(error, PERSONAL_INFO_FIELDS)
  if (rejectedField !== null) {
    return { field: rejectedField, message: translate(REJECTED_FIELD_MESSAGE_IDS[rejectedField]) }
  }
  return { field: AUTH_FORM_ROOT_ERROR, message: translate(resolveRequestErrorId(error)) }
}
