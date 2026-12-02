import { InviteStatuses, ListUserRoles } from '@keimelion/sdk/enums'
import type { InviteStatus, ListUserRole } from '@keimelion/sdk/enums'
import type { EditorList } from '@/features/list-editor/list-editor'

type Collaborator = EditorList['collaborators'][number]

type Person = NonNullable<EditorList['owner']>

export interface ListMember {
  key: string
  userId: string | null
  name: string
  initial: string
  role: ListUserRole
  status: InviteStatus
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

function isVisibleCollaborator(collaborator: Collaborator, ownerId: string | null): boolean {
  if (!VISIBLE_STATUSES.includes(collaborator.status)) return false
  return collaborator.user?.id !== ownerId
}

function collaboratorToMember(collaborator: Collaborator): ListMember {
  if (collaborator.user !== null) {
    return personToMember(collaborator.user, collaborator.role, collaborator.status)
  }
  const email = collaborator.invitedEmail ?? ''
  return {
    key: collaborator.inviteId ?? email,
    userId: null,
    name: email,
    initial: getInitial(email),
    role: collaborator.role,
    status: collaborator.status,
  }
}

function personToMember(person: Person, role: ListUserRole, status: InviteStatus): ListMember {
  const name = person.username ?? person.email
  return { key: person.id, userId: person.id, name, initial: getInitial(name), role, status }
}

function getInitial(name: string): string {
  const [firstCharacter = ''] = Array.from(name.trim())
  return firstCharacter.toLocaleUpperCase()
}
