'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { LinkIcon } from '@/components/icons'
import { IconInput } from '@/components/shared/icon-input'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import {
  parsePastedProductUrl,
  parseProductUrl,
  productUrlInputSchema,
} from '@/features/add-gift/add-gift.input-schemas'
import type { ProductUrlInput } from '@/features/add-gift/add-gift.input-schemas'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'

const PLAIN_TEXT_TYPE = 'text/plain'

interface ProductUrlFieldProps {
  defaultUrl: string
  submitLabel: string
  isBusy: boolean
  className: string
  onSubmitUrl: (url: string) => void
}

export function ProductUrlField({
  defaultUrl,
  submitLabel,
  isBusy,
  className,
  onSubmitUrl,
}: ProductUrlFieldProps): React.JSX.Element {
  const t = useTranslate()
  const form = useForm<ProductUrlInput>({
    resolver: zodResolver(productUrlInputSchema),
    defaultValues: { url: defaultUrl },
  })
  const submitUrl = (rawUrl: string): void => {
    const url = parseProductUrl(rawUrl)
    if (url !== null) onSubmitUrl(url)
  }
  return (
    <Form {...form}>
      <form
        noValidate
        className={cn('flex min-w-0 flex-col gap-2 lg:flex-row lg:items-start', className)}
        onSubmit={(event) => {
          void form.handleSubmit(({ url }) => {
            submitUrl(url)
          })(event)
        }}
      >
        <FormField
          control={form.control}
          name="url"
          render={({ field }) => (
            <FormItem className="flex-1">
              <FormLabel className="sr-only">{t('add_gift.link.label')}</FormLabel>
              <FormControl>
                <IconInput
                  icon={LinkIcon}
                  type="url"
                  inputMode="url"
                  autoComplete="off"
                  placeholder={t('add_gift.link.placeholder')}
                  className="font-mono text-sm"
                  disabled={isBusy}
                  {...field}
                  onPaste={(event) => {
                    const pastedUrl = parsePastedProductUrl(
                      event.clipboardData.getData(PLAIN_TEXT_TYPE),
                    )
                    if (pastedUrl === null) return
                    event.preventDefault()
                    field.onChange(pastedUrl)
                    onSubmitUrl(pastedUrl)
                  }}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" variant="ghost" disabled={isBusy} className="lg:min-h-13">
          {submitLabel}
        </Button>
      </form>
    </Form>
  )
}
