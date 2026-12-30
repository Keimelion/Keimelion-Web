import { OAUTH_PROVIDER_VALUES } from '@keimelion/sdk/enums'
import type { OauthProvider } from '@keimelion/sdk/enums'

export interface OauthClient {
  provider: OauthProvider
  clientId: string
}

export function listOauthClients(): OauthClient[] {
  const clientIds: Record<OauthProvider, string | undefined> = {
    google: process.env.GOOGLE_CLIENT_ID,
  }
  return OAUTH_PROVIDER_VALUES.flatMap((provider) => {
    const clientId = clientIds[provider] ?? ''
    return clientId === '' ? [] : [{ provider, clientId }]
  })
}
