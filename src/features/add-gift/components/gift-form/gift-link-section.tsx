'use client'

import { motion } from 'motion/react'
import { useFormContext, useWatch } from 'react-hook-form'
import { BowIcon, LinkIcon } from '@/components/icons'
import { Callout, CalloutTones } from '@/components/shared/callout'
import { IconInput } from '@/components/shared/icon-input'
import { Button } from '@/components/ui/button'
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { ClipboardLinkCard } from '@/features/add-gift/components/clipboard-link-card'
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
  const sourceUrl = useWatch({ control, name: 'sourceUrl' })
  return (
    <section className="flex min-w-0 flex-col gap-3 rounded-[18px] bg-brand-soft p-3 lg:rounded-[22px] lg:p-4">
      {sourceUrl === '' ? <ClipboardLinkCard onUseLink={onReadLink} /> : null}
      <ProductLinkField
        control={control}
        isReading={linkFill.state === LinkFillStates.READING}
        isDisabled={isDisabled}
        onReadLink={onReadLink}
      />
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
          <FormLabel className="text-on-brand-soft">{t('add_gift.link.label')}</FormLabel>
          <div className="flex min-w-0 flex-col gap-2 lg:flex-row">
            <FormControl>
              <IconInput
                icon={LinkIcon}
                type="url"
                inputMode="url"
                autoComplete="off"
                placeholder={t('add_gift.link.placeholder')}
                className="font-mono text-sm"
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
              isLoading={isReading}
              disabled={isDisabled}
              onClick={readTypedLink}
              className="lg:min-h-13"
            >
              {t('add_gift.link.submit')}
            </Button>
          </div>
          <FormDescription className="text-on-brand-soft">
            {t('add_gift.link.hint')}
          </FormDescription>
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
