import { EXTERNAL_PROVIDER_VALUES } from '@keimelion/sdk/enums'
import type { ExternalProvider } from '@keimelion/sdk/enums'
import type { Locale } from '@/lib/i18n/locale'

interface ExternalProviderDetails {
  name: string
  logoPath: string
  authorizationUrl: string
  buildAuthorizationQuery: (locale: Locale) => Record<string, string>
}

export const EXTERNAL_PROVIDER_DETAILS: Record<ExternalProvider, ExternalProviderDetails> = {
  google: {
    name: 'Google',
    logoPath: '/google-logo.png',
    authorizationUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    buildAuthorizationQuery: (locale) => ({
      scope: 'openid email profile',
      prompt: 'select_account',
      hl: locale,
    }),
  },
}

export function parseExternalProvider(value: string): ExternalProvider | null {
  return EXTERNAL_PROVIDER_VALUES.find((provider) => provider === value) ?? null
}
