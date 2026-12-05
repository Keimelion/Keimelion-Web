import { InviteStatuses, ListUserRoles } from '@keimelion/sdk/enums'
import type { InviteStatus, ListUserRole } from '@keimelion/sdk/enums'
import { getInitial } from '@/features/collaboration/collaboration'
import type { EditorList } from '@/features/list-editor/list-editor'

type Collaborator = EditorList['collaborators'][number]

type Person = NonNullable<EditorList['owner']>

export interface ListMember {
  key: string
  userId: string | null
  inviteId: string | null
  invitedEmail: string | null
  name: string
  email: string | null
  initial: string
  role: ListUserRole
  status: InviteStatus
}

export interface PendingInvite {
  inviteId: string
  email: string
}

export interface ListEditor {
  userId: string
  name: string
}

const VISIBLE_STATUSES: readonly InviteStatus[] = [InviteStatuses.ACCEPTED, InviteStatuses.PENDING]

export function getListMembers(list: EditorList): ListMember[] {
  const ownerId = list.owner?.id ?? null
  const owner =
    list.owner === null
      ? []
      : [personToMember(list.owner, ListUserRoles.OWNER, InviteStatuses.ACCEPTED)]
  const collaborators = list.collaborators
    .filter((collaborator) => isVisibleCollaborator(collaborator, ownerId))
    .map(collaboratorToMember)
  return [...owner, ...collaborators]
}

export function countEditors(list: EditorList): number {
  return getListMembers(list).filter(
    ({ role, status }) => status === InviteStatuses.ACCEPTED && role !== ListUserRoles.VIEWER,
  ).length
}

export function hasFreeEditorSeat(list: EditorList): boolean {
  return getListMembers(list).every(({ role }) => role === ListUserRoles.OWNER)
}

export function toPendingInvite(member: ListMember): PendingInvite | null {
  if (member.status !== InviteStatuses.PENDING || member.inviteId === null) return null
  return { inviteId: member.inviteId, email: member.invitedEmail ?? member.name }
}

export function toListEditor(member: ListMember): ListEditor | null {
  if (member.status !== InviteStatuses.ACCEPTED || member.role === ListUserRoles.OWNER) return null
  if (member.userId === null) return null
  return { userId: member.userId, name: member.name }
}

function isVisibleCollaborator(collaborator: Collaborator, ownerId: string | null): boolean {
  if (!VISIBLE_STATUSES.includes(collaborator.status)) return false
  return collaborator.user?.id !== ownerId
}

function collaboratorToMember(collaborator: Collaborator): ListMember {
  if (collaborator.user !== null) {
    return {
      ...personToMember(collaborator.user, collaborator.role, collaborator.status),
      inviteId: collaborator.inviteId,
      invitedEmail: collaborator.invitedEmail,
    }
  }
  const email = collaborator.invitedEmail ?? ''
  return {
    key: collaborator.inviteId ?? email,
    userId: null,
    inviteId: collaborator.inviteId,
    invitedEmail: collaborator.invitedEmail,
    name: email,
    email: null,
    initial: getInitial(email),
    role: collaborator.role,
    status: collaborator.status,
  }
}

function personToMember(person: Person, role: ListUserRole, status: InviteStatus): ListMember {
  const name = person.username ?? person.email
  return {
    key: person.id,
    userId: person.id,
    inviteId: null,
    invitedEmail: null,
    name,
    email: name === person.email ? null : person.email,
    initial: getInitial(name),
    role,
    status,
  }
}
