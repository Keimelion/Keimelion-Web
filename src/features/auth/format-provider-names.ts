import { EXTERNAL_PROVIDER_DETAILS } from '@/features/auth/external-providers'
import type { OfferedProvider } from '@/features/auth/offered-providers'
import type { Locale } from '@/lib/i18n/locale'

export function formatProviderNames(offeredProviders: OfferedProvider[], locale: Locale): string {
  const names = offeredProviders.map(({ provider }) => EXTERNAL_PROVIDER_DETAILS[provider].name)
  return new Intl.ListFormat(locale, { type: 'disjunction' }).format(names)
}
