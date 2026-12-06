import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ApiError } from '@keimelion/sdk/client'
import { ErrorCode, HttpStatus } from '@keimelion/sdk/enums'
import type { CollaboratorDetailParsed, ListDetailParsed } from '@keimelion/sdk/schemas'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AXEL_ID, buildEditorList, LEA_ID, WEDDING_LIST_ID } from '@/test/list-fixtures'
import { renderWithQueryClient } from '@/test/test-utils'
import { ListCollaboration } from './components/list-collaboration'
import { getInviteExpiry, getListMembers, hasFreeEditorSeat } from './list-members'

const collaboratorsApi = vi.hoisted(() => ({
  inviteListEditor:
    vi.fn<(input: { listId: string; email: string }) => Promise<CollaboratorDetailParsed>>(),
  resendListInvite:
    vi.fn<(input: { listId: string; inviteId: string }) => Promise<CollaboratorDetailParsed>>(),
  revokeListInvite: vi.fn<(input: { listId: string; inviteId: string }) => Promise<void>>(),
  removeListEditor: vi.fn<(input: { listId: string; userId: string }) => Promise<void>>(),
}))
const notify = vi.hoisted(() => ({
  notifySuccess: vi.fn(),
  notifyError: vi.fn(),
  notifyWarning: vi.fn(),
}))

vi.mock('@/data-access/collaborators/collaborators.api', () => collaboratorsApi)
vi.mock('@/lib/notify', () => notify)

const INVITE_ID = '9a9a9a9a-9a9a-4a9a-8a9a-9a9a9a9a9a9a'
const CAMILLE_EMAIL = 'camille@example.com'
const HOUR_MS = 60 * 60 * 1000
const DAY_MS = 24 * HOUR_MS

const OWNER_ONLY_LIST = buildEditorList({ collaborators: [] })

const PENDING_LIST = buildEditorList({
  collaborators: [
    {
      inviteId: INVITE_ID,
      user: null,
      invitedEmail: CAMILLE_EMAIL,
      status: 'pending',
      role: 'editor',
      expiresAt: new Date(Date.now() + 6 * DAY_MS + HOUR_MS),
    },
  ],
})

const EXPIRED_LIST = buildEditorList({
  collaborators: [
    {
      inviteId: INVITE_ID,
      user: null,
      invitedEmail: CAMILLE_EMAIL,
      status: 'expired',
      role: 'editor',
      expiresAt: new Date(Date.now() - HOUR_MS),
    },
  ],
})

function buildPendingList(expiresAt: Date | null): ListDetailParsed {
  return buildEditorList({
    collaborators: [
      {
        inviteId: INVITE_ID,
        user: null,
        invitedEmail: CAMILLE_EMAIL,
        status: 'pending',
        role: 'editor',
        expiresAt,
      },
    ],
  })
}

function readInviteExpiry(list: ListDetailParsed, now: number): ReturnType<typeof getInviteExpiry> {
  const invite = getListMembers(list).find(({ inviteId }) => inviteId === INVITE_ID)
  return invite === undefined ? null : getInviteExpiry(invite, now)
}

function apiError(status: number, code: string, metadata: Record<string, unknown> = {}): ApiError {
  return new ApiError({ status, code, message: code, metadata })
}

function renderCollaboration(
  list: ListDetailParsed,
  role: 'owner' | 'editor',
  currentUserId = LEA_ID,
): void {
  renderWithQueryClient(
    <ListCollaboration list={list} role={role} currentUserId={currentUserId} paper="lilac" />,
  )
}

beforeEach(() => {
  vi.clearAllMocks()
  collaboratorsApi.inviteListEditor.mockResolvedValue({} as CollaboratorDetailParsed)
  collaboratorsApi.resendListInvite.mockResolvedValue({} as CollaboratorDetailParsed)
  collaboratorsApi.revokeListInvite.mockResolvedValue(undefined)
  collaboratorsApi.removeListEditor.mockResolvedValue(undefined)
})

describe('hasFreeEditorSeat', () => {
  it('frees the seat only when nobody but the owner is on the list', () => {
    expect(hasFreeEditorSeat(OWNER_ONLY_LIST)).toBe(true)
    expect(hasFreeEditorSeat(PENDING_LIST)).toBe(false)
    expect(hasFreeEditorSeat(buildEditorList())).toBe(false)
  })

  it('frees the seat when the only invitation has expired', () => {
    expect(hasFreeEditorSeat(EXPIRED_LIST)).toBe(true)
  })
})

describe('getInviteExpiry', () => {
  it('counts the days left on a pending invitation, rounded to the nearest day', () => {
    const now = Date.now()
    expect(
      readInviteExpiry(buildPendingList(new Date(now + 6 * DAY_MS + 20 * HOUR_MS)), now),
    ).toEqual({ kind: 'in_days', days: 7 })
    expect(readInviteExpiry(buildPendingList(new Date(now + DAY_MS + HOUR_MS)), now)).toEqual({
      kind: 'in_days',
      days: 1,
    })
  })

  it('says less than a day is left, then expired once the date has passed', () => {
    const now = Date.now()
    expect(readInviteExpiry(buildPendingList(new Date(now + 5 * HOUR_MS)), now)).toEqual({
      kind: 'under_a_day',
    })
    expect(readInviteExpiry(buildPendingList(new Date(now - HOUR_MS)), now)).toEqual({
      kind: 'expired',
    })
    expect(readInviteExpiry(EXPIRED_LIST, now)).toEqual({ kind: 'expired' })
  })

  it('has nothing to say without an expiry date', () => {
    expect(readInviteExpiry(buildPendingList(null), Date.now())).toBeNull()
  })
})

describe('ListCollaboration', () => {
  it('lists the members with their role tags', () => {
    renderCollaboration(PENDING_LIST, 'owner')

    const members = within(screen.getByRole('list', { name: 'Members' })).getAllByRole('listitem')
    expect(members.map((member) => member.textContent)).toEqual([
      expect.stringContaining('Léa (you)') as string,
      expect.stringContaining(`${CAMILLE_EMAIL}invited · expires in 6 dayspending`) as string,
    ])
    expect(members[0]).toHaveTextContent('owner')
  })

  it('marks an expired invitation and keeps the invite form open', () => {
    renderCollaboration(EXPIRED_LIST, 'owner')

    const members = within(screen.getByRole('list', { name: 'Members' })).getAllByRole('listitem')
    expect(members[1]).toHaveTextContent(`${CAMILLE_EMAIL}invited · the link has expiredexpired`)
    expect(screen.getByRole('textbox', { name: 'Invite someone to edit' })).toBeInTheDocument()
    expect(screen.queryByText(/A list has one editor at a time/)).toBeNull()
  })

  it('lets the owner invite someone by email, then clears the field', async () => {
    const user = userEvent.setup()
    renderCollaboration(OWNER_ONLY_LIST, 'owner')

    const field = screen.getByRole('textbox', { name: 'Invite someone to edit' })
    await user.type(field, '  Camille@Example.com ')
    await user.click(screen.getByRole('button', { name: 'Invite' }))

    await waitFor(() => {
      expect(collaboratorsApi.inviteListEditor).toHaveBeenCalledWith({
        listId: WEDDING_LIST_ID,
        email: CAMILLE_EMAIL,
      })
    })
    expect(notify.notifySuccess).toHaveBeenCalledWith({
      title: `Invitation sent to ${CAMILLE_EMAIL}`,
      description: 'The link in the email is valid for 7 days.',
    })
    await waitFor(() => {
      expect(field).toHaveValue('')
    })
  })

  it('rejects an invalid email inline without calling the API', async () => {
    const user = userEvent.setup()
    renderCollaboration(OWNER_ONLY_LIST, 'owner')

    await user.type(screen.getByRole('textbox', { name: 'Invite someone to edit' }), 'camille')
    await user.click(screen.getByRole('button', { name: 'Invite' }))

    expect(await screen.findByText(/Enter a valid email address/)).toBeInTheDocument()
    expect(collaboratorsApi.inviteListEditor).not.toHaveBeenCalled()
  })

  it.each([
    [ErrorCode.COLLAB_SELF_INVITE, "That's your own email address: you already own this list."],
    [ErrorCode.COLLAB_ALREADY_MEMBER, 'This list already has an editor or a pending invitation.'],
  ])('shows a targeted message when inviting fails with %s', async (code, message) => {
    collaboratorsApi.inviteListEditor.mockRejectedValue(apiError(HttpStatus.CONFLICT, code))
    const user = userEvent.setup()
    renderCollaboration(OWNER_ONLY_LIST, 'owner')

    await user.type(
      screen.getByRole('textbox', { name: 'Invite someone to edit' }),
      'lea@example.com',
    )
    await user.click(screen.getByRole('button', { name: 'Invite' }))

    expect(await screen.findByText(message)).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Invite someone to edit' })).toHaveAttribute(
      'aria-invalid',
      'true',
    )
  })

  it('replaces the form with a note while the editor seat is taken', () => {
    renderCollaboration(PENDING_LIST, 'owner')

    expect(screen.queryByRole('textbox', { name: 'Invite someone to edit' })).toBeNull()
    expect(screen.getByText(/A list has one editor at a time/)).toBeInTheDocument()
  })

  it('resends a pending invitation and says the previous link stops working', async () => {
    const user = userEvent.setup()
    renderCollaboration(PENDING_LIST, 'owner')

    await user.click(screen.getByRole('button', { name: `Options for ${CAMILLE_EMAIL}` }))
    await user.click(await screen.findByRole('menuitem', { name: 'Send the invitation again' }))

    await waitFor(() => {
      expect(notify.notifySuccess).toHaveBeenCalledWith({
        title: `Invitation sent again to ${CAMILLE_EMAIL}`,
        description: 'The link from the previous email no longer works.',
      })
    })
    expect(collaboratorsApi.resendListInvite).toHaveBeenCalledWith({
      listId: WEDDING_LIST_ID,
      inviteId: INVITE_ID,
    })
  })

  it('shows the resend cooldown in minutes after a 429', async () => {
    collaboratorsApi.resendListInvite.mockRejectedValue(
      apiError(HttpStatus.TOO_MANY_REQUESTS, ErrorCode.COLLAB_INVITE_RESEND_TOO_SOON, {
        retryAfterSeconds: 610,
      }),
    )
    const user = userEvent.setup()
    renderCollaboration(PENDING_LIST, 'owner')

    await user.click(screen.getByRole('button', { name: `Options for ${CAMILLE_EMAIL}` }))
    await user.click(await screen.findByRole('menuitem', { name: 'Send the invitation again' }))

    await waitFor(() => {
      expect(notify.notifyWarning).toHaveBeenCalledWith({
        title: 'Already sent a moment ago',
        description: 'You can send it again in 11 minutes.',
      })
    })
    expect(notify.notifyError).not.toHaveBeenCalled()
  })

  it('resends an expired invitation and says the previous link stops working', async () => {
    const user = userEvent.setup()
    renderCollaboration(EXPIRED_LIST, 'owner')

    await user.click(screen.getByRole('button', { name: `Options for ${CAMILLE_EMAIL}` }))
    await user.click(await screen.findByRole('menuitem', { name: 'Send the invitation again' }))

    await waitFor(() => {
      expect(notify.notifySuccess).toHaveBeenCalledWith({
        title: `Invitation sent again to ${CAMILLE_EMAIL}`,
        description: 'The link from the previous email no longer works.',
      })
    })
    expect(collaboratorsApi.resendListInvite).toHaveBeenCalledWith({
      listId: WEDDING_LIST_ID,
      inviteId: INVITE_ID,
    })
  })

  it('explains that the seat is taken when an expired invitation cannot come back', async () => {
    collaboratorsApi.resendListInvite.mockRejectedValue(
      apiError(HttpStatus.CONFLICT, ErrorCode.COLLAB_ALREADY_MEMBER),
    )
    const user = userEvent.setup()
    renderCollaboration(EXPIRED_LIST, 'owner')

    await user.click(screen.getByRole('button', { name: `Options for ${CAMILLE_EMAIL}` }))
    await user.click(await screen.findByRole('menuitem', { name: 'Send the invitation again' }))

    await waitFor(() => {
      expect(notify.notifyError).toHaveBeenCalledWith({
        title: "We couldn't send the invitation again",
        description:
          'Someone else is already editing this list or has a pending invitation. Remove them or withdraw that invitation first.',
      })
    })
  })

  it('withdraws an expired invitation after a confirmation', async () => {
    const user = userEvent.setup()
    renderCollaboration(EXPIRED_LIST, 'owner')

    await user.click(screen.getByRole('button', { name: `Options for ${CAMILLE_EMAIL}` }))
    await user.click(await screen.findByRole('menuitem', { name: 'Withdraw the invitation' }))
    await user.click(
      within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Withdraw' }),
    )

    await waitFor(() => {
      expect(collaboratorsApi.revokeListInvite).toHaveBeenCalledWith({
        listId: WEDDING_LIST_ID,
        inviteId: INVITE_ID,
      })
    })
  })

  it('withdraws a pending invitation after a confirmation', async () => {
    const user = userEvent.setup()
    renderCollaboration(PENDING_LIST, 'owner')

    await user.click(screen.getByRole('button', { name: `Options for ${CAMILLE_EMAIL}` }))
    await user.click(await screen.findByRole('menuitem', { name: 'Withdraw the invitation' }))
    const confirm = screen.getByRole('alertdialog', { name: 'Withdraw the invitation?' })
    expect(confirm).toHaveTextContent(`The link sent to ${CAMILLE_EMAIL} will stop working.`)
    await user.click(within(confirm).getByRole('button', { name: 'Withdraw' }))

    await waitFor(() => {
      expect(collaboratorsApi.revokeListInvite).toHaveBeenCalledWith({
        listId: WEDDING_LIST_ID,
        inviteId: INVITE_ID,
      })
    })
  })

  it('removes an editor only after a confirmation', async () => {
    const user = userEvent.setup()
    renderCollaboration(buildEditorList(), 'owner')

    await user.click(screen.getByRole('button', { name: 'Options for Axel' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Remove from the list' }))
    const confirm = screen.getByRole('alertdialog', { name: 'Remove Axel from this list?' })
    await user.click(within(confirm).getByRole('button', { name: 'Cancel' }))
    expect(collaboratorsApi.removeListEditor).not.toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: 'Options for Axel' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Remove from the list' }))
    await user.click(
      within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Remove' }),
    )

    await waitFor(() => {
      expect(collaboratorsApi.removeListEditor).toHaveBeenCalledWith({
        listId: WEDDING_LIST_ID,
        userId: AXEL_ID,
      })
    })
    expect(notify.notifySuccess).toHaveBeenCalledWith({
      title: 'Axel can no longer edit this list',
    })
  })

  it('shows an editor the members without any owner control', () => {
    renderCollaboration(buildEditorList(), 'editor', AXEL_ID)

    expect(screen.getByText('Axel (you)')).toBeInTheDocument()
    expect(
      screen.getByText('Only the owner can invite people to edit this list.'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('textbox')).toBeNull()
    expect(screen.queryByRole('button', { name: /Options for/ })).toBeNull()
  })
})
