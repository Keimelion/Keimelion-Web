'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useSyncExternalStore } from 'react'
import { IntlProvider } from 'react-intl'
import { DEFAULT_LOCALE } from '@/lib/i18n/locale'
import type { Locale } from '@/lib/i18n/locale'
import { useLocaleStore } from '@/lib/i18n/locale-store'
import { readPathLocale } from '@/lib/i18n/localized-path'
import { MESSAGES } from '@/lib/i18n/messages'

interface I18nProviderProps {
  requestLocale: Locale
  children: React.ReactNode
}

function readStoreLocale(): Locale {
  return useLocaleStore.getState().locale
}

export function I18nProvider({ requestLocale, children }: I18nProviderProps): React.JSX.Element {
  const pathLocale = readPathLocale(usePathname())
  const storedLocale = useSyncExternalStore(
    useLocaleStore.subscribe,
    readStoreLocale,
    () => requestLocale,
  )

  const locale = pathLocale ?? storedLocale

  useEffect(() => {
    document.documentElement.lang = locale
  }, [locale])

  return (
    <IntlProvider locale={locale} messages={MESSAGES[locale]} defaultLocale={DEFAULT_LOCALE}>
      {children}
    </IntlProvider>
  )
}
