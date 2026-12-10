import { InviteStatuses, ListUserRoles } from '@keimelion/sdk/enums'
import type { ListDetailParsed, ListsGetItemsResponseParsed } from '@keimelion/sdk/schemas'

export type EditorList = ListDetailParsed

export type EditorItems = ListsGetItemsResponseParsed

export type EditorItem = EditorItems['items'][number]

export const EditorRoles = {
  OWNER: ListUserRoles.OWNER,
  EDITOR: ListUserRoles.EDITOR,
} as const

export type EditorRole = (typeof EditorRoles)[keyof typeof EditorRoles]

type ListMembership = Pick<EditorList, 'owner' | 'collaborators'>

export function getEditorRole(list: ListMembership, currentUserId: string): EditorRole | null {
  if (list.owner?.id === currentUserId) return EditorRoles.OWNER
  const isAcceptedEditor = list.collaborators.some(
    ({ user, role, status }) =>
      user?.id === currentUserId &&
      role === ListUserRoles.EDITOR &&
      status === InviteStatuses.ACCEPTED,
  )
  return isAcceptedEditor ? EditorRoles.EDITOR : null
}
