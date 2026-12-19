import { InviteStatuses } from '@keimelion/sdk/enums'
import type { ListsListResponseParsed } from '@keimelion/sdk/schemas'
import { keepFirstOfEachList, splitListsByOwnership } from '@/features/lists/my-lists'
import type { MyList } from '@/features/lists/my-lists'
import type { Locale } from '@/lib/i18n/locale'

export interface OwnedListLoss {
  id: string
  title: string
  occasionTypeId: string | null
  memberCount: number
}

export interface AccountDeletionLists {
  ownedLists: OwnedListLoss[]
  sharedListTitles: string[]
  hasMoreLists: boolean
}

export function summariseAccountDeletionLists(
  page: ListsListResponseParsed,
  currentUserId: string,
): AccountDeletionLists {
  const { mine, shared } = splitListsByOwnership(keepFirstOfEachList(page.items), currentUserId)
  return {
    ownedLists: mine.map(toOwnedListLoss),
    sharedListTitles: shared.map(({ title }) => title),
    hasMoreLists: page.pagination.total > page.items.length,
  }
}

function toOwnedListLoss(list: MyList): OwnedListLoss {
  return {
    id: list.id,
    title: list.title,
    occasionTypeId: list.occasionTypeId,
    memberCount: countMembersOtherThanOwner(list),
  }
}

function countMembersOtherThanOwner(list: MyList): number {
  const memberIds = list.collaborators
    .filter((collaborator) => collaborator.status === InviteStatuses.ACCEPTED)
    .map((collaborator) => collaborator.user?.id ?? null)
    .filter((memberId) => memberId !== null && memberId !== list.owner?.id)
  return new Set(memberIds).size
}

export function isConfirmWordTyped(
  typedWord: string,
  confirmWord: string,
  locale: Locale,
): boolean {
  return typedWord.trim().toLocaleUpperCase(locale) === confirmWord.toLocaleUpperCase(locale)
}
