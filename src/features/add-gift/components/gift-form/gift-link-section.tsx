'use client'

import { motion } from 'motion/react'
import { useId } from 'react'
import { useFormContext, useWatch } from 'react-hook-form'
import { BowIcon, CheckIcon, LinkIcon } from '@/components/icons'
import { Callout, CalloutTones } from '@/components/shared/callout'
import { IconInput } from '@/components/shared/icon-input'
import { Button } from '@/components/ui/button'
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { ClipboardLinkButton } from '@/features/add-gift/components/clipboard-link-button'
import { parsePastedProductUrl, parseProductUrl } from '@/features/add-gift/add-gift.input-schemas'
import type { GiftFormOutput, GiftFormValues } from '@/features/add-gift/add-gift.input-schemas'
import { LinkFillStates } from '@/features/add-gift/hooks/use-link-fill'
import type { LinkFill } from '@/features/add-gift/hooks/use-link-fill'
import { translate } from '@/lib/i18n/translate'
import { useTranslate } from '@/lib/i18n/use-translate'
import { wiggle } from '@/lib/motion'
import type { GiftFormControl } from './gift-form-fields'

const PLAIN_TEXT_TYPE = 'text/plain'
const ENTER_KEY = 'Enter'

interface GiftLinkSectionProps {
  control: GiftFormControl
  linkFill: LinkFill
  isDisabled: boolean
  onReadLink: (sourceUrl: string) => void
}

export function GiftLinkSection({
  control,
  linkFill,
  isDisabled,
  onReadLink,
}: GiftLinkSectionProps): React.JSX.Element {
  const t = useTranslate()
  const titleId = useId()
  const sourceUrl = useWatch({ control, name: 'sourceUrl' })
  return (
    <section
      aria-labelledby={titleId}
      className="flex min-w-0 flex-col gap-2.5 rounded-[18px] bg-sunken p-3 lg:rounded-[22px] lg:p-4"
    >
      <h3 id={titleId} className="font-sans text-sm font-bold tracking-normal text-ink">
        {t('add_gift.link.title')}{' '}
        <span className="font-normal text-muted-foreground">{t('add_gift.link.subtitle')}</span>
      </h3>
      <ProductLinkField
        control={control}
        isReading={linkFill.state === LinkFillStates.READING}
        isDisabled={isDisabled}
        onReadLink={onReadLink}
      />
      {sourceUrl === '' ? <ClipboardLinkButton onUseLink={onReadLink} /> : null}
      <LinkFillStatus linkFill={linkFill} />
    </section>
  )
}

interface ProductLinkFieldProps {
  control: GiftFormControl
  isReading: boolean
  isDisabled: boolean
  onReadLink: (sourceUrl: string) => void
}

function ProductLinkField({
  control,
  isReading,
  isDisabled,
  onReadLink,
}: ProductLinkFieldProps): React.JSX.Element {
  const t = useTranslate()
  const { getValues, setError } = useFormContext<GiftFormValues, unknown, GiftFormOutput>()
  const readTypedLink = (): void => {
    const url = parseProductUrl(getValues('sourceUrl'))
    if (url === null) {
      setError('sourceUrl', { message: translate('add_gift.link.invalid') }, { shouldFocus: true })
      return
    }
    onReadLink(url)
  }
  return (
    <FormField
      control={control}
      name="sourceUrl"
      render={({ field }) => (
        <FormItem>
          <FormLabel className="sr-only">{t('add_gift.link.label')}</FormLabel>
          <div className="relative min-w-0">
            <FormControl>
              <IconInput
                icon={LinkIcon}
                type="url"
                inputMode="url"
                autoComplete="off"
                placeholder={t('add_gift.link.placeholder')}
                className="h-13 rounded-pill pr-36 font-mono text-sm"
                disabled={isDisabled || isReading}
                {...field}
                onKeyDown={(event) => {
                  if (event.key !== ENTER_KEY) return
                  event.preventDefault()
                  readTypedLink()
                }}
                onPaste={(event) => {
                  const pastedUrl = parsePastedProductUrl(
                    event.clipboardData.getData(PLAIN_TEXT_TYPE),
                  )
                  if (pastedUrl === null) return
                  event.preventDefault()
                  onReadLink(pastedUrl)
                }}
              />
            </FormControl>
            <Button
              size="sm"
              isLoading={isReading}
              disabled={isDisabled}
              onClick={readTypedLink}
              className="absolute top-1/2 right-1.5 h-10 -translate-y-1/2"
            >
              {t('add_gift.link.submit')}
            </Button>
          </div>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}

interface LinkFillStatusProps {
  linkFill: LinkFill
}

function LinkFillStatus({ linkFill }: LinkFillStatusProps): React.JSX.Element | null {
  const t = useTranslate()
  if (linkFill.state === LinkFillStates.FILLED) {
    return (
      <p role="status" className="flex items-center gap-1.5 text-sm font-semibold text-success">
        <CheckIcon className="size-4 shrink-0" />
        {t('add_gift.link.filled', { count: linkFill.filledFields.length })}
      </p>
    )
  }
  if (linkFill.state === LinkFillStates.READING) {
    return (
      <p role="status" className="flex items-center gap-2.5">
        <motion.span aria-hidden="true" className="inline-flex text-brand" {...wiggle}>
          <BowIcon className="size-7" />
        </motion.span>
        <span className="font-hand text-2xl leading-6 font-semibold text-hand-on-paper">
          {t('add_gift.reading.title')}
        </span>
      </p>
    )
  }
  if (linkFill.state !== LinkFillStates.FAILED) return null
  return (
    <Callout
      tone={CalloutTones.INFO}
      title={t('add_gift.read_failed.title')}
      kicker={null}
      icon={null}
      action={null}
      onDismiss={null}
    >
      {t('add_gift.read_failed.description')}
    </Callout>
  )
}
