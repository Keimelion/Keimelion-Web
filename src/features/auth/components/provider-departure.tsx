'use client'

import { useEffect, useLayoutEffect, useRef } from 'react'
import type { ExternalProvider } from '@keimelion/sdk/enums'
import { BowIcon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { EXTERNAL_PROVIDER_DETAILS } from '@/features/auth/external-providers'
import { useTranslate } from '@/lib/i18n/use-translate'

interface ProviderDepartureProps {
  provider: ExternalProvider
  onCancel: () => void
}

export function ProviderDeparture({
  provider,
  onCancel,
}: ProviderDepartureProps): React.JSX.Element {
  const t = useTranslate()
  const titleRef = useFocusWhileMounted()
  const { name } = EXTERNAL_PROVIDER_DETAILS[provider]
  return (
    <div className="flex flex-col items-center py-3.5 text-center lg:pt-6">
      <BowIcon className="size-16 text-brand" />
      <hgroup className="mt-6">
        <p className="font-hand text-[27px] leading-7 font-bold text-hand lg:text-[28px] lg:leading-[30px]">
          {t('auth.external.leaving_kicker')}
        </p>
        <h1
          ref={titleRef}
          tabIndex={-1}
          className="text-display-m tracking-[-0.04em] outline-none lg:text-4xl"
        >
          {t('auth.external.leaving_title', { provider: name })}
        </h1>
      </hgroup>
      <p className="mt-2.5 text-body">
        {t('auth.external.leaving_description', { provider: name })}
      </p>
      <Button size="lg" className="mt-[22px] w-full md:max-w-form" onClick={onCancel}>
        {t('auth.external.cancel')}
      </Button>
    </div>
  )
}

function useFocusWhileMounted(): React.RefObject<HTMLHeadingElement | null> {
  const elementRef = useRef<HTMLHeadingElement>(null)
  const previousFocusRef = useRef<Element | null>(null)
  useLayoutEffect(() => {
    previousFocusRef.current ??= document.activeElement
  }, [])
  useEffect(() => {
    const previousFocus = previousFocusRef.current
    elementRef.current?.focus()
    return () => {
      if (previousFocus instanceof HTMLElement) previousFocus.focus()
    }
  }, [])
  return elementRef
}
