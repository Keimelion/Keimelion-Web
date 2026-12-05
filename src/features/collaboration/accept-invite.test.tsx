import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ApiError } from '@keimelion/sdk/client'
import { ErrorCode } from '@keimelion/sdk/enums'
import type { UserDetailParsed } from '@keimelion/sdk/schemas'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { readPendingInviteToken, savePendingInviteToken } from '@/lib/pending-invite'
import { renderWithQueryClient } from '@/test/test-utils'
import { AcceptInvitePanel } from './components/accept-invite-panel'
import { parseInviteToken } from './invites.input-schemas'

const router = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }))
const authStorage = vi.hoisted(() => ({
  getStoredUser: vi.fn<() => Partial<UserDetailParsed> | null>(),
}))
const collaboratorsApi = vi.hoisted(() => ({
  acceptListInvite: vi.fn<(token: string) => Promise<unknown>>(),
}))
const authApi = vi.hoisted(() => ({
  resendVerification: vi.fn<(email: string) => Promise<{ message: string }>>(),
}))
const notify = vi.hoisted(() => ({ notifySuccess: vi.fn() }))

vi.mock('next/navigation', () => ({ useRouter: () => router }))
vi.mock('@/data-access/_shared/auth-storage', () => authStorage)
vi.mock('@/data-access/collaborators/collaborators.api', () => collaboratorsApi)
vi.mock('@/data-access/auth/auth.api', () => authApi)
vi.mock('@/lib/notify', () => notify)

const INVITE_TOKEN = 'b'.repeat(64)
const STORED_EMAIL = 'lea@example.com'
const SIGNED_IN_USER_ID = '6f1c2a4e-0b7d-4c35-9e21-3a8f5d6b7c90'
const OTHER_USER_ID = '0d9e8f7a-6b5c-4d3e-8f2a-1b0c9d8e7f6a'

function apiError(status: number, code: string): ApiError {
  return new ApiError({ status, code, message: code, metadata: {} })
}

function openInviteLink(hash: string): void {
  window.history.replaceState(null, '', `/invites/accept${hash}`)
}

beforeEach(() => {
  vi.clearAllMocks()
  localStorage.clear()
  authStorage.getStoredUser.mockReturnValue({ email: STORED_EMAIL })
  collaboratorsApi.acceptListInvite.mockResolvedValue({ invite: {} })
  authApi.resendVerification.mockResolvedValue({ message: 'generic' })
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

describe('AcceptInvitePanel', () => {
  it('explains that the link is incomplete without calling the API', async () => {
    openInviteLink('')
    renderWithQueryClient(<AcceptInvitePanel isSignedIn />)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'This invitation link is incomplete.',
    )
    expect(collaboratorsApi.acceptListInvite).not.toHaveBeenCalled()
  })

  it('asks a visitor to log in or sign up, keeping the token out of the URL for after', async () => {
    openInviteLink(`#token=${INVITE_TOKEN}`)
    renderWithQueryClient(<AcceptInvitePanel isSignedIn={false} />)

    expect(await screen.findByRole('link', { name: 'Log in' })).toHaveAttribute(
      'href',
      '/auth/login?next=%2Finvites%2Faccept',
    )
    expect(screen.getByRole('link', { name: 'Create an account' })).toHaveAttribute(
      'href',
      '/auth/signup?next=%2Finvites%2Faccept',
    )
    expect(window.location.hash).toBe('')
    expect(readPendingInviteToken(null)).toBe(INVITE_TOKEN)
  })

  it('accepts with the token kept from before the login, then opens My lists', async () => {
    savePendingInviteToken(INVITE_TOKEN, null)
    openInviteLink('')
    const user = userEvent.setup()
    renderWithQueryClient(<AcceptInvitePanel isSignedIn />)

    await user.click(await screen.findByRole('button', { name: 'Accept the invitation' }))

    await waitFor(() => {
      expect(router.replace).toHaveBeenCalledWith('/lists')
    })
    expect(collaboratorsApi.acceptListInvite).toHaveBeenCalledWith(INVITE_TOKEN)
    expect(notify.notifySuccess).toHaveBeenCalledOnce()
    expect(readPendingInviteToken(null)).toBeNull()
  })

  it('asks an unverified user to confirm the email first, with the resend button', async () => {
    collaboratorsApi.acceptListInvite.mockRejectedValue(apiError(403, ErrorCode.EMAIL_NOT_VERIFIED))
    openInviteLink(`#token=${INVITE_TOKEN}`)
    const user = userEvent.setup()
    renderWithQueryClient(<AcceptInvitePanel isSignedIn />)

    await user.click(await screen.findByRole('button', { name: 'Accept the invitation' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Confirm your email first')
    await user.click(screen.getByRole('button', { name: 'Resend email' }))
    expect(await screen.findByRole('status')).toHaveTextContent(
      "If your account isn't verified yet, a new link has been sent.",
    )
    expect(authApi.resendVerification).toHaveBeenCalledWith(STORED_EMAIL)
    expect(router.replace).not.toHaveBeenCalled()
  })

  it('ignores a pending invitation when the link just opened carries a broken token', async () => {
    savePendingInviteToken(INVITE_TOKEN, null)
    openInviteLink('#token=')
    renderWithQueryClient(<AcceptInvitePanel isSignedIn />)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'This invitation link is incomplete.',
    )
    expect(screen.queryByRole('button', { name: 'Accept the invitation' })).not.toBeInTheDocument()
  })

  it('falls back to the pending invitation when the fragment carries no token at all', async () => {
    savePendingInviteToken(INVITE_TOKEN, null)
    openInviteLink('#section')
    renderWithQueryClient(<AcceptInvitePanel isSignedIn />)

    expect(await screen.findByRole('button', { name: 'Accept the invitation' })).toBeInTheDocument()
  })

  it('hides a pending invitation saved by another account', async () => {
    savePendingInviteToken(INVITE_TOKEN, OTHER_USER_ID)
    authStorage.getStoredUser.mockReturnValue({ id: SIGNED_IN_USER_ID, email: STORED_EMAIL })
    openInviteLink('')
    renderWithQueryClient(<AcceptInvitePanel isSignedIn />)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'This invitation link is incomplete.',
    )
  })

  it('saves the invitation for the account that opened it', async () => {
    authStorage.getStoredUser.mockReturnValue({ id: SIGNED_IN_USER_ID, email: STORED_EMAIL })
    openInviteLink(`#token=${INVITE_TOKEN}`)
    renderWithQueryClient(<AcceptInvitePanel isSignedIn />)

    await screen.findByRole('button', { name: 'Accept the invitation' })
    expect(readPendingInviteToken(SIGNED_IN_USER_ID)).toBe(INVITE_TOKEN)
    expect(readPendingInviteToken(OTHER_USER_ID)).toBeNull()
  })

  it.each([
    [ErrorCode.COLLAB_INVITE_NOT_FOUND, null],
    [ErrorCode.COLLAB_INVITE_EXPIRED, null],
    [ErrorCode.COLLAB_INVITE_ALREADY_RESOLVED, null],
    [ErrorCode.COLLAB_ALREADY_MEMBER, null],
    [ErrorCode.COLLAB_EMAIL_MISMATCH, null],
    [ErrorCode.EMAIL_NOT_VERIFIED, INVITE_TOKEN],
  ])(
    'after %s, keeps the pending invitation only if it can still be accepted',
    async (code, kept) => {
      collaboratorsApi.acceptListInvite.mockRejectedValue(apiError(400, code))
      openInviteLink(`#token=${INVITE_TOKEN}`)
      const user = userEvent.setup()
      renderWithQueryClient(<AcceptInvitePanel isSignedIn />)

      await user.click(await screen.findByRole('button', { name: 'Accept the invitation' }))

      await screen.findByRole('alert')
      expect(readPendingInviteToken(null)).toBe(kept)
    },
  )

  it.each([
    [ErrorCode.COLLAB_INVITE_EXPIRED, 'This invitation has expired.'],
    [ErrorCode.COLLAB_EMAIL_MISMATCH, 'This invitation was sent to another email address.'],
    ['NETWORK_ERROR', "We can't reach Keimêlion right now."],
  ])('shows a targeted message for %s', async (code, message) => {
    collaboratorsApi.acceptListInvite.mockRejectedValue(apiError(400, code))
    openInviteLink(`#token=${INVITE_TOKEN}`)
    const user = userEvent.setup()
    renderWithQueryClient(<AcceptInvitePanel isSignedIn />)

    await user.click(await screen.findByRole('button', { name: 'Accept the invitation' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(message)
  })
})
