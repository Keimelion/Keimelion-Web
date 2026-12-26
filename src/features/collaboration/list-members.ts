import { InviteStatuses, ListUserRoles } from '@keimelion/sdk/enums'
import type { InviteStatus, ListUserRole } from '@keimelion/sdk/enums'
import { getInitial } from '@/lib/initial'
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
  photoUrl: string | null
  role: ListUserRole
  status: InviteStatus
  expiresAt: Date | null
}

export interface OpenInvite {
  inviteId: string
  email: string
}

export interface ListEditor {
  userId: string
  name: string
}

export const InviteExpiryKinds = {
  EXPIRED: 'expired',
  UNDER_A_DAY: 'under_a_day',
  IN_DAYS: 'in_days',
} as const

export type InviteExpiry =
  | { kind: typeof InviteExpiryKinds.EXPIRED }
  | { kind: typeof InviteExpiryKinds.UNDER_A_DAY }
  | { kind: typeof InviteExpiryKinds.IN_DAYS; days: number }

const VISIBLE_STATUSES: readonly InviteStatus[] = [
  InviteStatuses.ACCEPTED,
  InviteStatuses.PENDING,
  InviteStatuses.EXPIRED,
]

const OPEN_INVITE_STATUSES: readonly InviteStatus[] = [
  InviteStatuses.PENDING,
  InviteStatuses.EXPIRED,
]

const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000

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
  return getListMembers(list).every(
    ({ role, status }) => role === ListUserRoles.OWNER || status === InviteStatuses.EXPIRED,
  )
}

export function toOpenInvite(member: ListMember): OpenInvite | null {
  if (!OPEN_INVITE_STATUSES.includes(member.status) || member.inviteId === null) return null
  return { inviteId: member.inviteId, email: member.invitedEmail ?? member.name }
}

export function getInviteExpiry(member: ListMember, now: number): InviteExpiry | null {
  if (member.status === InviteStatuses.EXPIRED) return { kind: InviteExpiryKinds.EXPIRED }
  if (member.status !== InviteStatuses.PENDING || member.expiresAt === null) return null
  const remainingMilliseconds = member.expiresAt.getTime() - now
  if (remainingMilliseconds <= 0) return { kind: InviteExpiryKinds.EXPIRED }
  if (remainingMilliseconds < MILLISECONDS_PER_DAY) return { kind: InviteExpiryKinds.UNDER_A_DAY }
  return {
    kind: InviteExpiryKinds.IN_DAYS,
    days: Math.round(remainingMilliseconds / MILLISECONDS_PER_DAY),
  }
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
      expiresAt: collaborator.expiresAt,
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
    photoUrl: null,
    role: collaborator.role,
    status: collaborator.status,
    expiresAt: collaborator.expiresAt,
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
    photoUrl: person.avatar?.urls.sm ?? null,
    role,
    status,
    expiresAt: null,
  }
}
