'use client'

import { skipToken, useQuery } from '@tanstack/react-query'
import type { UseQueryResult } from '@tanstack/react-query'
import { previewListInvite } from '@/data-access/collaborators/collaborators.api'
import { buildInvitePreviewQueryKey } from '@/features/collaboration/collaboration'
import type { ReceivedInvite } from '@/features/collaboration/collaboration'

export function useInvitePreview(token: string | null): UseQueryResult<ReceivedInvite> {
  return useQuery({
    queryKey: buildInvitePreviewQueryKey(token),
    queryFn: token === null ? skipToken : () => previewListInvite(token),
    staleTime: Infinity,
  })
}
