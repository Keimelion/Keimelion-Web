'use client'

import type { UserDetailParsed } from '@keimelion/sdk/schemas'
import type { Control } from 'react-hook-form'
import { CheckIcon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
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
import type {
  PersonalInfoFormValues,
  PersonalInfoInput,
} from '@/features/profile/profile.input-schemas'
import { LOCALES, LOCALE_NATIVE_NAMES } from '@/lib/i18n/locale'
import { useTranslate } from '@/lib/i18n/use-translate'

interface PersonalInfoFormProps {
  user: UserDetailParsed
}

export function PersonalInfoForm({ user }: PersonalInfoFormProps): React.JSX.Element {
  const t = useTranslate()
  const { form, isUsernameOptional, submit, cancel, isPending, isDirty, isSaved } =
    usePersonalInfoForm(user)
  return (
    <Form {...form}>
      <form
        noValidate
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          void form.handleSubmit(submit)(event)
        }}
      >
        <div className="grid gap-3.5 lg:grid-cols-2 lg:gap-4">
          <AuthTextField
            control={form.control}
            name="username"
            type="text"
            label={t('profile.personal_info.name_label')}
            description={
              <span className="hidden lg:inline">{t('profile.personal_info.name_hint')}</span>
            }
            isOptional={isUsernameOptional}
            inputProps={{ autoComplete: 'username', disabled: isPending }}
          />
          <LanguageField control={form.control} isDisabled={isPending} />
        </div>
        <FormRootError message={form.formState.errors.root?.server?.message} />
        <div className="flex flex-wrap items-center justify-end gap-3">
          {isDirty ? <UnsavedChanges isPending={isPending} onCancel={cancel} /> : null}
          <SavedStatus isSaved={isSaved} />
          <Button
            type="submit"
            size="sm"
            className="max-lg:flex-1"
            disabled={!isDirty}
            isLoading={isPending}
          >
            {t('profile.personal_info.save')}
          </Button>
        </div>
      </form>
    </Form>
  )
}

interface LanguageFieldProps {
  control: Control<PersonalInfoFormValues, unknown, PersonalInfoInput>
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
          <FormDescription className="hidden lg:block">
            {t('profile.personal_info.language_hint')}
          </FormDescription>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}

interface UnsavedChangesProps {
  isPending: boolean
  onCancel: () => void
}

function UnsavedChanges({ isPending, onCancel }: UnsavedChangesProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <>
      <p className="text-small text-muted-foreground max-lg:w-full">
        {t('profile.personal_info.unsaved')}
      </p>
      <Button
        variant="ghost"
        size="sm"
        className="max-lg:flex-1"
        disabled={isPending}
        onClick={onCancel}
      >
        {t('profile.actions.cancel')}
      </Button>
    </>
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
      className="flex items-center gap-1.5 text-sm font-bold text-success empty:hidden max-lg:w-full"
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
