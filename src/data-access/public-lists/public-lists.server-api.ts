import { ApiError } from '@keimelion/sdk/client'
import { HttpStatus } from '@keimelion/sdk/enums'
import type { InspirationListSummaryParsed, PublicListDetailParsed } from '@keimelion/sdk/schemas'
import { createServerApiClient } from '@/data-access/_shared/client/server-client'

const UNKNOWN_LIST_STATUSES: readonly number[] = [
  HttpStatus.NOT_FOUND,
  HttpStatus.UNPROCESSABLE_ENTITY,
]

export async function fetchPublicListOnServer(
  slug: string,
): Promise<PublicListDetailParsed | null> {
  const serverApiClient = await createServerApiClient()
  try {
    const { list } = await serverApiClient.public.getList(slug)
    return list
  } catch (error) {
    if (error instanceof ApiError && UNKNOWN_LIST_STATUSES.includes(error.status)) return null
    throw error
  }
}

export async function fetchInspirationListsOnServer(): Promise<InspirationListSummaryParsed[]> {
  const serverApiClient = await createServerApiClient()
  const { lists } = await serverApiClient.public.listInspirationLists()
  return lists
}
