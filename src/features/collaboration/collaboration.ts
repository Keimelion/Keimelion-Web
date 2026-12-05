import type { InfiniteData } from '@tanstack/react-query'
import type {
  CollaboratorsListInvitesResponseParsed,
  ReceivedInviteSummaryParsed,
} from '@keimelion/sdk/schemas'

export type ReceivedInvite = ReceivedInviteSummaryParsed

const COLLABORATION_QUERY_KEY = ['collaboration'] as const

export const MY_INVITES_QUERY_KEY = [...COLLABORATION_QUERY_KEY, 'my-invites'] as const

export const MY_INVITES_LIST_QUERY_KEY = [...MY_INVITES_QUERY_KEY, 'all'] as const

export const MY_INVITES_COUNT_QUERY_KEY = [...MY_INVITES_QUERY_KEY, 'count'] as const

const INVITE_PREVIEW_QUERY_KEY = [...COLLABORATION_QUERY_KEY, 'preview'] as const

export function buildInvitePreviewQueryKey(token: string | null): readonly (string | null)[] {
  return [...INVITE_PREVIEW_QUERY_KEY, token]
}

export function getInviterName(invite: ReceivedInvite): string | null {
  return invite.inviter?.username ?? null
}

export function getInitial(name: string): string {
  const [firstCharacter = ''] = Array.from(name.trim())
  return firstCharacter.toLocaleUpperCase()
}

export type MyInvitesPages = InfiniteData<CollaboratorsListInvitesResponseParsed>

export function removeInviteFromPages(
  data: MyInvitesPages | undefined,
  inviteId: string,
): MyInvitesPages | undefined {
  if (data === undefined) return data
  return {
    ...data,
    pages: data.pages.map((page) => ({
      ...page,
      items: page.items.filter(({ id }) => id !== inviteId),
    })),
  }
}

export function collectUniqueInvites(pages: MyInvitesPages['pages']): readonly ReceivedInvite[] {
  const seenIds = new Set<string>()
  return pages
    .flatMap(({ items }) => items)
    .filter(({ id }) => {
      if (seenIds.has(id)) return false
      seenIds.add(id)
      return true
    })
}
