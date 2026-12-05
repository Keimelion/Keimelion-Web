import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ApiError, ClientErrorCode } from '@keimelion/sdk/client'
import { ErrorCode, HttpStatus } from '@keimelion/sdk/enums'
import type {
  CollaboratorsAcceptInviteResponseParsed,
  CollaboratorsListInvitesQueryInput,
  CollaboratorsListInvitesResponseParsed,
  OccasionTypesListResponseParsed,
  ReceivedInviteSummaryParsed,
} from '@keimelion/sdk/schemas'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { renderWithQueryClient } from '@/test/test-utils'
import { InvitationsLayouts, MyInvitations } from './components/my-invitations'
import { LeaveListMenu } from './components/leave-list-menu'

vi.mock('motion/react', async (importOriginal) => {
  const { mockMotionWithReducedMotionPreference } = await import('@/test/reduced-motion-mock')
  return mockMotionWithReducedMotionPreference(importOriginal)
})

const router = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }))
const collaboratorsApi = vi.hoisted(() => ({
  fetchMyListInvites:
    vi.fn<
      (query: CollaboratorsListInvitesQueryInput) => Promise<CollaboratorsListInvitesResponseParsed>
    >(),
  acceptListInviteById:
    vi.fn<(inviteId: string) => Promise<CollaboratorsAcceptInviteResponseParsed>>(),
  declineListInviteById: vi.fn<(inviteId: string) => Promise<void>>(),
  leaveList: vi.fn<(listId: string) => Promise<void>>(),
}))
const occasionTypesApi = vi.hoisted(() => ({
  fetchOccasionTypes: vi.fn<() => Promise<OccasionTypesListResponseParsed>>(),
}))
const notify = vi.hoisted(() => ({ notifySuccess: vi.fn(), notifyError: vi.fn() }))

vi.mock('next/navigation', () => ({ useRouter: () => router }))
vi.mock('@/data-access/collaborators/collaborators.api', () => collaboratorsApi)
vi.mock('@/data-access/occasion-types/occasion-types.api', () => occasionTypesApi)
vi.mock('@/lib/notify', () => notify)

const INVITE_ID = '9a9a9a9a-9a9a-4a9a-8a9a-9a9a9a9a9a9a'
const LIST_ID = 'd4d4d4d4-d4d4-4d4d-8d4d-d4d4d4d4d4d4'
const LIST_TITLE = 'Baby Nour'
const DAY_MS = 24 * 60 * 60 * 1000

function buildInvite(
  overrides: Partial<ReceivedInviteSummaryParsed> = {},
): ReceivedInviteSummaryParsed {
  return {
    id: INVITE_ID,
    list: { id: LIST_ID, title: LIST_TITLE, occasionTypeId: null },
    inviter: { id: crypto.randomUUID(), username: 'Léa', avatar: null },
    invitedEmail: 'axel@example.com',
    role: 'editor',
    createdAt: new Date(Date.now() - 2 * DAY_MS),
    expiresAt: new Date(Date.now() + 5 * DAY_MS + 60 * 60 * 1000),
    ...overrides,
  }
}

function buildPage(items: ReceivedInviteSummaryParsed[]): CollaboratorsListInvitesResponseParsed {
  return { items, pagination: { page: 1, limit: 20, total: items.length, totalPages: 1 } }
}

function renderInvitations(isEmailVerified = true): void {
  renderWithQueryClient(
    <MyInvitations layout={InvitationsLayouts.SCREEN} isEmailVerified={isEmailVerified} />,
  )
}

beforeEach(() => {
  vi.clearAllMocks()
  collaboratorsApi.fetchMyListInvites.mockResolvedValue(buildPage([buildInvite()]))
  collaboratorsApi.acceptListInviteById.mockResolvedValue({
    invite: { listId: LIST_ID } as CollaboratorsAcceptInviteResponseParsed['invite'],
  })
  collaboratorsApi.declineListInviteById.mockResolvedValue(undefined)
  collaboratorsApi.leaveList.mockResolvedValue(undefined)
  occasionTypesApi.fetchOccasionTypes.mockResolvedValue([])
})

describe('MyInvitations', () => {
  it('shows the skeleton, then who invited me to which list, its age and expiry', async () => {
    renderInvitations()

    expect(screen.getByRole('status')).toHaveTextContent('Loading your invitations')
    const card = await screen.findByRole('listitem')
    expect(card).toHaveTextContent('Léa invited you to edit')
    expect(within(card).getByRole('heading', { name: LIST_TITLE })).toBeInTheDocument()
    expect(card).toHaveTextContent('2 days ago · expires in 5 days')
  })

  it('names nobody when the inviter deleted their account', async () => {
    collaboratorsApi.fetchMyListInvites.mockResolvedValue(
      buildPage([buildInvite({ inviter: null })]),
    )
    renderInvitations()

    expect(await screen.findByText("You've been invited to edit")).toBeInTheDocument()
  })

  it('accepts an invitation, then opens the list', async () => {
    const user = userEvent.setup()
    renderInvitations()

    await user.click(
      await screen.findByRole('button', { name: `Accept the invitation to ${LIST_TITLE}` }),
    )

    await waitFor(() => {
      expect(router.push).toHaveBeenCalledWith(`/lists/${LIST_ID}`)
    })
    expect(collaboratorsApi.acceptListInviteById).toHaveBeenCalledWith(INVITE_ID)
  })

  it('declines an invitation and drops the card', async () => {
    const user = userEvent.setup()
    renderInvitations()
    collaboratorsApi.fetchMyListInvites.mockResolvedValue(buildPage([]))

    await user.click(
      await screen.findByRole('button', { name: `Decline the invitation to ${LIST_TITLE}` }),
    )

    expect(await screen.findByText('No invitation for now')).toBeInTheDocument()
    expect(collaboratorsApi.declineListInviteById).toHaveBeenCalledWith(INVITE_ID)
  })

  it('locks the other invitations while one is being accepted', async () => {
    const otherTitle = 'Camping gear'
    collaboratorsApi.fetchMyListInvites.mockResolvedValue(
      buildPage([
        buildInvite(),
        buildInvite({
          id: crypto.randomUUID(),
          list: { id: crypto.randomUUID(), title: otherTitle, occasionTypeId: null },
        }),
      ]),
    )
    collaboratorsApi.acceptListInviteById.mockReturnValue(new Promise(() => undefined))
    const user = userEvent.setup()
    renderInvitations()

    await user.click(
      await screen.findByRole('button', { name: `Accept the invitation to ${LIST_TITLE}` }),
    )

    expect(
      screen.getByRole('button', { name: `Accept the invitation to ${otherTitle}` }),
    ).toBeDisabled()
    expect(
      screen.getByRole('button', { name: `Decline the invitation to ${otherTitle}` }),
    ).toBeDisabled()
  })

  it('puts the card back when declining fails because the session ended', async () => {
    collaboratorsApi.declineListInviteById.mockRejectedValue(
      new ApiError({
        status: HttpStatus.UNAUTHORIZED,
        code: ErrorCode.UNAUTHORIZED,
        message: 'unauthorized',
        metadata: {},
      }),
    )
    collaboratorsApi.fetchMyListInvites.mockRejectedValue(new Error('offline'))
    collaboratorsApi.fetchMyListInvites.mockResolvedValueOnce(buildPage([buildInvite()]))
    const user = userEvent.setup()
    renderInvitations()

    await user.click(
      await screen.findByRole('button', { name: `Decline the invitation to ${LIST_TITLE}` }),
    )

    await waitFor(() => {
      expect(collaboratorsApi.declineListInviteById).toHaveBeenCalledWith(INVITE_ID)
    })
    expect(await screen.findByRole('heading', { name: LIST_TITLE })).toBeInTheDocument()
    expect(notify.notifyError).not.toHaveBeenCalled()
  })

  it('shows a real empty state', async () => {
    collaboratorsApi.fetchMyListInvites.mockResolvedValue(buildPage([]))
    renderInvitations()

    expect(await screen.findByText('No invitation for now')).toBeInTheDocument()
  })

  it('offers a retry when the invitations cannot load', async () => {
    collaboratorsApi.fetchMyListInvites
      .mockRejectedValueOnce(
        new ApiError({ status: 0, code: ClientErrorCode.NETWORK_ERROR, message: '', metadata: {} }),
      )
      .mockResolvedValue(buildPage([buildInvite()]))
    const user = userEvent.setup()
    renderInvitations()

    expect(await screen.findByText(/We can't reach Keimêlion right now/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByRole('listitem')).toHaveTextContent(LIST_TITLE)
  })

  it('asks to confirm the email first, without calling the API', () => {
    renderInvitations(false)

    expect(screen.getByText('Confirm your email to see your invitations')).toBeInTheDocument()
    expect(collaboratorsApi.fetchMyListInvites).not.toHaveBeenCalled()
  })
})

describe('LeaveListMenu', () => {
  it('lets an editor leave the list after a confirmation', async () => {
    const user = userEvent.setup()
    renderWithQueryClient(<LeaveListMenu listId={LIST_ID} listTitle={LIST_TITLE} />)

    await user.click(screen.getByRole('button', { name: 'More options' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Leave this list' }))
    const confirm = screen.getByRole('alertdialog', { name: `Leave “${LIST_TITLE}”?` })
    await user.click(within(confirm).getByRole('button', { name: 'Leave the list' }))

    await waitFor(() => {
      expect(router.replace).toHaveBeenCalledWith('/lists')
    })
    expect(collaboratorsApi.leaveList).toHaveBeenCalledWith(LIST_ID)
  })
})
