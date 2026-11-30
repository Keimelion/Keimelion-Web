import type { PublicListDetailParsed } from '@keimelion/sdk/schemas'
import { apiClient } from '@/data-access/_shared/client'

export async function fetchPublicList(slug: string): Promise<PublicListDetailParsed> {
  const { list } = await apiClient.public.getList(slug)
  return list
}
