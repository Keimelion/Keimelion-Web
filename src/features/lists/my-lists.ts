import { InviteStatuses } from '@keimelion/sdk/enums'
import type { ListDetailParsed, ListsListResponseParsed } from '@keimelion/sdk/schemas'
import type { AvatarPerson } from '@/components/shared/avatar-stack'
import type { EditorItem } from '@/features/list-editor/list-editor'
import { getPersonPaper } from '@/lib/occasions/occasion-paper'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'

export type MyList = ListsListResponseParsed['items'][number]

type ListMember = NonNullable<ListDetailParsed['owner']>

interface ListsByOwnership {
  mine: MyList[]
  shared: MyList[]
}

export function keepFirstOfEachList(lists: readonly MyList[]): MyList[] {
  const seenListIds = new Set<string>()
  return lists.filter((list) => {
    if (seenListIds.has(list.id)) return false
    seenListIds.add(list.id)
    return true
  })
}

export function groupListIdsByItemId(
  itemsByListId: ReadonlyMap<string, readonly Pick<EditorItem, 'itemId'>[]>,
): ReadonlyMap<string, readonly string[]> {
  const listIdsByItemId = new Map<string, readonly string[]>()
  itemsByListId.forEach((items, listId) => {
    new Set(items.map(({ itemId }) => itemId)).forEach((itemId) => {
      listIdsByItemId.set(itemId, [...(listIdsByItemId.get(itemId) ?? []), listId])
    })
  })
  return listIdsByItemId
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

export function getListPeople(list: ListDetailParsed, cardPaper: OccasionPaper): AvatarPerson[] {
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
    photoUrl: member.avatar?.urls.sm ?? null,
  }
}
