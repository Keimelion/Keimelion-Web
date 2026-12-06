'use client'

import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import type { UseFormReturn } from 'react-hook-form'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { SearchIcon } from '@/components/icons'
import { DatePicker, DatePickerAppearances } from '@/components/shared/date-picker'
import { FormRootError } from '@/components/shared/form-root-error'
import { InlineEdit } from '@/components/shared/inline-edit'
import { IconInput } from '@/components/shared/icon-input'
import { PasswordInput } from '@/components/shared/password-input'
import { Stepper } from '@/components/shared/stepper'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useTranslate } from '@/lib/i18n/use-translate'
import { KitSection } from './kit-section'

interface KitFieldValues {
  email: string
  password: string
  title: string
  disabled: string
  note: string
  search: string
  eventDate: Date | null
  quantity: number
}

const QUANTITY_MIN = 1
const QUANTITY_MAX = 3

export function FieldSection(): React.JSX.Element {
  const t = useTranslate()
  const form = useForm<KitFieldValues>({
    defaultValues: {
      email: '',
      password: t('dev.kit.fields.short_value'),
      title: t('dev.kit.fields.long_value'),
      disabled: t('dev.kit.fields.disabled_value'),
      note: '',
      search: '',
      eventDate: null,
      quantity: 1,
    },
  })
  useShowcasedError(form, t('dev.kit.fields.password_error'))
  return (
    <KitSection title={t('dev.kit.fields.title')} kicker={t('dev.kit.fields.kicker')}>
      <Form {...form}>
        <form
          className="grid gap-5 md:grid-cols-2 lg:grid-cols-4"
          onSubmit={(event) => {
            event.preventDefault()
          }}
        >
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel required>{t('dev.kit.fields.email')}</FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    placeholder={t('dev.kit.fields.email_placeholder')}
                    {...field}
                  />
                </FormControl>
                <FormDescription>{t('dev.kit.fields.email_help')}</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('dev.kit.fields.password')}</FormLabel>
                <FormControl>
                  <PasswordInput autoComplete="new-password" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem className="max-w-60">
                <FormLabel>{t('dev.kit.fields.list_title')}</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormDescription>{t('dev.kit.fields.overflow_help')}</FormDescription>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="disabled"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('dev.kit.fields.disabled')}</FormLabel>
                <FormControl>
                  <Input disabled {...field} />
                </FormControl>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="search"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('dev.kit.fields.search')}</FormLabel>
                <FormControl>
                  <IconInput
                    type="search"
                    icon={SearchIcon}
                    placeholder={t('dev.kit.fields.search_placeholder')}
                    {...field}
                  />
                </FormControl>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="eventDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('dev.kit.fields.event_date')}</FormLabel>
                <FormControl>
                  <DatePicker
                    appearance={DatePickerAppearances.FIELD}
                    ref={field.ref}
                    value={field.value}
                    onValueChange={field.onChange}
                    onBlur={field.onBlur}
                    label={t('dev.kit.fields.event_date')}
                    placeholder={t('dev.kit.fields.event_date_placeholder')}
                  />
                </FormControl>
                <FormDescription>{t('dev.kit.fields.event_date_help')}</FormDescription>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="quantity"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('dev.kit.controls.quantity')}</FormLabel>
                <FormControl>
                  <Stepper
                    ref={field.ref}
                    name={field.name}
                    value={field.value}
                    onValueChange={field.onChange}
                    onBlur={field.onBlur}
                    min={QUANTITY_MIN}
                    max={QUANTITY_MAX}
                    label={t('dev.kit.controls.quantity')}
                  />
                </FormControl>
                <FormDescription>{t('dev.kit.fields.quantity_help')}</FormDescription>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="note"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel>{t('dev.kit.fields.note')}</FormLabel>
                <FormControl>
                  <Textarea placeholder={t('dev.kit.fields.note_placeholder')} {...field} />
                </FormControl>
                <FormDescription>{t('dev.kit.fields.note_help')}</FormDescription>
              </FormItem>
            )}
          />
          <div className="md:col-span-2">
            <FormRootError message={t('dev.kit.fields.root_error')} />
          </div>
        </form>
      </Form>
      <InlineEditSpecimen />
    </KitSection>
  )
}

const INLINE_TITLE_MAX_LENGTH = 40

function InlineEditSpecimen(): React.JSX.Element {
  const t = useTranslate()
  const [title, setTitle] = useState(t('dev.kit.fields.inline_title_value'))
  const [eventDate, setEventDate] = useState<Date | null>(null)
  return (
    <div className="flex flex-col gap-2 rounded-card bg-raised p-4">
      <p className="font-mono text-label text-muted-foreground uppercase">
        {t('dev.kit.fields.inline_edit')}
      </p>
      <h3 className="text-title">
        <InlineEdit
          value={title}
          label={t('dev.kit.fields.inline_title')}
          placeholder={t('dev.kit.fields.inline_title')}
          isMultiline={false}
          validate={(value) =>
            value.trim().length > INLINE_TITLE_MAX_LENGTH || value.trim() === ''
              ? t('dev.kit.fields.inline_title_error', { max: INLINE_TITLE_MAX_LENGTH })
              : null
          }
          onSave={setTitle}
        />
      </h3>
      <div className="font-mono text-label uppercase">
        <DatePicker
          appearance={DatePickerAppearances.INLINE}
          value={eventDate}
          onValueChange={setEventDate}
          label={t('dev.kit.fields.event_date')}
          placeholder={t('dev.kit.fields.inline_date_placeholder')}
        />
      </div>
    </div>
  )
}

function useShowcasedError(form: UseFormReturn<KitFieldValues>, message: string): void {
  const { setError } = form
  useEffect(() => {
    setError('password', { type: 'minLength', message })
  }, [setError, message])
}
