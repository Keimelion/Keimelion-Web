import { StrictMode } from 'react'
import { act, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ApiError } from '@keimelion/sdk/client'
import { ErrorCode } from '@keimelion/sdk/enums'
import { USERNAME_MAX_LENGTH } from '@keimelion/sdk/schemas'
import type { UserDetailParsed } from '@keimelion/sdk/schemas'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useLocaleStore } from '@/lib/i18n/locale-store'
import { savePendingInviteToken } from '@/lib/pending-invite'
import { renderWithQueryClient } from '@/test/test-utils'
import { mockDesktopViewport } from '@/test/viewport-mock'
import { parseResetToken, parseVerificationToken } from './auth.input-schemas'
import { CheckInboxScreen } from './components/check-inbox-screen'
import { ConfirmEmailChangeScreen } from './components/confirm-email-change-screen'
import { EmailVerificationGraceBanner } from './components/email-verification-grace-banner'
import { ForgotPasswordScreen } from './components/forgot-password-screen'
import { LoginScreen } from './components/login-screen'
import { ResendVerificationForm } from './components/resend-verification-form'
import { ResetPasswordScreen } from './components/reset-password-screen'
import { SignupScreen } from './components/signup-screen'
import { VerifyEmailScreen } from './components/verify-email-screen'
import { RESEND_COOLDOWN_SECONDS } from './hooks/use-resend-cooldown'
import { countGraceDaysLeft, hasGracePeriodEnded } from './grace-period'
import { PasswordStrengths, ratePasswordStrength } from './password-strength'

const router = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }))
const authStorage = vi.hoisted(() => ({
  getStoredUser: vi.fn<() => Partial<UserDetailParsed> | null>(),
  getRefreshToken: vi.fn<() => string | null>(),
  saveSession: vi.fn(),
  saveStoredUser: vi.fn(),
  clearSession: vi.fn(),
}))
const sessionClient = vi.hoisted(() => ({ refreshAccessToken: vi.fn<() => Promise<string>>() }))
const authApi = vi.hoisted(() => ({
  verifyEmail:
    vi.fn<
      (token: string) => Promise<{ message: string; userId: string; alreadyVerified: boolean }>
    >(),
  resendVerification: vi.fn<(email: string) => Promise<{ message: string }>>(),
  login: vi.fn(),
  register: vi.fn(),
  requestPasswordReset: vi.fn<(email: string) => Promise<{ message: string }>>(),
  resetPassword: vi.fn(),
}))

const fullPageNavigation = vi.hoisted(() => ({ navigateWithFullReload: vi.fn() }))
const usersApi = vi.hoisted(() => ({
  fetchCurrentUser: vi.fn<() => Promise<Partial<UserDetailParsed>>>(),
  confirmEmailChange: vi.fn<(input: { token: string }) => Promise<void>>(),
}))

vi.mock('next/navigation', () => ({ useRouter: () => router }))
vi.mock('@/data-access/_shared/auth-storage', () => authStorage)
vi.mock('@/data-access/_shared/client', () => sessionClient)
vi.mock('@/data-access/auth/auth.api', () => authApi)
vi.mock('@/data-access/users/users.api', () => usersApi)
vi.mock('@/lib/full-page-navigation', () => fullPageNavigation)

const VALID_TOKEN = '3f2b8c1e-5d4a-4e6f-9a7b-1c2d3e4f5a6b'
const STORED_EMAIL = 'lea@example.com'
const NEUTRAL_RESEND_MESSAGE = "If your account isn't verified yet, a new link has been sent."
const MS_PER_SECOND = 1000
const RESET_TOKEN = 'a'.repeat(64)
const WRAP_TIMEOUT_MS = 3000
const SIGNED_IN_USER = { id: 'user-1', email: STORED_EMAIL, role: 'user', locale: 'en' }
const MS_PER_DAY = 24 * 60 * 60 * 1000

function apiError(status: number, code: string): ApiError {
  return new ApiError({ status, code, message: code, metadata: {} })
}

function openVerificationLink(hash: string): void {
  window.history.replaceState(null, '', `/auth/verify-email${hash}`)
}

function deadlineIn(days: number): Date {
  return new Date(Date.now() + days * MS_PER_DAY)
}

const INVITE_TOKEN = 'b'.repeat(64)
const VERIFIED_USER_ID = '6f1c2a4e-0b7d-4c35-9e21-3a8f5d6b7c90'
const OTHER_USER_ID = '0d9e8f7a-6b5c-4d3e-8f2a-1b0c9d8e7f6a'

beforeEach(() => {
  vi.clearAllMocks()
  sessionStorage.clear()
  localStorage.clear()
  authStorage.getStoredUser.mockReturnValue(null)
  authStorage.getRefreshToken.mockReturnValue(null)
  sessionClient.refreshAccessToken.mockResolvedValue('access-token')
  authApi.verifyEmail.mockResolvedValue({
    message: 'Email verified successfully',
    userId: VERIFIED_USER_ID,
    alreadyVerified: false,
  })
  authApi.resendVerification.mockResolvedValue({ message: 'generic' })
  authApi.login.mockResolvedValue({
    accessToken: 'access',
    refreshToken: 'refresh',
    user: SIGNED_IN_USER,
  })
  authApi.register.mockResolvedValue({
    accessToken: 'access',
    refreshToken: 'refresh',
    user: SIGNED_IN_USER,
  })
  authApi.requestPasswordReset.mockResolvedValue({ message: 'generic' })
  authApi.resetPassword.mockResolvedValue({ message: 'Password reset successfully' })
  mockDesktopViewport(false)
})

afterEach(() => {
  vi.useRealTimers()
  useLocaleStore.setState({ locale: 'en' })
})

describe('parseResetToken', () => {
  it('reads the reset token from the URL fragment', () => {
    expect(parseResetToken(`#token=${RESET_TOKEN}`)).toBe(RESET_TOKEN)
  })

  it('returns null when the fragment carries no token', () => {
    expect(parseResetToken('')).toBeNull()
    expect(parseResetToken('#token=')).toBeNull()
  })
})

describe('ratePasswordStrength', () => {
  it('grows with length and variety', () => {
    expect(ratePasswordStrength('')).toBe(PasswordStrengths.EMPTY)
    expect(ratePasswordStrength('short')).toBe(PasswordStrengths.WEAK)
    expect(ratePasswordStrength('abcdefgh')).toBe(PasswordStrengths.FAIR)
    expect(ratePasswordStrength('abcdefgh12')).toBe(PasswordStrengths.STRONG)
    expect(ratePasswordStrength('a long sentence works')).toBe(PasswordStrengths.VERY_STRONG)
  })
})

describe('parseVerificationToken', () => {
  it('reads the token from the URL fragment', () => {
    expect(parseVerificationToken(`#token=${VALID_TOKEN}`)).toBe(VALID_TOKEN)
  })

  it('returns null when the fragment has no token or a malformed one', () => {
    expect(parseVerificationToken('')).toBeNull()
    expect(parseVerificationToken('#token=')).toBeNull()
    expect(parseVerificationToken('#token=not-a-token')).toBeNull()
  })
})

describe('ResendVerificationForm', () => {
  it('shows an inline error and does not call the API for an invalid email', async () => {
    const user = userEvent.setup()
    renderWithQueryClient(<ResendVerificationForm defaultEmail="" />)

    await user.type(screen.getByLabelText('Email'), 'not-an-email')
    await user.click(screen.getByRole('button', { name: 'Resend email' }))

    expect(await screen.findByText('Check your email address.')).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true')
    expect(authApi.resendVerification).not.toHaveBeenCalled()
  })

  it('sends the normalised email and shows a neutral message, never an affirmative one', async () => {
    const user = userEvent.setup()
    renderWithQueryClient(<ResendVerificationForm defaultEmail="" />)

    await user.type(screen.getByLabelText('Email'), '  Lea@Example.com ')
    await user.click(screen.getByRole('button', { name: 'Resend email' }))

    expect(await screen.findByRole('status')).toHaveTextContent(NEUTRAL_RESEND_MESSAGE)
    expect(authApi.resendVerification).toHaveBeenCalledWith(STORED_EMAIL)
  })

  it('disables the button for 60 seconds with a visible countdown after a resend', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime.bind(vi) })
    renderWithQueryClient(<ResendVerificationForm defaultEmail={STORED_EMAIL} />)

    await user.click(screen.getByRole('button', { name: 'Resend email' }))

    expect(await screen.findByRole('button', { name: 'Resend in 60 s' })).toBeDisabled()
    act(() => {
      vi.advanceTimersByTime(MS_PER_SECOND)
    })
    expect(screen.getByRole('button', { name: 'Resend in 59 s' })).toBeDisabled()
    act(() => {
      vi.advanceTimersByTime(RESEND_COOLDOWN_SECONDS * MS_PER_SECOND)
    })
    expect(screen.getByRole('button', { name: 'Resend email' })).toBeEnabled()
  })

  it('shows "too many attempts" when the API rate-limits the resend', async () => {
    authApi.resendVerification.mockRejectedValue(apiError(429, ErrorCode.RATE_LIMIT_EXCEEDED))
    const user = userEvent.setup()
    renderWithQueryClient(<ResendVerificationForm defaultEmail={STORED_EMAIL} />)

    await user.click(screen.getByRole('button', { name: 'Resend email' }))

    expect(await screen.findByRole('status')).toHaveTextContent(
      'Too many attempts, try again later.',
    )
    expect(screen.getByRole('button', { name: 'Resend email' })).toBeEnabled()
  })

  it('shows a connection message when the resend fails for another reason', async () => {
    authApi.resendVerification.mockRejectedValue(apiError(0, 'NETWORK_ERROR'))
    const user = userEvent.setup()
    renderWithQueryClient(<ResendVerificationForm defaultEmail={STORED_EMAIL} />)

    await user.click(screen.getByRole('button', { name: 'Resend email' }))

    expect(await screen.findByRole('status')).toHaveTextContent(
      "We couldn't send the email. Check your connection and try again.",
    )
  })
})

describe('countGraceDaysLeft', () => {
  const now = Date.parse('2026-11-30T12:00:00.000Z')

  it('counts every started day left before the deadline', () => {
    expect(countGraceDaysLeft(new Date('2026-12-07T12:00:00.000Z'), now)).toBe(7)
    expect(countGraceDaysLeft(new Date('2026-12-02T11:00:00.000Z'), now)).toBe(2)
  })

  it('is the last day once less than a day is left, and none once the deadline is past', () => {
    expect(countGraceDaysLeft(new Date('2026-12-01T11:59:00.000Z'), now)).toBe(1)
    expect(hasGracePeriodEnded(countGraceDaysLeft(new Date('2026-11-30T11:00:00.000Z'), now))).toBe(
      true,
    )
  })
})

describe('EmailVerificationGraceBanner', () => {
  const graceDeadline = deadlineIn(4.5)

  beforeEach(() => {
    authStorage.getStoredUser.mockReturnValue({
      email: STORED_EMAIL,
      emailVerificationDeadlineAt: graceDeadline,
    })
    authStorage.getRefreshToken.mockReturnValue('refresh-token')
    usersApi.fetchCurrentUser.mockResolvedValue({
      email: STORED_EMAIL,
      emailVerificationDeadlineAt: graceDeadline,
    })
  })

  it('reminds an unverified user how many days are left, from the server deadline', async () => {
    renderWithQueryClient(<EmailVerificationGraceBanner />)

    expect(await screen.findByText('Confirm your email, 5 days left')).toBeInTheDocument()
    expect(screen.getByText(new RegExp(STORED_EMAIL))).toBeInTheDocument()
    expect(usersApi.fetchCurrentUser).toHaveBeenCalledOnce()
  })

  it('warns on the last day that the account is blocked from tomorrow', async () => {
    usersApi.fetchCurrentUser.mockResolvedValue({
      email: STORED_EMAIL,
      emailVerificationDeadlineAt: deadlineIn(0.5),
    })
    renderWithQueryClient(<EmailVerificationGraceBanner />)

    expect(await screen.findByText('Confirm your email today')).toBeInTheDocument()
    expect(screen.getByText(/Your account will be blocked from tomorrow/)).toBeInTheDocument()
  })

  it('counts the days left against the current time, not the last fetch', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    renderWithQueryClient(<EmailVerificationGraceBanner />)
    expect(await screen.findByText('Confirm your email, 5 days left')).toBeInTheDocument()

    act(() => {
      vi.setSystemTime(Date.now() + 4 * MS_PER_DAY)
      vi.advanceTimersByTime(60 * MS_PER_SECOND)
    })

    expect(screen.getByText('Confirm your email today')).toBeInTheDocument()
  })

  it('renders nothing once the deadline is past', async () => {
    usersApi.fetchCurrentUser.mockResolvedValue({
      email: STORED_EMAIL,
      emailVerificationDeadlineAt: deadlineIn(-0.5),
    })
    renderWithQueryClient(<EmailVerificationGraceBanner />)

    await waitFor(() => {
      expect(usersApi.fetchCurrentUser).toHaveBeenCalledOnce()
    })
    expect(screen.queryByText(/Confirm your email/)).not.toBeInTheDocument()
  })

  it('renders nothing and calls no API for a verified user', () => {
    authStorage.getStoredUser.mockReturnValue({
      email: STORED_EMAIL,
      emailVerificationDeadlineAt: null,
    })
    const { container } = renderWithQueryClient(<EmailVerificationGraceBanner />)

    expect(container).toBeEmptyDOMElement()
    expect(usersApi.fetchCurrentUser).not.toHaveBeenCalled()
  })

  it('stores the fresh user and shows nothing once the server says the email is verified', async () => {
    const verifiedUser = { email: STORED_EMAIL, emailVerificationDeadlineAt: null }
    usersApi.fetchCurrentUser.mockResolvedValue(verifiedUser)
    renderWithQueryClient(<EmailVerificationGraceBanner />)

    await waitFor(() => {
      expect(authStorage.saveStoredUser).toHaveBeenCalledWith(verifiedUser)
    })
    expect(screen.queryByText(/Confirm your email/)).not.toBeInTheDocument()
  })

  it('disappears without a reload when the stored user becomes verified', async () => {
    renderWithQueryClient(<EmailVerificationGraceBanner />)
    expect(await screen.findByText('Confirm your email, 5 days left')).toBeInTheDocument()

    authStorage.getStoredUser.mockReturnValue({
      email: STORED_EMAIL,
      emailVerificationDeadlineAt: null,
    })
    act(() => {
      window.dispatchEvent(new StorageEvent('storage'))
    })

    await waitFor(() => {
      expect(screen.queryByText('Confirm your email, 5 days left')).not.toBeInTheDocument()
    })
  })

  it('resends to the account email with the neutral message and the cooldown', async () => {
    const user = userEvent.setup()
    renderWithQueryClient(<EmailVerificationGraceBanner />)

    await user.click(await screen.findByRole('button', { name: 'Resend email' }))

    expect(await screen.findByRole('status')).toHaveTextContent(NEUTRAL_RESEND_MESSAGE)
    expect(authApi.resendVerification).toHaveBeenCalledWith(STORED_EMAIL)
    expect(screen.getByRole('button', { name: /Resend in \d+ s/ })).toBeDisabled()
  })

  it('tells the user to try later when the resend is rate-limited', async () => {
    authApi.resendVerification.mockRejectedValue(apiError(429, ErrorCode.RATE_LIMIT_EXCEEDED))
    const user = userEvent.setup()
    renderWithQueryClient(<EmailVerificationGraceBanner />)

    await user.click(await screen.findByRole('button', { name: 'Resend email' }))

    expect(await screen.findByRole('status')).toHaveTextContent(
      'Too many attempts, try again later.',
    )
  })

  it('stays hidden for the rest of the session once dismissed', async () => {
    const user = userEvent.setup()
    const { unmount } = renderWithQueryClient(<EmailVerificationGraceBanner />)

    await user.click(await screen.findByRole('button', { name: 'Dismiss' }))

    await waitFor(() => {
      expect(screen.queryByText('Confirm your email, 5 days left')).not.toBeInTheDocument()
    })
    unmount()
    renderWithQueryClient(<EmailVerificationGraceBanner />)
    expect(screen.queryByText('Confirm your email, 5 days left')).not.toBeInTheDocument()

    sessionStorage.clear()
    act(() => {
      window.dispatchEvent(new StorageEvent('storage'))
    })
    expect(await screen.findByText('Confirm your email, 5 days left')).toBeInTheDocument()
  })
})

describe('CheckInboxScreen', () => {
  beforeEach(() => {
    authStorage.getStoredUser.mockReturnValue({ email: STORED_EMAIL })
    authStorage.getRefreshToken.mockReturnValue('refresh-token')
  })

  it('shows the stored email in the copy and prefills the resend field', () => {
    renderWithQueryClient(<CheckInboxScreen />)

    expect(screen.getByRole('heading', { level: 1, name: 'Check your inbox' })).toBeInTheDocument()
    expect(screen.getByText(STORED_EMAIL)).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toHaveValue(STORED_EMAIL)
  })

  it('refreshes the session and opens the lists once the email is verified', async () => {
    const user = userEvent.setup()
    renderWithQueryClient(<CheckInboxScreen />)

    await user.click(screen.getByRole('button', { name: "I've verified my email" }))

    await waitFor(() => {
      expect(router.replace).toHaveBeenCalledWith('/lists')
    })
    expect(sessionClient.refreshAccessToken).toHaveBeenCalledOnce()
  })

  it('stays on the screen with a hint while the email is still not verified', async () => {
    sessionClient.refreshAccessToken.mockRejectedValue(apiError(403, ErrorCode.EMAIL_NOT_VERIFIED))
    const user = userEvent.setup()
    renderWithQueryClient(<CheckInboxScreen />)

    await user.click(screen.getByRole('button', { name: "I've verified my email" }))

    expect(
      await screen.findByText(
        "We haven't seen your confirmation yet. Open the link in the email, then try again.",
      ),
    ).toBeInTheDocument()
    expect(router.replace).not.toHaveBeenCalled()
  })

  it('sends the user to the login page when there is no session to refresh', async () => {
    authStorage.getStoredUser.mockReturnValue(null)
    authStorage.getRefreshToken.mockReturnValue(null)
    const user = userEvent.setup()
    renderWithQueryClient(<CheckInboxScreen />)

    expect(screen.getByLabelText('Email')).toHaveValue('')
    await user.click(screen.getByRole('button', { name: "I've verified my email" }))

    await waitFor(() => {
      expect(router.replace).toHaveBeenCalledWith('/auth/login')
    })
    expect(sessionClient.refreshAccessToken).not.toHaveBeenCalled()
  })

  it('keeps the pending invitation when the user must log in again', async () => {
    savePendingInviteToken(INVITE_TOKEN, null)
    authStorage.getRefreshToken.mockReturnValue(null)
    const user = userEvent.setup()
    renderWithQueryClient(<CheckInboxScreen />)

    await user.click(screen.getByRole('button', { name: "I've verified my email" }))

    await waitFor(() => {
      expect(router.replace).toHaveBeenCalledWith('/auth/login?next=%2Finvites%2Faccept')
    })
  })

  it('reloads into the login page, keeping the invitation, when the session has ended', async () => {
    savePendingInviteToken(INVITE_TOKEN, null)
    sessionClient.refreshAccessToken.mockRejectedValue(apiError(401, 'REFRESH_FAILED'))
    const user = userEvent.setup()
    renderWithQueryClient(<CheckInboxScreen />)

    await user.click(screen.getByRole('button', { name: "I've verified my email" }))

    await waitFor(() => {
      expect(fullPageNavigation.navigateWithFullReload).toHaveBeenCalledWith(
        '/auth/login?next=%2Finvites%2Faccept',
      )
    })
    expect(router.replace).not.toHaveBeenCalled()
  })
})

describe('VerifyEmailScreen', () => {
  it('verifies the token once, even in StrictMode, and clears it from the URL', async () => {
    openVerificationLink(`#token=${VALID_TOKEN}`)
    renderWithQueryClient(
      <StrictMode>
        <VerifyEmailScreen />
      </StrictMode>,
    )

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Email confirmed' }),
    ).toBeInTheDocument()
    expect(authApi.verifyEmail).toHaveBeenCalledOnce()
    expect(authApi.verifyEmail).toHaveBeenCalledWith(VALID_TOKEN)
    expect(window.location.hash).toBe('')
  })

  it('asks a user without a stored session to log in', async () => {
    openVerificationLink(`#token=${VALID_TOKEN}`)
    renderWithQueryClient(<VerifyEmailScreen />)

    expect(
      await screen.findByText('Your account is ready. Please log in to continue.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Log in' })).toHaveAttribute('href', '/auth/login')
    expect(sessionClient.refreshAccessToken).not.toHaveBeenCalled()
  })

  it('sends the log-in back to a pending invitation', async () => {
    savePendingInviteToken(INVITE_TOKEN, null)
    openVerificationLink(`#token=${VALID_TOKEN}`)
    renderWithQueryClient(<VerifyEmailScreen />)

    expect(await screen.findByRole('link', { name: 'Log in' })).toHaveAttribute(
      'href',
      '/auth/login?next=%2Finvites%2Faccept',
    )
  })

  it('takes a signed-in user back to a pending invitation once verified', async () => {
    savePendingInviteToken(INVITE_TOKEN, null)
    authStorage.getRefreshToken.mockReturnValue('refresh-token')
    openVerificationLink(`#token=${VALID_TOKEN}`)
    renderWithQueryClient(<VerifyEmailScreen />)

    expect(
      await screen.findByText('Your email is confirmed. Taking you back to your invitation.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Continue' })).toHaveAttribute(
      'href',
      '/invites/accept',
    )
    await waitFor(
      () => {
        expect(router.replace).toHaveBeenCalledExactlyOnceWith('/invites/accept')
      },
      { timeout: WRAP_TIMEOUT_MS },
    )
  })

  it('refreshes a stored session, wraps the gift once, then opens the lists', async () => {
    authStorage.getRefreshToken.mockReturnValue('refresh-token')
    openVerificationLink(`#token=${VALID_TOKEN}`)
    renderWithQueryClient(<VerifyEmailScreen />)

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Email confirmed' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Continue' })).toHaveAttribute('href', '/lists')
    expect(router.replace).not.toHaveBeenCalled()
    await waitFor(
      () => {
        expect(router.replace).toHaveBeenCalledExactlyOnceWith('/lists')
      },
      { timeout: WRAP_TIMEOUT_MS },
    )
    expect(sessionClient.refreshAccessToken).toHaveBeenCalledOnce()
  })

  it('keeps the other signed-in account untouched when the link belongs to another account', async () => {
    authStorage.getRefreshToken.mockReturnValue('refresh-token')
    authStorage.getStoredUser.mockReturnValue({ id: OTHER_USER_ID, email: STORED_EMAIL })
    openVerificationLink(`#token=${VALID_TOKEN}`)
    renderWithQueryClient(<VerifyEmailScreen />)

    expect(
      await screen.findByText(
        "This email address is confirmed. You're still signed in with your other account on this device.",
      ),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Continue' })).toHaveAttribute('href', '/lists')
    expect(sessionClient.refreshAccessToken).not.toHaveBeenCalled()
    expect(router.replace).not.toHaveBeenCalled()
  })

  it('falls back to "please log in" when the stored session cannot be refreshed', async () => {
    authStorage.getRefreshToken.mockReturnValue('refresh-token')
    sessionClient.refreshAccessToken.mockRejectedValue(apiError(0, 'NETWORK_ERROR'))
    openVerificationLink(`#token=${VALID_TOKEN}`)
    renderWithQueryClient(<VerifyEmailScreen />)

    expect(await screen.findByRole('link', { name: 'Log in' })).toBeInTheDocument()
    expect(router.replace).not.toHaveBeenCalled()
  })

  it('says it is redirecting to login, without a button, when the stored session has ended', async () => {
    authStorage.getRefreshToken.mockReturnValue('refresh-token')
    sessionClient.refreshAccessToken.mockRejectedValue(apiError(401, 'REFRESH_FAILED'))
    openVerificationLink(`#token=${VALID_TOKEN}`)
    renderWithQueryClient(<VerifyEmailScreen />)

    expect(
      await screen.findByText(
        "Your account is ready. Your session has expired, so we're taking you to the login page…",
      ),
    ).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Log in' })).not.toBeInTheDocument()
    expect(router.replace).not.toHaveBeenCalled()
    expect(fullPageNavigation.navigateWithFullReload).toHaveBeenCalledWith('/auth/login')
  })

  it('keeps the pending invitation when the stored session has ended', async () => {
    savePendingInviteToken(INVITE_TOKEN, VERIFIED_USER_ID)
    authStorage.getRefreshToken.mockReturnValue('refresh-token')
    sessionClient.refreshAccessToken.mockRejectedValue(apiError(401, 'REFRESH_FAILED'))
    openVerificationLink(`#token=${VALID_TOKEN}`)
    renderWithQueryClient(<VerifyEmailScreen />)

    await waitFor(() => {
      expect(fullPageNavigation.navigateWithFullReload).toHaveBeenCalledWith(
        '/auth/login?next=%2Finvites%2Faccept',
      )
    })
  })

  it("does not offer another account's pending invitation after verification", async () => {
    savePendingInviteToken(INVITE_TOKEN, OTHER_USER_ID)
    openVerificationLink(`#token=${VALID_TOKEN}`)
    renderWithQueryClient(<VerifyEmailScreen />)

    expect(await screen.findByRole('link', { name: 'Log in' })).toHaveAttribute(
      'href',
      '/auth/login',
    )
  })

  it('says the account is suspended, without a log-in button', async () => {
    authStorage.getRefreshToken.mockReturnValue('refresh-token')
    sessionClient.refreshAccessToken.mockRejectedValue(apiError(403, ErrorCode.ACCOUNT_BANNED))
    openVerificationLink(`#token=${VALID_TOKEN}`)
    renderWithQueryClient(<VerifyEmailScreen />)

    expect(
      await screen.findByRole('heading', { level: 1, name: 'This account is suspended' }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Log in' })).not.toBeInTheDocument()
    expect(router.replace).not.toHaveBeenCalled()
  })

  it('never resumes the stored session when the link is rejected, since its owner is unknown', async () => {
    savePendingInviteToken(INVITE_TOKEN, null)
    authApi.verifyEmail.mockRejectedValue(apiError(400, ErrorCode.BAD_REQUEST))
    authStorage.getRefreshToken.mockReturnValue('refresh-token')
    authStorage.getStoredUser.mockReturnValue({ id: OTHER_USER_ID, email: STORED_EMAIL })
    openVerificationLink(`#token=${VALID_TOKEN}`)
    renderWithQueryClient(<VerifyEmailScreen />)

    expect(
      await screen.findByRole('heading', { level: 1, name: 'This link is no longer valid' }),
    ).toBeInTheDocument()
    expect(sessionClient.refreshAccessToken).not.toHaveBeenCalled()
    expect(router.replace).not.toHaveBeenCalled()
  })

  it('tells the user to wait when the verification is rate-limited', async () => {
    authApi.verifyEmail.mockRejectedValue(apiError(429, ErrorCode.RATE_LIMIT_EXCEEDED))
    openVerificationLink(`#token=${VALID_TOKEN}`)
    renderWithQueryClient(<VerifyEmailScreen />)

    expect(await screen.findByRole('heading', { name: 'Too many attempts' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
  })

  it('shows the invalid-link state with the resend form when the API rejects the token', async () => {
    authApi.verifyEmail.mockRejectedValue(apiError(400, ErrorCode.BAD_REQUEST))
    authStorage.getStoredUser.mockReturnValue({ email: STORED_EMAIL })
    openVerificationLink(`#token=${VALID_TOKEN}`)
    renderWithQueryClient(<VerifyEmailScreen />)

    expect(
      await screen.findByRole('heading', { level: 1, name: 'This link is no longer valid' }),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toHaveValue(STORED_EMAIL)
    expect(screen.getByRole('button', { name: 'Resend email' })).toBeEnabled()
  })

  it('shows the invalid-link state without calling the API when the token is missing', async () => {
    openVerificationLink('')
    renderWithQueryClient(<VerifyEmailScreen />)

    expect(
      await screen.findByRole('heading', { level: 1, name: 'This link is no longer valid' }),
    ).toBeInTheDocument()
    expect(authApi.verifyEmail).not.toHaveBeenCalled()
  })

  it('shows an error state with a retry when the API cannot be reached', async () => {
    authApi.verifyEmail.mockRejectedValueOnce(apiError(500, ErrorCode.INTERNAL_ERROR))
    openVerificationLink(`#token=${VALID_TOKEN}`)
    const user = userEvent.setup()
    renderWithQueryClient(<VerifyEmailScreen />)

    await user.click(await screen.findByRole('button', { name: 'Try again' }))

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Email confirmed' }),
    ).toBeInTheDocument()
    expect(authApi.verifyEmail).toHaveBeenCalledTimes(2)
  })
})

describe('LoginScreen', () => {
  function renderLogin(): void {
    renderWithQueryClient(
      <LoginScreen
        returnPath="/lists/42"
        signupHref="/auth/signup"
        legalDocuments={{ terms: null, privacy: null }}
        offeredProviders={[]}
        failure={null}
      />,
    )
  }

  async function submitLogin(email: string, password: string): Promise<void> {
    const user = userEvent.setup()
    await user.type(screen.getByLabelText('Email'), email)
    await user.type(screen.getByLabelText('Password'), password)
    await user.click(screen.getByRole('button', { name: 'Log in' }))
  }

  it('shows the email, password, forgot-password and sign-up links', () => {
    renderLogin()

    expect(screen.getByRole('heading', { level: 1, name: 'Log in' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Forgot password?' })).toHaveAttribute(
      'href',
      '/auth/forgot-password',
    )
    expect(screen.getByRole('link', { name: 'Create an account' })).toHaveAttribute(
      'href',
      '/auth/signup',
    )
    expect(screen.queryByRole('button', { name: /google/i })).not.toBeInTheDocument()
  })

  it('validates inline without calling the API', async () => {
    const user = userEvent.setup()
    renderLogin()

    await user.type(screen.getByLabelText('Email'), 'not-an-email')
    await user.click(screen.getByRole('button', { name: 'Log in' }))

    expect(await screen.findByText('Check your email address.')).toBeInTheDocument()
    expect(screen.getByText('Enter your password.')).toBeInTheDocument()
    expect(authApi.login).not.toHaveBeenCalled()
  })

  it('saves the session and goes back to the page the user came from', async () => {
    renderLogin()

    await submitLogin('  Lea@Example.com ', 'secret-password')

    await waitFor(() => {
      expect(router.replace).toHaveBeenCalledWith('/lists/42')
    })
    expect(authApi.login).toHaveBeenCalledWith({ email: STORED_EMAIL, password: 'secret-password' })
    expect(authStorage.saveSession).toHaveBeenCalledWith('access', 'refresh', SIGNED_IN_USER)
    expect(router.refresh).toHaveBeenCalledOnce()
  })

  it('applies the account language on the device', async () => {
    authApi.login.mockResolvedValue({
      accessToken: 'access',
      refreshToken: 'refresh',
      user: { ...SIGNED_IN_USER, locale: 'fr' },
    })
    renderLogin()

    await submitLogin(STORED_EMAIL, 'secret-password')

    await waitFor(() => {
      expect(router.refresh).toHaveBeenCalledOnce()
    })
    expect(useLocaleStore.getState().locale).toBe('fr')
    expect(document.cookie).toContain('keimelion_locale=fr')
  })

  it('shows wrong credentials under the password field', async () => {
    authApi.login.mockRejectedValue(apiError(401, ErrorCode.UNAUTHORIZED))
    renderLogin()

    await submitLogin(STORED_EMAIL, 'wrong-password')

    expect(await screen.findByText('Wrong email or password.')).toBeInTheDocument()
    expect(screen.getByLabelText('Password')).toHaveAttribute('aria-invalid', 'true')
    expect(router.replace).not.toHaveBeenCalled()
  })

  it.each([
    [429, ErrorCode.RATE_LIMIT_EXCEEDED, 'Too many attempts. Wait a minute, then try again.'],
    [403, ErrorCode.ACCOUNT_BANNED, 'This account has been suspended.'],
    [
      0,
      'NETWORK_ERROR',
      "We can't reach Keimêlion right now. Check your connection and try again.",
    ],
  ])('maps a %i %s error to a targeted message', async (status, code, message) => {
    authApi.login.mockRejectedValue(apiError(status, code))
    renderLogin()

    await submitLogin(STORED_EMAIL, 'secret-password')

    expect(await screen.findByRole('alert')).toHaveTextContent(message)
  })

  it('maps a server validation issue to the field it names', async () => {
    authApi.login.mockRejectedValue(
      new ApiError({
        status: 422,
        code: ErrorCode.UNPROCESSABLE_ENTITY,
        message: 'Validation failed',
        metadata: { issues: [{ path: 'email', message: 'Invalid email', code: 'invalid_format' }] },
      }),
    )
    renderLogin()

    await submitLogin(STORED_EMAIL, 'secret-password')

    expect(await screen.findByText('Check your email address.')).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true')
  })

  it('sends an unverified account to check-inbox with the typed email prefilled', async () => {
    authApi.login.mockRejectedValue(apiError(403, ErrorCode.EMAIL_NOT_VERIFIED))
    renderLogin()

    await submitLogin('unverified@example.com', 'secret-password')

    await waitFor(() => {
      expect(router.push).toHaveBeenCalledWith('/auth/check-inbox')
    })
    renderWithQueryClient(<CheckInboxScreen />)
    expect(screen.getAllByLabelText('Email').at(-1)).toHaveValue('unverified@example.com')
    expect(screen.getByText('unverified@example.com')).toBeInTheDocument()
  })
})

describe('SignupScreen', () => {
  const LEGAL_DOCUMENTS = {
    terms: <p>Free for everyone.</p>,
    privacy: <p>We collect only what makes lists work.</p>,
  }

  async function fillSignup(username: string, email: string, password: string): Promise<void> {
    const user = userEvent.setup()
    await user.type(screen.getByLabelText('Username'), username)
    await user.type(screen.getByLabelText('Email'), email)
    await user.type(screen.getByLabelText('Password'), password)
    await user.click(screen.getByRole('button', { name: 'Create my account' }))
  }

  it('shows the password rule and checks the fields inline', async () => {
    renderWithQueryClient(
      <SignupScreen
        loginHref="/auth/login"
        returnPath={null}
        legalDocuments={LEGAL_DOCUMENTS}
        offeredProviders={[]}
        failure={null}
      />,
    )

    expect(screen.getByText('At least 8 characters')).toBeInTheDocument()
    await fillSignup('Léa Marie', STORED_EMAIL, 'short')

    expect(
      await screen.findByText('Letters, numbers, - and _ only, no spaces.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Choose at least 8 characters.')).toBeInTheDocument()
    expect(authApi.register).not.toHaveBeenCalled()
  })

  it('names what is missing, and leaves an empty username out', async () => {
    const user = userEvent.setup()
    renderWithQueryClient(
      <SignupScreen
        loginHref="/auth/login"
        returnPath={null}
        legalDocuments={LEGAL_DOCUMENTS}
        offeredProviders={[]}
        failure={null}
      />,
    )
    expect(screen.getByLabelText('Username')).not.toBeRequired()
    expect(screen.getByLabelText('Email')).toBeRequired()

    await user.click(screen.getByRole('button', { name: 'Create my account' }))

    expect(await screen.findByText('Enter your email.')).toBeInTheDocument()
    expect(screen.getByText('Choose at least 8 characters.')).toBeInTheDocument()
    expect(screen.getByLabelText('Username')).not.toHaveAttribute('aria-invalid', 'true')

    await user.type(screen.getByLabelText('Email'), STORED_EMAIL)
    await user.type(screen.getByLabelText('Password'), 'a long sentence works')
    await user.click(screen.getByRole('button', { name: 'Create my account' }))

    await waitFor(() => {
      expect(authApi.register).toHaveBeenCalledWith({
        username: null,
        email: STORED_EMAIL,
        password: 'a long sentence works',
      })
    })
  })

  it('asks for a username no longer than the profile allows', async () => {
    renderWithQueryClient(
      <SignupScreen
        loginHref="/auth/login"
        returnPath={null}
        legalDocuments={LEGAL_DOCUMENTS}
        offeredProviders={[]}
        failure={null}
      />,
    )

    await fillSignup('a'.repeat(USERNAME_MAX_LENGTH + 1), STORED_EMAIL, 'a long sentence works')

    expect(await screen.findByText('100 characters at most.')).toBeInTheDocument()
    expect(authApi.register).not.toHaveBeenCalled()
  })

  it('signs the new account in and opens the onboarding right away', async () => {
    renderWithQueryClient(
      <SignupScreen
        loginHref="/auth/login"
        returnPath={null}
        legalDocuments={LEGAL_DOCUMENTS}
        offeredProviders={[]}
        failure={null}
      />,
    )

    await fillSignup('Léa', 'Lea@Example.com', 'a long sentence works')

    await waitFor(() => {
      expect(router.replace).toHaveBeenCalledWith('/lists/new')
    })
    expect(authApi.register).toHaveBeenCalledWith({
      username: 'Léa',
      email: STORED_EMAIL,
      password: 'a long sentence works',
    })
    expect(authStorage.saveSession).toHaveBeenCalledWith('access', 'refresh', SIGNED_IN_USER)
  })

  it('goes back to the page the user came from after a sign-up', async () => {
    renderWithQueryClient(
      <SignupScreen
        loginHref="/auth/login?next=%2Finvites%2Faccept"
        returnPath="/invites/accept"
        legalDocuments={LEGAL_DOCUMENTS}
        offeredProviders={[]}
        failure={null}
      />,
    )

    await fillSignup('Léa', STORED_EMAIL, 'a long sentence works')

    await waitFor(() => {
      expect(router.replace).toHaveBeenCalledWith('/invites/accept')
    })
  })

  it('shows a taken email under the email field', async () => {
    authApi.register.mockRejectedValue(apiError(409, ErrorCode.CONFLICT))
    renderWithQueryClient(
      <SignupScreen
        loginHref="/auth/login"
        returnPath={null}
        legalDocuments={LEGAL_DOCUMENTS}
        offeredProviders={[]}
        failure={null}
      />,
    )

    await fillSignup('Léa', STORED_EMAIL, 'a long sentence works')

    expect(
      await screen.findByText('An account already exists with this email. Log in instead?'),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true')
  })

  it('shows a taken username under the username field', async () => {
    authApi.register.mockRejectedValue(apiError(409, ErrorCode.USERNAME_TAKEN))
    renderWithQueryClient(
      <SignupScreen
        loginHref="/auth/login"
        returnPath={null}
        legalDocuments={LEGAL_DOCUMENTS}
        offeredProviders={[]}
        failure={null}
      />,
    )

    await fillSignup('Léa', STORED_EMAIL, 'a long sentence works')

    expect(
      await screen.findByText('This username is already taken. Try another one.'),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Username')).toHaveAttribute('aria-invalid', 'true')
  })

  it('opens the terms in a sheet without losing the form', async () => {
    const user = userEvent.setup()
    renderWithQueryClient(
      <SignupScreen
        loginHref="/auth/login"
        returnPath={null}
        legalDocuments={LEGAL_DOCUMENTS}
        offeredProviders={[]}
        failure={null}
      />,
    )
    await user.type(screen.getByLabelText('Username'), 'Léa')

    await user.click(screen.getByRole('link', { name: 'Terms of use' }))

    expect(await screen.findByRole('dialog', { name: 'Terms of use' })).toHaveTextContent(
      'Free for everyone.',
    )
    await user.click(screen.getByRole('button', { name: 'Close' }))
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
    expect(screen.getByLabelText('Username')).toHaveValue('Léa')
    expect(screen.getByRole('link', { name: 'Privacy policy' })).toHaveAttribute(
      'href',
      '/en/legal#privacy',
    )
  })
})

describe('ForgotPasswordScreen', () => {
  it('confirms the link was sent without telling whether the account exists', async () => {
    const user = userEvent.setup()
    renderWithQueryClient(<ForgotPasswordScreen offeredProviders={[]} />)

    await user.type(screen.getByLabelText('Email'), STORED_EMAIL)
    await user.click(screen.getByRole('button', { name: 'Send the link' }))

    expect(await screen.findByRole('status')).toHaveTextContent(
      `Done. If ${STORED_EMAIL} has an account, the link is on its way. It's valid for 1 hour.`,
    )
    expect(authApi.requestPasswordReset).toHaveBeenCalledWith(STORED_EMAIL)
  })

  it('shows a rate limit inline', async () => {
    authApi.requestPasswordReset.mockRejectedValue(apiError(429, ErrorCode.RATE_LIMIT_EXCEEDED))
    const user = userEvent.setup()
    renderWithQueryClient(<ForgotPasswordScreen offeredProviders={[]} />)

    await user.type(screen.getByLabelText('Email'), STORED_EMAIL)
    await user.click(screen.getByRole('button', { name: 'Send the link' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Too many attempts. Wait a minute, then try again.',
    )
  })
})

describe('ResetPasswordScreen', () => {
  function openResetLink(hash: string): void {
    window.history.replaceState(null, '', `/auth/reset-password${hash}`)
  }

  async function chooseNewPassword(password: string, confirmation: string): Promise<void> {
    const user = userEvent.setup()
    await user.type(screen.getByLabelText('New password'), password)
    await user.type(screen.getByLabelText('Confirm'), confirmation)
    await user.click(screen.getByRole('button', { name: 'Save and log in' }))
  }

  it('shows the expired state with a new-link action when the link has no token', async () => {
    openResetLink('')
    renderWithQueryClient(<ResetPasswordScreen />)

    expect(
      await screen.findByRole('heading', { level: 1, name: 'This link has expired' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ask for a new one' })).toHaveAttribute(
      'href',
      '/auth/forgot-password',
    )
  })

  it('reads the token from the fragment, removes it from the URL and saves the password', async () => {
    openResetLink(`#token=${RESET_TOKEN}`)
    renderWithQueryClient(
      <StrictMode>
        <ResetPasswordScreen />
      </StrictMode>,
    )
    expect(window.location.hash).toBe('')

    await chooseNewPassword('a long sentence works', 'a long sentence works')

    await waitFor(() => {
      expect(router.replace).toHaveBeenCalledWith('/auth/login')
    })
    expect(authApi.resetPassword).toHaveBeenCalledWith({
      passwordResetToken: RESET_TOKEN,
      password: 'a long sentence works',
    })
    expect(authStorage.clearSession).toHaveBeenCalledOnce()
  })

  it('checks the confirmation inline', async () => {
    openResetLink(`#token=${RESET_TOKEN}`)
    renderWithQueryClient(<ResetPasswordScreen />)

    await chooseNewPassword('a long sentence works', 'another sentence')

    expect(await screen.findByText("The two passwords don't match.")).toBeInTheDocument()
    expect(authApi.resetPassword).not.toHaveBeenCalled()
  })

  it('switches to the expired state when the API rejects the token', async () => {
    authApi.resetPassword.mockRejectedValue(apiError(400, ErrorCode.INVALID_RESET_TOKEN))
    openResetLink(`#token=${RESET_TOKEN}`)
    renderWithQueryClient(<ResetPasswordScreen />)

    await chooseNewPassword('a long sentence works', 'a long sentence works')

    expect(
      await screen.findByRole('heading', { level: 1, name: 'This link has expired' }),
    ).toBeInTheDocument()
  })
})

describe('ConfirmEmailChangeScreen', () => {
  beforeEach(() => {
    usersApi.confirmEmailChange.mockResolvedValue(undefined)
  })

  function openEmailChangeLink(hash: string): void {
    window.history.replaceState(null, '', `/auth/confirm-email-change${hash}`)
    renderWithQueryClient(
      <StrictMode>
        <ConfirmEmailChangeScreen />
      </StrictMode>,
    )
  }

  async function confirmChange(): Promise<void> {
    await userEvent.setup().click(screen.getByRole('button', { name: 'Confirm the change' }))
  }

  it('sends nothing until the user confirms, then ends the local session', async () => {
    openEmailChangeLink(`#token=${RESET_TOKEN}`)
    expect(window.location.hash).toBe('')
    expect(usersApi.confirmEmailChange).not.toHaveBeenCalled()

    await confirmChange()

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Address changed' }),
    ).toBeInTheDocument()
    expect(usersApi.confirmEmailChange).toHaveBeenCalledOnce()
    expect(usersApi.confirmEmailChange.mock.calls[0]?.[0]).toEqual({ token: RESET_TOKEN })
    expect(authStorage.clearSession).toHaveBeenCalledOnce()
    expect(screen.getByRole('link', { name: 'Log in' })).toHaveAttribute('href', '/auth/login')
  })

  it.each(['', '#token=not-a-token'])(
    'says the link is invalid for the fragment "%s"',
    async (hash) => {
      openEmailChangeLink(hash)

      expect(
        await screen.findByRole('heading', { level: 1, name: 'This link is no longer valid' }),
      ).toBeInTheDocument()
      expect(screen.getByRole('link', { name: 'Go to my profile' })).toHaveAttribute(
        'href',
        '/profile',
      )
    },
  )

  it.each([
    [400, ErrorCode.INVALID_EMAIL_CHANGE_TOKEN, 'This link is no longer valid'],
    [409, ErrorCode.CONFLICT, 'This address is already taken'],
  ])(
    'keeps the session and says the address has not changed on a %i %s',
    async (status, code, title) => {
      usersApi.confirmEmailChange.mockRejectedValue(apiError(status, code))
      openEmailChangeLink(`#token=${RESET_TOKEN}`)
      await confirmChange()

      expect(await screen.findByRole('heading', { level: 1, name: title })).toBeInTheDocument()
      expect(screen.getByRole('alert')).toHaveTextContent('Your address has not changed')
      expect(authStorage.clearSession).not.toHaveBeenCalled()
    },
  )

  it('stays on the confirmation to try again when the API cannot be reached', async () => {
    usersApi.confirmEmailChange.mockRejectedValueOnce(apiError(0, 'NETWORK_ERROR'))
    openEmailChangeLink(`#token=${RESET_TOKEN}`)
    await confirmChange()
    expect(await screen.findByRole('alert')).toBeVisible()

    await confirmChange()

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Address changed' }),
    ).toBeInTheDocument()
  })
})
