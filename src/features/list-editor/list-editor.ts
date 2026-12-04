import { InviteStatuses, ListUserRoles } from '@keimelion/sdk/enums'
import type { ListDetailParsed } from '@keimelion/sdk/schemas'
import type { PublicList } from '@/features/public-list/public-list'

export type EditorList = ListDetailParsed

export type EditorItems = Pick<PublicList, 'items'>

export const EditorRoles = {
  OWNER: ListUserRoles.OWNER,
  EDITOR: ListUserRoles.EDITOR,
} as const

export type EditorRole = (typeof EditorRoles)[keyof typeof EditorRoles]

export const EditorModes = {
  EDIT: 'edit',
  GUEST_VIEW: 'guest-view',
} as const

export type EditorMode = (typeof EditorModes)[keyof typeof EditorModes]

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
