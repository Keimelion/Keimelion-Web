'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import type { UseFormReturn } from 'react-hook-form'
import { AppLink } from '@/components/shared/app-link'
import { INLINE_LINK_CLASS_NAME } from '@/components/shared/inline-link-styles'
import { Button } from '@/components/ui/button'
import { Form } from '@/components/ui/form'
import { GuestFormFields } from '@/features/reserve/components/guest-form-fields'
import { ReserveRootError } from '@/features/reserve/components/reserve-root-error'
import type { ReserveFlow } from '@/features/reserve/hooks/use-reserve-flow'
import { ReserveErrorKinds } from '@/features/reserve/reserve-errors'
import type { ReserveError } from '@/features/reserve/reserve-errors'
import { guestReservationInputSchema } from '@/features/reserve/reserve.input-schemas'
import type {
  GuestReservationFormValues,
  GuestReservationInput,
} from '@/features/reserve/reserve.input-schemas'
import { AppPaths } from '@/lib/app-paths'
import { translate } from '@/lib/i18n/translate'
import { useTranslateRich } from '@/lib/i18n/use-translate-rich'
import { useTranslate } from '@/lib/i18n/use-translate'

const ROOT_ERROR = 'root.server'
const NEW_TAB_TARGET = '_blank'
const NEW_TAB_REL = 'noopener noreferrer'

type GuestForm = UseFormReturn<GuestReservationFormValues, unknown, GuestReservationInput>

interface GuestFormProps {
  ownerName: string | null
  isPending: boolean
  onReserve: ReserveFlow['reserve']
  children: React.ReactNode
}

export function GuestForm({
  ownerName,
  isPending,
  onReserve,
  children,
}: GuestFormProps): React.JSX.Element {
  const t = useTranslate()
  const form: GuestForm = useForm({
    resolver: zodResolver(guestReservationInputSchema),
    mode: 'onTouched',
    defaultValues: { reserverName: '', reserverEmail: '' },
  })
  const submit = (values: GuestReservationInput): void => {
    onReserve(values, (error) => {
      showReserveError(form, error)
    })
  }
  return (
    <Form {...form}>
      <form
        noValidate
        className="flex flex-col gap-3.5"
        onSubmit={(event) => {
          void form.handleSubmit(submit)(event)
        }}
      >
        <GuestFormFields control={form.control} ownerName={ownerName} isDisabled={isPending} />
        <ReserveRootError message={form.formState.errors.root?.server?.message ?? null} />
        <Button type="submit" className="mt-1 w-full" isLoading={isPending}>
          {t('reserve.sheet.submit')}
        </Button>
        <GuestTerms />
        {children}
      </form>
    </Form>
  )
}

function showReserveError(form: GuestForm, error: ReserveError): void {
  if (error.kind === ReserveErrorKinds.CONFLICT) return
  if (error.kind === ReserveErrorKinds.FIELD) {
    form.setError(error.field, { message: translate(error.messageId) }, { shouldFocus: true })
    return
  }
  form.setError(ROOT_ERROR, { message: translate(error.messageId) })
}

function GuestTerms(): React.JSX.Element {
  const translateRich = useTranslateRich()
  const renderLink =
    (href: string) =>
    (chunks: React.ReactNode[]): React.ReactNode => (
      <AppLink
        href={href}
        target={NEW_TAB_TARGET}
        rel={NEW_TAB_REL}
        className={INLINE_LINK_CLASS_NAME}
      >
        {chunks}
      </AppLink>
    )
  return (
    <p className="text-center text-xs leading-[17px] text-muted-foreground">
      {translateRich('reserve.guest.terms', {
        terms: renderLink(AppPaths.TERMS_OF_USE),
        privacy: renderLink(AppPaths.PRIVACY),
      })}
    </p>
  )
}
