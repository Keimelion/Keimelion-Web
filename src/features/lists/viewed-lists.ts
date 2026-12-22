import type { UsersListViewedListsResponseParsed } from '@keimelion/sdk/schemas'
import type { AvatarPerson } from '@/components/shared/avatar-stack'
import { getPersonPaper } from '@/lib/occasions/occasion-paper'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'

export type ViewedList = UsersListViewedListsResponseParsed['items'][number]

export function collectUniqueViewedLists(
  pages: readonly UsersListViewedListsResponseParsed[],
): ViewedList[] {
  const seenIds = new Set<string>()
  return pages
    .flatMap(({ items }) => items)
    .filter(({ id }) => {
      if (seenIds.has(id)) return false
      seenIds.add(id)
      return true
    })
}

export function getViewedListOwner(
  { owner }: ViewedList,
  cardPaper: OccasionPaper,
): AvatarPerson | null {
  const name = owner?.username ?? null
  if (owner === null || name === null) return null
  return {
    id: owner.id,
    name,
    paper: getPersonPaper(owner.id, cardPaper),
    photoUrl: owner.avatar?.urls.sm ?? null,
  }
}
