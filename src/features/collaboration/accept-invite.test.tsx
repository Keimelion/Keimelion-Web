import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ApiError, ClientErrorCode } from '@keimelion/sdk/client'
import { ErrorCode, HttpStatus } from '@keimelion/sdk/enums'
import type {
  CollaboratorsAcceptInviteResponseParsed,
  OccasionTypesListResponseParsed,
  ReceivedInviteSummaryParsed,
  UserDetailParsed,
} from '@keimelion/sdk/schemas'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  readInvitedEmailFor,
  readPendingInviteToken,
  savePendingInviteToken,
} from '@/lib/pending-invite'
import { renderWithQueryClient } from '@/test/test-utils'
import { AcceptInviteScreen } from './components/accept-invite'
import { parseInviteToken } from './collaboration.input-schemas'

vi.mock('motion/react', async (importOriginal) => {
  const { mockMotionWithReducedMotionPreference } = await import('@/test/reduced-motion-mock')
  return mockMotionWithReducedMotionPreference(importOriginal)
})

const fullPageNavigation = vi.hoisted(() => ({ replaceWithFullReload: vi.fn() }))
const router = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }))
const authStorage = vi.hoisted(() => ({
  getStoredUser: vi.fn<() => Partial<UserDetailParsed> | null>(),
  getRefreshToken: vi.fn<() => string | null>(),
  clearSession: vi.fn(),
}))
const collaboratorsApi = vi.hoisted(() => ({
  previewListInvite: vi.fn<(token: string) => Promise<ReceivedInviteSummaryParsed>>(),
  acceptListInvite: vi.fn<(token: string) => Promise<CollaboratorsAcceptInviteResponseParsed>>(),
  declineListInvite: vi.fn<(token: string) => Promise<void>>(),
}))
const occasionTypesApi = vi.hoisted(() => ({
  fetchOccasionTypes: vi.fn<() => Promise<OccasionTypesListResponseParsed>>(),
}))
const authApi = vi.hoisted(() => ({
  resendVerification: vi.fn<(email: string) => Promise<{ message: string }>>(),
  logout: vi.fn<(refreshToken: string | null) => Promise<void>>(),
}))
const notify = vi.hoisted(() => ({ notifySuccess: vi.fn() }))

vi.mock('@/lib/full-page-navigation', () => fullPageNavigation)
vi.mock('next/navigation', () => ({
  useRouter: () => router,
  usePathname: () => '/invites/accept',
}))
vi.mock('@/data-access/_shared/auth-storage', () => authStorage)
vi.mock('@/data-access/collaborators/collaborators.api', () => collaboratorsApi)
vi.mock('@/data-access/occasion-types/occasion-types.api', () => occasionTypesApi)
vi.mock('@/data-access/auth/auth.api', () => authApi)
vi.mock('@/lib/notify', () => notify)

const INVITE_TOKEN = 'b'.repeat(64)
const INVITE_ID = '9a9a9a9a-9a9a-4a9a-8a9a-9a9a9a9a9a9a'
const LIST_ID = 'c3c3c3c3-c3c3-4c3c-8c3c-c3c3c3c3c3c3'
const WEDDING_TYPE_ID = 'a1a1a1a1-a1a1-4a1a-8a1a-a1a1a1a1a1a1'
const INVITED_EMAIL = 'axel@example.com'
const SIGNED_IN_USER_ID = '6f1c2a4e-0b7d-4c35-9e21-3a8f5d6b7c90'
const OTHER_USER_ID = '0d9e8f7a-6b5c-4d3e-8f2a-1b0c9d8e7f6a'
const LIST_TITLE = "Léa & Axel's wedding"
const DAY_MS = 24 * 60 * 60 * 1000

function buildInvite(
  overrides: Partial<ReceivedInviteSummaryParsed> = {},
): ReceivedInviteSummaryParsed {
  return {
    id: INVITE_ID,
    list: { id: LIST_ID, title: LIST_TITLE, occasionTypeId: WEDDING_TYPE_ID },
    inviter: { id: SIGNED_IN_USER_ID, username: 'Léa', avatar: null },
    invitedEmail: INVITED_EMAIL,
    role: 'editor',
    createdAt: new Date(Date.now() - DAY_MS),
    expiresAt: new Date(Date.now() + 6 * DAY_MS),
    ...overrides,
  }
}

function apiError(status: number, code: string): ApiError {
  return new ApiError({ status, code, message: code, metadata: {} })
}

function openInviteLink(hash: string): void {
  window.history.replaceState(null, '', `/invites/accept${hash}`)
}

beforeEach(() => {
  vi.clearAllMocks()
  localStorage.clear()
  authStorage.getStoredUser.mockReturnValue({ email: INVITED_EMAIL })
  collaboratorsApi.previewListInvite.mockResolvedValue(buildInvite())
  collaboratorsApi.acceptListInvite.mockResolvedValue({
    invite: { listId: LIST_ID } as CollaboratorsAcceptInviteResponseParsed['invite'],
  })
  collaboratorsApi.declineListInvite.mockResolvedValue(undefined)
  occasionTypesApi.fetchOccasionTypes.mockResolvedValue([
    { id: WEDDING_TYPE_ID, slug: 'wedding', label: 'Wedding', emoji: null },
  ])
  authApi.resendVerification.mockResolvedValue({ message: 'generic' })
  authApi.logout.mockResolvedValue(undefined)
})

describe('parseInviteToken', () => {
  it('reads the invitation token from the URL fragment', () => {
    expect(parseInviteToken(`#token=${INVITE_TOKEN}`)).toBe(INVITE_TOKEN)
  })

  it('returns null when the fragment carries no token', () => {
    expect(parseInviteToken('')).toBeNull()
    expect(parseInviteToken('#token=')).toBeNull()
  })
})

describe('AcceptInviteScreen', () => {
  it('explains that the link is incomplete without calling the API', async () => {
    openInviteLink('')
    renderWithQueryClient(<AcceptInviteScreen isSignedIn />)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'This invitation link is incomplete.',
    )
    expect(collaboratorsApi.previewListInvite).not.toHaveBeenCalled()
  })

  it('shows who invites to which list, then offers a visitor to sign up first', async () => {
    openInviteLink(`#token=${INVITE_TOKEN}`)
    const user = userEvent.setup()
    renderWithQueryClient(<AcceptInviteScreen isSignedIn={false} />)

    expect(await screen.findByRole('heading', { level: 1, name: "Join Léa's list" })).toBeVisible()
    const card = screen.getByRole('region', { name: LIST_TITLE })
    expect(card).toHaveTextContent('Léa invited you to edit')
    expect(await within(card).findByText('Wedding')).toBeInTheDocument()
    const accept = screen.getByRole('link', { name: 'Accept and open the list' })
    expect(accept).toHaveAttribute('href', '/auth/signup?next=%2Finvites%2Faccept')
    expect(screen.getByRole('link', { name: 'Log in' })).toHaveAttribute(
      'href',
      '/auth/login?next=%2Finvites%2Faccept',
    )
    expect(window.location.hash).toBe('')
    expect(readPendingInviteToken(null)).toBe(INVITE_TOKEN)
    expect(collaboratorsApi.previewListInvite).toHaveBeenCalledWith(INVITE_TOKEN)

    await user.click(accept)

    expect(readInvitedEmailFor('/invites/accept')).toBe(INVITED_EMAIL)
    expect(readInvitedEmailFor('/lists')).toBe('')
  })

  it('falls back to a neutral invitation when the inviter deleted their account', async () => {
    collaboratorsApi.previewListInvite.mockResolvedValue(buildInvite({ inviter: null }))
    openInviteLink(`#token=${INVITE_TOKEN}`)
    renderWithQueryClient(<AcceptInviteScreen isSignedIn={false} />)

    expect(await screen.findByText("You've been invited to edit")).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Join a list' })).toBeInTheDocument()
  })

  it('accepts with the token kept from before the login, then opens the list', async () => {
    savePendingInviteToken(INVITE_TOKEN, null)
    openInviteLink('')
    const user = userEvent.setup()
    renderWithQueryClient(<AcceptInviteScreen isSignedIn />)

    await user.click(await screen.findByRole('button', { name: 'Accept and open the list' }))

    await waitFor(() => {
      expect(router.replace).toHaveBeenCalledWith(`/lists/${LIST_ID}`)
    })
    expect(collaboratorsApi.acceptListInvite).toHaveBeenCalledWith(INVITE_TOKEN)
    expect(notify.notifySuccess).toHaveBeenCalledWith({ title: `You joined “${LIST_TITLE}”` })
    expect(readPendingInviteToken(null)).toBeNull()
  })

  it('asks an unverified user to confirm the email first, with the resend button', async () => {
    collaboratorsApi.acceptListInvite.mockRejectedValue(
      apiError(HttpStatus.FORBIDDEN, ErrorCode.EMAIL_NOT_VERIFIED),
    )
    openInviteLink(`#token=${INVITE_TOKEN}`)
    const user = userEvent.setup()
    renderWithQueryClient(<AcceptInviteScreen isSignedIn />)

    await user.click(await screen.findByRole('button', { name: 'Accept and open the list' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Confirm your email first')
    await user.click(screen.getByRole('button', { name: 'Resend email' }))
    expect(authApi.resendVerification).toHaveBeenCalledWith(INVITED_EMAIL)
    expect(router.replace).not.toHaveBeenCalled()
    expect(readPendingInviteToken(null)).toBe(INVITE_TOKEN)
  })

  it('tells a user signed in with another address who the invitation is for', async () => {
    authStorage.getStoredUser.mockReturnValue({ email: 'lea@example.com' })
    openInviteLink(`#token=${INVITE_TOKEN}`)
    renderWithQueryClient(<AcceptInviteScreen isSignedIn />)

    expect(
      await screen.findByRole('complementary', {
        name: `This invitation is for ${INVITED_EMAIL}`,
      }),
    ).toHaveTextContent("You're logged in as lea@example.com.")
    expect(screen.queryByRole('button', { name: 'Accept and open the list' })).toBeNull()
  })

  it('logs the other account out, keeping the invitation for the invited address', async () => {
    authStorage.getStoredUser.mockReturnValue({ id: OTHER_USER_ID, email: 'lea@example.com' })
    openInviteLink(`#token=${INVITE_TOKEN}`)
    const user = userEvent.setup()
    renderWithQueryClient(<AcceptInviteScreen isSignedIn />)

    await user.click(await screen.findByRole('button', { name: 'Log out and switch account' }))

    await waitFor(() => {
      expect(fullPageNavigation.replaceWithFullReload).toHaveBeenCalledWith(
        '/auth/login?next=%2Finvites%2Faccept',
      )
    })
    expect(authStorage.clearSession).toHaveBeenCalled()
    expect(readPendingInviteToken(null)).toBe(INVITE_TOKEN)
    expect(readInvitedEmailFor('/invites/accept')).toBe(INVITED_EMAIL)
  })

  it.each([
    [ErrorCode.COLLAB_INVITE_EXPIRED, HttpStatus.GONE, 'This invitation has expired'],
    [
      ErrorCode.COLLAB_INVITE_ALREADY_RESOLVED,
      HttpStatus.CONFLICT,
      'This invitation was already answered',
    ],
    [ErrorCode.COLLAB_INVITE_NOT_FOUND, HttpStatus.NOT_FOUND, 'This invitation no longer exists'],
  ])('explains a %s invitation clearly and forgets the link', async (code, status, title) => {
    collaboratorsApi.previewListInvite.mockRejectedValue(apiError(status, code))
    openInviteLink(`#token=${INVITE_TOKEN}`)
    renderWithQueryClient(<AcceptInviteScreen isSignedIn={false} />)

    expect(await screen.findByRole('heading', { level: 2, name: title })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to Keimêlion' })).toHaveAttribute('href', '/en')
    await waitFor(() => {
      expect(readPendingInviteToken(null)).toBeNull()
    })
  })

  it('offers a retry when the invitation cannot be loaded, keeping the link', async () => {
    collaboratorsApi.previewListInvite
      .mockRejectedValueOnce(apiError(0, ClientErrorCode.NETWORK_ERROR))
      .mockResolvedValue(buildInvite())
    openInviteLink(`#token=${INVITE_TOKEN}`)
    const user = userEvent.setup()
    renderWithQueryClient(<AcceptInviteScreen isSignedIn={false} />)

    expect(await screen.findByText("We couldn't open the invitation")).toBeInTheDocument()
    expect(readPendingInviteToken(null)).toBe(INVITE_TOKEN)
    await user.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByRole('region', { name: LIST_TITLE })).toBeInTheDocument()
  })

  it('declines after a confirmation, then says so and forgets the link', async () => {
    openInviteLink(`#token=${INVITE_TOKEN}`)
    const user = userEvent.setup()
    renderWithQueryClient(<AcceptInviteScreen isSignedIn={false} />)

    await user.click(await screen.findByRole('button', { name: 'Decline' }))
    const confirm = screen.getByRole('alertdialog', { name: 'Decline the invitation?' })
    await user.click(within(confirm).getByRole('button', { name: 'Decline' }))

    expect(await screen.findByRole('heading', { name: 'Invitation declined' })).toBeInTheDocument()
    expect(collaboratorsApi.declineListInvite).toHaveBeenCalledWith(INVITE_TOKEN)
    expect(readPendingInviteToken(null)).toBeNull()
  })

  it.each([
    [ErrorCode.COLLAB_INVITE_NOT_FOUND, null],
    [ErrorCode.COLLAB_INVITE_EXPIRED, null],
    [ErrorCode.COLLAB_INVITE_ALREADY_RESOLVED, null],
    [ErrorCode.COLLAB_ALREADY_MEMBER, null],
    [ErrorCode.COLLAB_EMAIL_MISMATCH, null],
    [ClientErrorCode.NETWORK_ERROR, INVITE_TOKEN],
  ])(
    'after %s, keeps the pending invitation only if it can still be accepted',
    async (code, kept) => {
      collaboratorsApi.acceptListInvite.mockRejectedValue(apiError(HttpStatus.BAD_REQUEST, code))
      openInviteLink(`#token=${INVITE_TOKEN}`)
      const user = userEvent.setup()
      renderWithQueryClient(<AcceptInviteScreen isSignedIn />)

      await user.click(await screen.findByRole('button', { name: 'Accept and open the list' }))

      await screen.findByRole('alert')
      expect(readPendingInviteToken(null)).toBe(kept)
    },
  )

  it.each([
    [ErrorCode.COLLAB_INVITE_EXPIRED, 'This invitation has expired.'],
    [
      ErrorCode.COLLAB_INVITE_ALREADY_RESOLVED,
      'This invitation has already been accepted or declined.',
    ],
    [ErrorCode.COLLAB_EMAIL_MISMATCH, 'This invitation was sent to another email address.'],
    [ErrorCode.COLLAB_ALREADY_MEMBER, 'You can already edit this list.'],
    [ClientErrorCode.NETWORK_ERROR, 'Check your connection, then try again.'],
  ])('shows a targeted message when accepting fails with %s', async (code, message) => {
    collaboratorsApi.acceptListInvite.mockRejectedValue(apiError(HttpStatus.BAD_REQUEST, code))
    openInviteLink(`#token=${INVITE_TOKEN}`)
    const user = userEvent.setup()
    renderWithQueryClient(<AcceptInviteScreen isSignedIn />)

    await user.click(await screen.findByRole('button', { name: 'Accept and open the list' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(message)
  })

  it('hides a pending invitation saved by another account', async () => {
    savePendingInviteToken(INVITE_TOKEN, OTHER_USER_ID)
    authStorage.getStoredUser.mockReturnValue({ id: SIGNED_IN_USER_ID, email: INVITED_EMAIL })
    openInviteLink('')
    renderWithQueryClient(<AcceptInviteScreen isSignedIn />)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'This invitation link is incomplete.',
    )
  })
})
