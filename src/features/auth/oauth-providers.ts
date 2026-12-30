import { OAUTH_PROVIDER_VALUES } from '@keimelion/sdk/enums'
import type { OauthProvider } from '@keimelion/sdk/enums'
import type { Locale } from '@/lib/i18n/locale'

interface OauthProviderDetails {
  name: string
  logoPath: string
  authorizationUrl: string
  buildAuthorizationQuery: (locale: Locale) => Record<string, string>
}

export const OAUTH_PROVIDER_DETAILS: Record<OauthProvider, OauthProviderDetails> = {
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

export function parseOauthProvider(value: string): OauthProvider | null {
  return OAUTH_PROVIDER_VALUES.find((provider) => provider === value) ?? null
}
