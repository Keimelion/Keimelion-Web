import { EXTERNAL_PROVIDER_VALUES } from '@keimelion/sdk/enums'
import type { ExternalProvider } from '@keimelion/sdk/enums'

export interface OfferedProvider {
  provider: ExternalProvider
  clientId: string
}

export function listOfferedProviders(): OfferedProvider[] {
  const clientIds: Record<ExternalProvider, string | undefined> = {
    google: process.env.GOOGLE_CLIENT_ID,
  }
  return EXTERNAL_PROVIDER_VALUES.flatMap((provider) => {
    const clientId = clientIds[provider] ?? ''
    return clientId === '' ? [] : [{ provider, clientId }]
  })
}

export function findOfferedProvider(slug: string): OfferedProvider | null {
  return listOfferedProviders().find(({ provider }) => provider === slug) ?? null
}
