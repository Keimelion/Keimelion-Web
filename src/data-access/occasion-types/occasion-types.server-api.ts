import type { OccasionTypesListResponseParsed } from '@keimelion/sdk/schemas'
import { createServerApiClient } from '@/data-access/_shared/client/server-client'
import { createExpiringCache } from '@/lib/expiring-cache'
import { getRequestLocale } from '@/lib/i18n/server-translate'

const OCCASION_TYPES_TTL_MS = 60 * 1000

const occasionTypesByLocale =
  createExpiringCache<OccasionTypesListResponseParsed>(OCCASION_TYPES_TTL_MS)

export async function fetchOccasionTypesOnServer(): Promise<OccasionTypesListResponseParsed> {
  return occasionTypesByLocale.resolve(await getRequestLocale(), requestOccasionTypes)
}

async function requestOccasionTypes(): Promise<OccasionTypesListResponseParsed> {
  const serverApiClient = await createServerApiClient()
  return serverApiClient.occasionTypes.list()
}
