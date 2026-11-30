import { ListUserRoles } from '@keimelion/sdk/enums'
import type { ListDetailParsed } from '@keimelion/sdk/schemas'

export type EditorList = ListDetailParsed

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

export function getEditorRole(list: EditorList, currentUserId: string): EditorRole {
  return list.owner?.id === currentUserId ? EditorRoles.OWNER : EditorRoles.EDITOR
}
