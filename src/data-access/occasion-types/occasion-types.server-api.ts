import type { OccasionTypesListResponseParsed } from '@keimelion/sdk/schemas'
import { createServerApiClient } from '@/data-access/_shared/client/server-client'

export async function fetchOccasionTypesOnServer(): Promise<OccasionTypesListResponseParsed> {
  const serverApiClient = await createServerApiClient()
  return serverApiClient.occasionTypes.list()
}
