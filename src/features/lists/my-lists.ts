import { InviteStatuses, ListStatuses } from '@keimelion/sdk/enums'
import type { ListsListResponseParsed } from '@keimelion/sdk/schemas'
import type { AvatarPerson } from '@/components/shared/avatar-stack'
import { getPersonPaper } from '@/lib/occasions/occasion-paper'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'

export type MyList = ListsListResponseParsed['items'][number]

type ListMember = NonNullable<MyList['owner']>

interface ListsByOwnership {
  mine: MyList[]
  shared: MyList[]
}

export function hasNewVisibleList(pages: readonly ListsListResponseParsed[]): boolean {
  const lastPage = pages.at(-1)
  if (lastPage === undefined) return false
  const shownListIds = new Set(collectVisibleLists(pages.slice(0, -1)).map(({ id }) => id))
  return lastPage.items.some((list) => isVisibleList(list) && !shownListIds.has(list.id))
}

export function collectVisibleLists(pages: readonly ListsListResponseParsed[]): MyList[] {
  const seenListIds = new Set<string>()
  return pages
    .flatMap((page) => page.items)
    .filter((list) => {
      if (!isVisibleList(list) || seenListIds.has(list.id)) return false
      seenListIds.add(list.id)
      return true
    })
}

function isVisibleList(list: MyList): boolean {
  return list.listStatus !== ListStatuses.DELETED
}

export function splitListsByOwnership(
  lists: readonly MyList[],
  currentUserId: string,
): ListsByOwnership {
  return {
    mine: lists.filter((list) => list.owner?.id === currentUserId),
    shared: lists.filter((list) => list.owner?.id !== currentUserId),
  }
}

export function getListPeople(list: MyList, cardPaper: OccasionPaper): AvatarPerson[] {
  const acceptedMembers = list.collaborators
    .filter((collaborator) => collaborator.status === InviteStatuses.ACCEPTED)
    .map((collaborator) => collaborator.user)
  const members = [list.owner, ...acceptedMembers].filter((member) => member !== null)
  return members
    .filter((member, position) => members.findIndex(({ id }) => id === member.id) === position)
    .map((member) => toAvatarPerson(member, cardPaper))
}

function toAvatarPerson(member: ListMember, cardPaper: OccasionPaper): AvatarPerson {
  return {
    id: member.id,
    name: member.username ?? member.email,
    paper: getPersonPaper(member.id, cardPaper),
  }
}
