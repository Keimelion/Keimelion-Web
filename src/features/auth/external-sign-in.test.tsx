import { QueryClientProvider } from '@tanstack/react-query'
import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ApiError, ClientErrorCode } from '@keimelion/sdk/client'
import { ErrorCode } from '@keimelion/sdk/enums'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useLocaleStore } from '@/lib/i18n/locale-store'
import { createQueryClient } from '@/lib/query-client'
import { createIntlWrapper, renderWithQueryClient } from '@/test/test-utils'
import { mockDesktopViewport } from '@/test/viewport-mock'
import { ExternalCallbackScreen } from './components/external-callback-screen'
import { ForgotPasswordScreen } from './components/forgot-password-screen'
import { LoginScreen } from './components/login-screen'
import { SignupScreen } from './components/signup-screen'
import { findOfferedProvider, listOfferedProviders } from './offered-providers'
import type { OfferedProvider } from './offered-providers'

const WEB_APP_URL = 'https://app.example.com'
const CLIENT_ID = 'client-id.apps.googleusercontent.com'
const GOOGLE: OfferedProvider = { provider: 'google', clientId: CLIENT_ID }
const PENDING_SIGN_IN_KEY = 'keimelion_external_sign_in'
const CODE = '4/0AfgeXvu-code'
const STATE = 'state-of-this-tab'
const CODE_VERIFIER = 'v'.repeat(43)
const LEGAL_DOCUMENTS = { terms: <p>The terms</p>, privacy: <p>The privacy policy</p> }
const USER = { id: 'user-1', email: 'lea@example.com', role: 'user', locale: 'en' }

const router = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }))
const authStorage = vi.hoisted(() => ({
  getStoredUser: vi.fn(() => null),
  getRefreshToken: vi.fn(() => null),
  saveSession: vi.fn(),
  clearSession: vi.fn(),
}))
const authApi = vi.hoisted(() => ({
  loginWithProvider: vi.fn(),
  login: vi.fn(),
  register: vi.fn(),
}))
const fullPageNavigation = vi.hoisted(() => ({
  navigateWithFullReload: vi.fn<(path: string) => void>(),
  isLeavingPage: vi.fn(() => false),
}))

vi.hoisted(() => {
  process.env.NEXT_PUBLIC_WEB_APP_URL = 'https://app.example.com'
})
vi.mock('next/navigation', () => ({ useRouter: () => router }))
vi.mock('@/data-access/_shared/auth-storage', () => authStorage)
vi.mock('@/data-access/auth/auth.api', () => authApi)
vi.mock('@/lib/full-page-navigation', () => fullPageNavigation)

interface PendingSignIn {
  provider: string
  state: string
  codeVerifier: string
  returnPath: string | null
  acceptsTerms: boolean
}

function readPendingSignIn(): PendingSignIn {
  return JSON.parse(sessionStorage.getItem(PENDING_SIGN_IN_KEY) ?? '{}') as PendingSignIn
}

function returnFromGoogle(query: Record<string, string>, returnPath: string | null = null): void {
  storePendingSignIn('google', returnPath)
  openCallback(query)
}

function storePendingSignIn(provider: string, returnPath: string | null): void {
  const pendingSignIn: PendingSignIn = {
    provider,
    state: STATE,
    codeVerifier: CODE_VERIFIER,
    returnPath,
    acceptsTerms: false,
  }
  sessionStorage.setItem(PENDING_SIGN_IN_KEY, JSON.stringify(pendingSignIn))
}

function openCallback(query: Record<string, string>): void {
  const search = new URLSearchParams(query).toString()
  window.history.replaceState(null, '', `/auth/google/callback?${search}`)
}

function answerWithSession(isNewAccount: boolean, locale = 'en'): void {
  authApi.loginWithProvider.mockResolvedValue({
    accessToken: 'access',
    refreshToken: 'refresh',
    user: { ...USER, locale },
    isNewAccount,
  })
}

function apiError(status: number, code: ErrorCode | ClientErrorCode): ApiError {
  return new ApiError({ status, code, message: code, metadata: {} })
}

async function hashToBase64Url(value: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))
  return Buffer.from(digest).toString('base64url')
}

async function leaveThrough(buttonName: string): Promise<URL> {
  fullPageNavigation.navigateWithFullReload.mockClear()
  await userEvent.click(screen.getByRole('button', { name: buttonName }))
  await waitFor(() => {
    expect(fullPageNavigation.navigateWithFullReload).toHaveBeenCalled()
  })
  return new URL(fullPageNavigation.navigateWithFullReload.mock.lastCall?.[0] ?? '')
}

beforeEach(() => {
  vi.clearAllMocks()
  sessionStorage.clear()
  localStorage.clear()
  answerWithSession(false)
  mockDesktopViewport(false)
})

afterEach(() => {
  vi.unstubAllEnvs()
  useLocaleStore.setState({ locale: 'en' })
})

describe('listOfferedProviders', () => {
  it('leaves a provider out until its client id is configured', () => {
    vi.stubEnv('GOOGLE_CLIENT_ID', '')
    expect(listOfferedProviders()).toEqual([])
    expect(findOfferedProvider('google')).toBeNull()

    vi.stubEnv('GOOGLE_CLIENT_ID', CLIENT_ID)
    expect(listOfferedProviders()).toEqual([GOOGLE])
    expect(findOfferedProvider('google')).toEqual(GOOGLE)
    expect(findOfferedProvider('myspace')).toBeNull()
  })
})

describe('leaving for the provider', () => {
  function renderLogin(returnPath: string | null): void {
    renderWithQueryClient(
      <LoginScreen returnPath={returnPath} signupHref="/auth/signup" offeredProviders={[GOOGLE]} />,
    )
  }

  it('asks Google for a code tied to this tab', async () => {
    renderLogin('/lists/42')

    const url = await leaveThrough('Continue with Google')

    const { provider, state, codeVerifier, returnPath } = readPendingSignIn()
    expect(`${url.origin}${url.pathname}`).toBe('https://accounts.google.com/o/oauth2/v2/auth')
    expect(Object.fromEntries(url.searchParams)).toEqual({
      client_id: CLIENT_ID,
      redirect_uri: `${WEB_APP_URL}/auth/google/callback`,
      response_type: 'code',
      scope: 'openid email profile',
      state,
      code_challenge: await hashToBase64Url(codeVerifier),
      code_challenge_method: 'S256',
      prompt: 'select_account',
      hl: 'en',
    })
    expect(codeVerifier).toMatch(/^[\w-]{43}$/)
    expect(url.toString()).not.toContain(codeVerifier)
    expect(provider).toBe('google')
    expect(returnPath).toBe('/lists/42')
  })

  it('draws new secrets on every attempt', async () => {
    renderLogin(null)
    await leaveThrough('Continue with Google')
    const firstAttempt = readPendingSignIn()

    act(() => {
      window.dispatchEvent(new Event('pageshow'))
    })
    await leaveThrough('Continue with Google')

    const secondAttempt = readPendingSignIn()
    expect(secondAttempt.state).not.toBe(firstAttempt.state)
    expect(secondAttempt.codeVerifier).not.toBe(firstAttempt.codeVerifier)
  })

  it('makes the button usable again when the browser goes back from Google', async () => {
    renderLogin(null)
    await leaveThrough('Continue with Google')
    const button = screen.getByRole('button', { name: 'Continue with Google' })
    expect(button).toHaveAttribute('aria-busy', 'true')

    act(() => {
      window.dispatchEvent(new Event('pageshow'))
    })

    await waitFor(() => {
      expect(button).not.toHaveAttribute('aria-busy')
    })
  })

  it('never accepts the terms from the login page, which does not show them', async () => {
    renderLogin(null)

    await leaveThrough('Continue with Google')

    expect(screen.queryByRole('link', { name: 'Terms of use' })).not.toBeInTheDocument()
    expect(readPendingSignIn().acceptsTerms).toBe(false)
  })

  it('accepts the terms from the sign-up page, which shows them once', async () => {
    renderWithQueryClient(
      <SignupScreen
        loginHref="/auth/login"
        returnPath={null}
        legalDocuments={LEGAL_DOCUMENTS}
        offeredProviders={[GOOGLE]}
      />,
    )

    await leaveThrough('Continue with Google')

    expect(screen.getByRole('link', { name: 'Terms of use' })).toBeInTheDocument()
    expect(readPendingSignIn().acceptsTerms).toBe(true)
  })
})

describe('ExternalCallbackScreen', () => {
  function renderCallback(): void {
    render(
      <QueryClientProvider client={createQueryClient()}>
        <ExternalCallbackScreen offeredProvider={GOOGLE} legalDocuments={LEGAL_DOCUMENTS} />
      </QueryClientProvider>,
      { wrapper: createIntlWrapper(), reactStrictMode: true },
    )
  }

  it('opens the session once, even when StrictMode replays effects, and leaves no trace of the code', async () => {
    returnFromGoogle({ code: CODE, state: STATE }, '/lists/42?tab=gifts')

    renderCallback()

    await waitFor(() => {
      expect(router.replace).toHaveBeenCalledExactlyOnceWith('/lists/42?tab=gifts')
    })
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(authApi.loginWithProvider).toHaveBeenCalledExactlyOnceWith('google', {
      code: CODE,
      codeVerifier: CODE_VERIFIER,
      acceptsTerms: false,
    })
    expect(authStorage.saveSession).toHaveBeenCalledWith('access', 'refresh', USER)
    expect(router.refresh).toHaveBeenCalledOnce()
    expect(window.location.search).toBe('')
    expect(sessionStorage.getItem(PENDING_SIGN_IN_KEY)).toBeNull()
  })

  it.each([
    { account: 'a new account', isNewAccount: true, nextPath: '/lists/new' },
    { account: 'a known account', isNewAccount: false, nextPath: '/lists' },
  ])('takes $account to $nextPath by default', async ({ isNewAccount, nextPath }) => {
    answerWithSession(isNewAccount)
    returnFromGoogle({ code: CODE, state: STATE })

    renderCallback()

    await waitFor(() => {
      expect(router.replace).toHaveBeenCalledWith(nextPath)
    })
  })

  it('asks before creating an account, then goes through the same Google account again', async () => {
    authApi.loginWithProvider.mockRejectedValue(apiError(404, ErrorCode.OAUTH_ACCOUNT_NOT_FOUND))
    returnFromGoogle({ code: CODE, state: STATE }, '/lists/42')

    renderCallback()

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Create your account' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to log in' })).toHaveAttribute(
      'href',
      '/auth/login?next=%2Flists%2F42',
    )
    expect(screen.getByRole('link', { name: 'Terms of use' })).toBeInTheDocument()

    const url = await leaveThrough('Create my account with Google')

    expect(url.searchParams.has('prompt')).toBe(false)
    expect(readPendingSignIn()).toMatchObject({ returnPath: '/lists/42', acceptsTerms: true })
  })

  it('applies the account language on the device', async () => {
    answerWithSession(false, 'fr')
    returnFromGoogle({ code: CODE, state: STATE })

    renderCallback()

    await waitFor(() => {
      expect(useLocaleStore.getState().locale).toBe('fr')
    })
  })

  it('goes back to the login page without an error when the visitor cancels', async () => {
    returnFromGoogle({ error: 'access_denied', state: STATE }, '/lists/42')

    renderCallback()

    await waitFor(() => {
      expect(router.replace).toHaveBeenCalledWith('/auth/login?next=%2Flists%2F42')
    })
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(authApi.loginWithProvider).not.toHaveBeenCalled()
  })

  it.each([
    { reason: 'the state is not the one of this tab', query: { code: CODE, state: 'forged' } },
    { reason: 'the state is missing', query: { code: CODE } },
    { reason: 'the code is missing', query: { state: STATE } },
    { reason: 'Google reports an error', query: { error: 'server_error', state: STATE } },
  ])('never calls the API when $reason', async ({ query }) => {
    returnFromGoogle(query)

    renderCallback()

    expect(
      await screen.findByRole('heading', { level: 1, name: "We couldn't log you in" }),
    ).toBeInTheDocument()
    expect(authApi.loginWithProvider).not.toHaveBeenCalled()
  })

  it('never calls the API for a return this tab did not ask for', async () => {
    openCallback({ code: CODE, state: STATE })

    renderCallback()

    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to log in' })).toHaveAttribute(
      'href',
      '/auth/login',
    )
    expect(authApi.loginWithProvider).not.toHaveBeenCalled()
  })

  it('never calls the API when the sign-in was started with another provider', async () => {
    storePendingSignIn('facebook', null)
    openCallback({ code: CODE, state: STATE })

    renderCallback()

    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(authApi.loginWithProvider).not.toHaveBeenCalled()
  })

  it.each([
    {
      error: apiError(409, ErrorCode.OAUTH_EMAIL_TAKEN),
      title: 'You already have an account',
      description: /^A Keimêlion account already uses the email of your Google account\./,
    },
    {
      error: apiError(403, ErrorCode.OAUTH_EMAIL_NOT_VERIFIED),
      title: "Google hasn't verified your email",
      description: /^Verify it in your Google account, then try again\./,
    },
    {
      error: apiError(403, ErrorCode.ACCOUNT_BANNED),
      title: "We couldn't log you in",
      description: 'This account has been suspended.',
    },
    {
      error: apiError(401, ErrorCode.UNAUTHORIZED),
      title: "We couldn't log you in",
      description: 'This account was deleted.',
    },
    {
      error: apiError(429, ErrorCode.RATE_LIMIT_EXCEEDED),
      title: "We couldn't log you in",
      description: 'Too many attempts. Wait a minute, then try again.',
    },
    {
      error: apiError(0, ClientErrorCode.NETWORK_ERROR),
      title: "We couldn't log you in",
      description: /^We can't reach Keimêlion right now\./,
    },
    {
      error: apiError(502, ErrorCode.OAUTH_PROVIDER_UNAVAILABLE),
      title: "We couldn't log you in",
      description: 'Something went wrong on our side. Please try again.',
    },
  ])('explains $error.code and keeps the way back', async ({ error, title, description }) => {
    authApi.loginWithProvider.mockRejectedValue(error)
    returnFromGoogle({ code: CODE, state: STATE }, '/lists/42')

    renderCallback()

    expect(await screen.findByRole('heading', { level: 1, name: title })).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent(description)
    expect(screen.getByRole('link', { name: 'Back to log in' })).toHaveAttribute(
      'href',
      '/auth/login?next=%2Flists%2F42',
    )
    expect(authStorage.saveSession).not.toHaveBeenCalled()
    expect(authStorage.clearSession).not.toHaveBeenCalled()
    expect(router.replace).not.toHaveBeenCalled()
  })
})

describe('ForgotPasswordScreen', () => {
  it('tells accounts created with a provider they have no password, once one is offered', () => {
    const { unmount } = renderWithQueryClient(<ForgotPasswordScreen offeredProviders={[]} />)
    expect(screen.queryByText(/no password to reset/)).not.toBeInTheDocument()
    unmount()

    renderWithQueryClient(<ForgotPasswordScreen offeredProviders={[GOOGLE]} />)
    expect(
      screen.getByText(
        "If you signed up with Google, there's no password to reset: log in the same way.",
      ),
    ).toBeVisible()
  })
})
