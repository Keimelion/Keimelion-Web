import type { ExternalProvider } from '@keimelion/sdk/enums'
import { EXTERNAL_PROVIDER_DETAILS } from '@/features/auth/external-providers'
import type { Locale } from '@/lib/i18n/locale'

export function formatProviderNames(providers: ExternalProvider[], locale: Locale): string {
  const names = providers.map((provider) => EXTERNAL_PROVIDER_DETAILS[provider].name)
  return new Intl.ListFormat(locale, { type: 'disjunction' }).format(names)
}
