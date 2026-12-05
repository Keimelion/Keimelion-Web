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
import { AuthFormRootError } from '@/features/auth/components/auth-form-root-error'
import { usePersonalInfoForm } from '@/features/profile/hooks/use-personal-info-form'
import type { PersonalInfoInput } from '@/features/profile/profile.input-schemas'
import { LOCALES, LOCALE_NATIVE_NAMES } from '@/lib/i18n/locale'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'

export const PersonalInfoLayouts = {
  STACKED: 'stacked',
  GRID: 'grid',
} as const

type PersonalInfoLayout = (typeof PersonalInfoLayouts)[keyof typeof PersonalInfoLayouts]

interface PersonalInfoFormProps {
  user: UserDetailParsed
  layout: PersonalInfoLayout
  secondaryAction: React.ReactNode
}

export function PersonalInfoForm({
  user,
  layout,
  secondaryAction,
}: PersonalInfoFormProps): React.JSX.Element {
  const t = useTranslate()
  const { form, submit, isPending, isDirty, isSaved } = usePersonalInfoForm(user)
  const isGrid = layout === PersonalInfoLayouts.GRID
  return (
    <Form {...form}>
      <form
        noValidate
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          void form.handleSubmit(submit)(event)
        }}
      >
        <div className={cn('grid gap-3.5', isGrid && 'grid-cols-2')}>
          <NameField
            control={form.control}
            name="firstName"
            label={t('profile.personal_info.first_name_label')}
            autoComplete="given-name"
            isDisabled={isPending}
          />
          <NameField
            control={form.control}
            name="lastName"
            label={t('profile.personal_info.last_name_label')}
            autoComplete="family-name"
            isDisabled={isPending}
          />
          <ReadOnlyEmailField email={user.email} />
          <LanguageField control={form.control} isDisabled={isPending} />
        </div>
        <AuthFormRootError message={form.formState.errors.root?.server?.message} />
        <div
          className={cn('flex flex-wrap items-center gap-2.5', !isGrid && 'flex-col items-stretch')}
        >
          <Button
            type="submit"
            size={isGrid ? 'sm' : 'md'}
            isLoading={isPending}
            disabled={!isDirty}
          >
            {t('profile.personal_info.save')}
          </Button>
          {secondaryAction}
          <SavedStatus isSaved={isSaved} />
        </div>
      </form>
    </Form>
  )
}

interface NameFieldProps {
  control: Control<PersonalInfoInput>
  name: 'firstName' | 'lastName'
  label: string
  autoComplete: 'given-name' | 'family-name'
  isDisabled: boolean
}

function NameField({
  control,
  name,
  label,
  autoComplete,
  isDisabled,
}: NameFieldProps): React.JSX.Element {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Input type="text" autoComplete={autoComplete} disabled={isDisabled} {...field} />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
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
