import { QueryClientProvider } from '@tanstack/react-query'
import { act, render, screen, waitFor, within } from '@testing-library/react'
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
import { readExternalSignInFailure } from './external-sign-in-failure'
import type { ExternalSignInFailure } from './external-sign-in-failure'
import { findOfferedProvider, listOfferedProviders } from './offered-providers'
import type { OfferedProvider } from './offered-providers'

const WEB_APP_URL = 'https://app.example.com'
const CLIENT_ID = 'client-id.apps.googleusercontent.com'
const GOOGLE: OfferedProvider = { provider: 'google', clientId: CLIENT_ID }
const PENDING_SIGN_IN_KEY = 'keimelion_external_sign_in'
const CODE = '4/0AfgeXvu-code'
const STATE = 'state-of-this-tab'
const CODE_VERIFIER = 'v'.repeat(43)
const UNUSABLE_RETURN_PATH = '/auth/login?provider=google&error=INVALID_OAUTH_CODE'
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
  stopNavigation: vi.fn(),
  isLeavingPage: vi.fn(() => false),
}))

vi.hoisted(() => {
  process.env.NEXT_PUBLIC_WEB_APP_URL = 'https://app.example.com'
})
vi.mock('next/navigation', () => ({ useRouter: () => router }))
vi.mock('@/data-access/_shared/auth-storage', () => authStorage)
vi.mock('@/data-access/auth/auth.api', () => authApi)
vi.mock('@/lib/hold-at-least', () => ({ holdAtLeast: async (task: Promise<unknown>) => task }))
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

function storePendingSignIn(
  provider: string,
  returnPath: string | null,
  acceptsTerms = false,
): void {
  const pendingSignIn: PendingSignIn = {
    provider,
    state: STATE,
    codeVerifier: CODE_VERIFIER,
    returnPath,
    acceptsTerms,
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
  await userEvent.click(await screen.findByRole('button', { name: buttonName }))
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

function renderLogin(
  returnPath: string | null = null,
  failure: ExternalSignInFailure | null = null,
): void {
  renderWithQueryClient(
    <LoginScreen
      returnPath={returnPath}
      signupHref="/auth/signup"
      offeredProviders={[GOOGLE]}
      failure={failure}
    />,
  )
}

function renderSignup(failure: ExternalSignInFailure | null = null): void {
  renderWithQueryClient(
    <SignupScreen
      loginHref="/auth/login?next=%2Flists%2F42"
      returnPath="/lists/42"
      legalDocuments={LEGAL_DOCUMENTS}
      offeredProviders={[GOOGLE]}
      failure={failure}
    />,
  )
}

describe('leaving for the provider', () => {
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
    renderLogin()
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

  it('says where the visitor is heading, until the browser goes back from Google', async () => {
    renderLogin()
    await leaveThrough('Continue with Google')

    const title = screen.getByRole('heading', { level: 1 })
    expect(title).toHaveTextContent('Off to Google')
    expect(title).toHaveFocus()
    expect(screen.queryByRole('button', { name: 'Log in' })).not.toBeInTheDocument()

    act(() => {
      window.dispatchEvent(new Event('pageshow'))
    })

    expect(await screen.findByRole('heading', { level: 1, name: 'Log in' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Continue with Google' })).toHaveFocus()
  })

  it('stays on the page and keeps what was typed when the visitor cancels', async () => {
    renderLogin()
    await userEvent.type(screen.getByLabelText('Email'), 'lea@example.com')
    await leaveThrough('Continue with Google')

    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(fullPageNavigation.stopNavigation).toHaveBeenCalledOnce()
    expect(screen.getByRole('heading', { level: 1, name: 'Log in' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Continue with Google' })).toHaveFocus()
    expect(screen.getByLabelText('Email')).toHaveValue('lea@example.com')
  })

  it('never leaves once cancelled, even if the request was still being prepared', async () => {
    const { promise: hash, resolve: finishHash } = Promise.withResolvers<ArrayBuffer>()
    vi.spyOn(crypto.subtle, 'digest').mockReturnValueOnce(hash)
    renderLogin()
    await userEvent.click(screen.getByRole('button', { name: 'Continue with Google' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Cancel' }))

    await act(async () => {
      finishHash(new ArrayBuffer(32))
      await hash
    })

    expect(fullPageNavigation.navigateWithFullReload).not.toHaveBeenCalled()
    expect(screen.getByRole('heading', { level: 1, name: 'Log in' })).toBeInTheDocument()
  })

  it('never accepts the terms from the login page, which does not show them', async () => {
    renderLogin()
    expect(screen.queryByRole('link', { name: 'Terms of use' })).not.toBeInTheDocument()

    await leaveThrough('Continue with Google')

    expect(readPendingSignIn().acceptsTerms).toBe(false)
  })

  it('accepts the terms from the sign-up page, which shows them once', async () => {
    renderSignup()
    expect(screen.getByRole('link', { name: 'Terms of use' })).toBeInTheDocument()

    await leaveThrough('Continue with Google')

    expect(readPendingSignIn().acceptsTerms).toBe(true)
  })
})

describe('coming back without a session', () => {
  function readFailure(error: string, provider = 'google'): ExternalSignInFailure | null {
    return readExternalSignInFailure({ provider, error }, [GOOGLE])
  }

  it.each([
    {
      code: ErrorCode.OAUTH_EMAIL_TAKEN,
      message: 'An account already exists with this email. Log in with your password.',
    },
    {
      code: ErrorCode.OAUTH_EMAIL_NOT_VERIFIED,
      message: "Google didn't give us a verified email. Try another way.",
    },
    {
      code: ErrorCode.OAUTH_PROVIDER_UNAVAILABLE,
      message: "Google isn't responding right now. Try again or use your email.",
    },
    { code: ErrorCode.ACCOUNT_BANNED, message: 'This account has been suspended.' },
    { code: ErrorCode.UNAUTHORIZED, message: 'This account was deleted.' },
    {
      code: ErrorCode.RATE_LIMIT_EXCEEDED,
      message: 'Too many attempts. Wait a minute, then try again.',
    },
    { code: ClientErrorCode.NETWORK_ERROR, message: /^We can't reach Keimêlion right now\./ },
    {
      code: ErrorCode.INVALID_OAUTH_CODE,
      message: 'Something went wrong on our side. Please try again.',
    },
  ])('explains $code above the form', ({ code, message }) => {
    renderLogin(null, readFailure(code))

    const alert = screen.getByRole('alert')
    expect(alert).toHaveTextContent(message)
    expect(within(alert).queryByRole('link')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Continue with Google' })).toBeInTheDocument()
  })

  it('leads from the sign-up page to the login page when the email is taken', () => {
    renderSignup(readFailure(ErrorCode.OAUTH_EMAIL_TAKEN))

    expect(within(screen.getByRole('alert')).getByRole('link', { name: 'Log in' })).toHaveAttribute(
      'href',
      '/auth/login?next=%2Flists%2F42',
    )
  })

  it('ignores a provider that is not offered and an address without a reason', () => {
    expect(readFailure(ErrorCode.OAUTH_EMAIL_TAKEN, 'myspace')).toBeNull()
    expect(readExternalSignInFailure({ error: ErrorCode.OAUTH_EMAIL_TAKEN }, [GOOGLE])).toBeNull()
    expect(readExternalSignInFailure({ provider: 'google' }, [GOOGLE])).toBeNull()
    expect(
      readExternalSignInFailure({ provider: 'google', error: ErrorCode.OAUTH_EMAIL_TAKEN }, []),
    ).toBeNull()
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
      await screen.findByRole('heading', { level: 1, name: 'Create an account' }),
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

  it.each([
    { startPath: '/auth/login', acceptsTerms: false },
    { startPath: '/auth/signup', acceptsTerms: true },
  ])('goes back to $startPath without an error when the visitor cancels', async (start) => {
    storePendingSignIn('google', '/lists/42', start.acceptsTerms)
    openCallback({ error: 'access_denied', state: STATE })

    renderCallback()

    await waitFor(() => {
      expect(router.replace).toHaveBeenCalledExactlyOnceWith(
        `${start.startPath}?next=%2Flists%2F42`,
      )
    })
    expect(authApi.loginWithProvider).not.toHaveBeenCalled()
  })

  it('goes back to the login page without an error when it is opened by itself', async () => {
    openCallback({})

    renderCallback()

    await waitFor(() => {
      expect(router.replace).toHaveBeenCalledExactlyOnceWith('/auth/login')
    })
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

    await waitFor(() => {
      expect(router.replace).toHaveBeenCalledExactlyOnceWith(UNUSABLE_RETURN_PATH)
    })
    expect(authApi.loginWithProvider).not.toHaveBeenCalled()
  })

  it('never calls the API for a return this tab did not ask for', async () => {
    openCallback({ code: CODE, state: STATE })

    renderCallback()

    await waitFor(() => {
      expect(router.replace).toHaveBeenCalledExactlyOnceWith(UNUSABLE_RETURN_PATH)
    })
    expect(authApi.loginWithProvider).not.toHaveBeenCalled()
  })

  it('never calls the API when the sign-in was started with another provider', async () => {
    storePendingSignIn('facebook', null)
    openCallback({ code: CODE, state: STATE })

    renderCallback()

    await waitFor(() => {
      expect(router.replace).toHaveBeenCalledExactlyOnceWith(UNUSABLE_RETURN_PATH)
    })
    expect(authApi.loginWithProvider).not.toHaveBeenCalled()
  })

  it.each([
    { error: apiError(409, ErrorCode.OAUTH_EMAIL_TAKEN), acceptsTerms: false, startPath: 'login' },
    { error: apiError(409, ErrorCode.OAUTH_EMAIL_TAKEN), acceptsTerms: true, startPath: 'signup' },
    { error: apiError(403, ErrorCode.ACCOUNT_BANNED), acceptsTerms: false, startPath: 'login' },
    { error: apiError(401, ErrorCode.UNAUTHORIZED), acceptsTerms: false, startPath: 'login' },
    { error: apiError(0, ClientErrorCode.NETWORK_ERROR), acceptsTerms: true, startPath: 'signup' },
  ])('takes $error.code back to $startPath, where the visitor started', async (refusal) => {
    authApi.loginWithProvider.mockRejectedValue(refusal.error)
    storePendingSignIn('google', '/lists/42', refusal.acceptsTerms)
    openCallback({ code: CODE, state: STATE })

    renderCallback()

    await waitFor(() => {
      expect(router.replace).toHaveBeenCalledExactlyOnceWith(
        `/auth/${refusal.startPath}?provider=google&error=${refusal.error.code}&next=%2Flists%2F42`,
      )
    })
    expect(authStorage.saveSession).not.toHaveBeenCalled()
    expect(authStorage.clearSession).not.toHaveBeenCalled()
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
