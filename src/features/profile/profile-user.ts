import { EXTERNAL_PROVIDER_VALUES } from '@keimelion/sdk/enums'
import type { ExternalProvider } from '@keimelion/sdk/enums'
import type { CurrentUserDetailParsed } from '@keimelion/sdk/schemas'
import type { OfferedProvider } from '@/features/auth/offered-providers'

export interface LinkableProvider {
  provider: ExternalProvider
  isLinked: boolean
  offer: OfferedProvider | null
}

export function listLinkableProviders(
  user: CurrentUserDetailParsed,
  offeredProviders: OfferedProvider[],
): LinkableProvider[] {
  const offers = new Map<ExternalProvider, OfferedProvider>(
    offeredProviders.map((offer) => [offer.provider, offer]),
  )
  return EXTERNAL_PROVIDER_VALUES.map((provider) => ({
    provider,
    isLinked: user.linkedProviders.includes(provider),
    offer: offers.get(provider) ?? null,
  })).filter(({ isLinked, offer }) => isLinked || offer !== null)
}
