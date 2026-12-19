'use client'

import type { UserDetailParsed } from '@keimelion/sdk/schemas'
import { useId } from 'react'
import type { Control } from 'react-hook-form'
import { CheckIcon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { AuthTextField } from '@/features/auth/components/auth-fields'
import { FormRootError } from '@/components/shared/form-root-error'
import { usePersonalInfoForm } from '@/features/profile/hooks/use-personal-info-form'
import type { PersonalInfoInput } from '@/features/profile/profile.input-schemas'
import { LOCALES, LOCALE_NATIVE_NAMES } from '@/lib/i18n/locale'
import { useTranslate } from '@/lib/i18n/use-translate'

interface PersonalInfoFormProps {
  user: UserDetailParsed
}

export function PersonalInfoForm({ user }: PersonalInfoFormProps): React.JSX.Element {
  const t = useTranslate()
  const { form, submit, isPending, isDirty, isSaved } = usePersonalInfoForm(user)
  return (
    <Form {...form}>
      <form
        noValidate
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          void form.handleSubmit(submit)(event)
        }}
      >
        <div className="grid gap-3.5 lg:grid-cols-2">
          <AuthTextField
            control={form.control}
            name="username"
            type="text"
            label={t('auth.fields.username_label')}
            description={null}
            inputProps={{ autoComplete: 'username', disabled: isPending }}
          />
          <ReadOnlyEmailField email={user.email} />
          <LanguageField control={form.control} isDisabled={isPending} />
        </div>
        <FormRootError message={form.formState.errors.root?.server?.message} />
        <div className="flex flex-col items-stretch gap-2.5 lg:flex-row lg:flex-wrap lg:items-center">
          <Button type="submit" disabled={!isDirty} isLoading={isPending}>
            {t('profile.personal_info.save')}
          </Button>
          <SavedStatus isSaved={isSaved} />
        </div>
      </form>
    </Form>
  )
}

interface ReadOnlyEmailFieldProps {
  email: string
}

function ReadOnlyEmailField({ email }: ReadOnlyEmailFieldProps): React.JSX.Element {
  const t = useTranslate()
  const inputId = useId()
  const noteId = useId()
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <Label htmlFor={inputId}>{t('profile.personal_info.email_label')}</Label>
      <Input id={inputId} type="email" value={email} readOnly aria-describedby={noteId} />
      <p id={noteId} className="text-small text-muted-foreground">
        {t('profile.personal_info.email_read_only')}
      </p>
    </div>
  )
}

interface LanguageFieldProps {
  control: Control<PersonalInfoInput>
  isDisabled: boolean
}

function LanguageField({ control, isDisabled }: LanguageFieldProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <FormField
      control={control}
      name="locale"
      render={({ field }) => (
        <FormItem>
          <FormLabel>{t('profile.personal_info.language_label')}</FormLabel>
          <Select value={field.value} onValueChange={field.onChange} disabled={isDisabled}>
            <FormControl>
              <SelectTrigger ref={field.ref} onBlur={field.onBlur}>
                <SelectValue />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              {LOCALES.map((locale) => (
                <SelectItem key={locale} value={locale} lang={locale}>
                  {LOCALE_NATIVE_NAMES[locale]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}

interface SavedStatusProps {
  isSaved: boolean
}

function SavedStatus({ isSaved }: SavedStatusProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <p
      role="status"
      className="flex items-center justify-center gap-1.5 text-sm font-bold text-success"
    >
      {isSaved ? (
        <>
          <CheckIcon className="size-4" />
          {t('profile.personal_info.saved')}
        </>
      ) : null}
    </p>
  )
}
