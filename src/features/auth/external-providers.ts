import type { ExternalProvider } from '@keimelion/sdk/enums'
import type { Locale } from '@/lib/i18n/locale'

interface AuthorizationContext {
  locale: Locale
  hasChosenAccount: boolean
}

interface ExternalProviderDetails {
  name: string
  logoPath: string
  authorizationUrl: string
  buildAuthorizationQuery: (context: AuthorizationContext) => Record<string, string>
}

export const EXTERNAL_PROVIDER_DETAILS: Record<ExternalProvider, ExternalProviderDetails> = {
  google: {
    name: 'Google',
    logoPath: '/google-logo.png',
    authorizationUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    buildAuthorizationQuery: ({ locale, hasChosenAccount }) => ({
      scope: 'openid email profile',
      hl: locale,
      ...(hasChosenAccount ? {} : { prompt: 'select_account' }),
    }),
  },
}
