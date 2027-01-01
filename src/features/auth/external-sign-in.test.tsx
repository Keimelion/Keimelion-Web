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
import { PasswordRemovedBanner } from './components/password-removed-banner'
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
  getStoredUser: vi.fn<() => { id: string } | null>(() => null),
  getRefreshToken: vi.fn(() => null),
  saveStoredUser: vi.fn(),
  saveSession: vi.fn(),
  clearSession: vi.fn(),
}))
const authApi = vi.hoisted(() => ({
  loginWithProvider: vi.fn(),
  signUpWithProvider: vi.fn(),
  login: vi.fn(),
  register: vi.fn(),
}))
const usersApi = vi.hoisted(() => ({ linkProvider: vi.fn(), fetchCurrentUser: vi.fn() }))
const notify = vi.hoisted(() => ({
  notifySuccess: vi.fn(),
  notifyError: vi.fn(),
}))
const fullPageNavigation = vi.hoisted(() => ({
  navigateWithFullReload: vi.fn<(path: string) => void>(),
  stopNavigation: vi.fn(),
  isLeavingPage: vi.fn(() => false),
}))

vi.hoisted(() => {
  process.env.NEXT_PUBLIC_WEB_APP_URL = 'https://app.example.com'
})
vi.mock('next/navigation', () => ({ useRouter: () => router, usePathname: () => '/lists' }))
vi.mock('@/data-access/_shared/auth-storage', () => authStorage)
vi.mock('@/data-access/auth/auth.api', () => authApi)
vi.mock('@/data-access/users/users.api', () => usersApi)
vi.mock('@/lib/hold-at-least', () => ({ holdAtLeast: async (task: Promise<unknown>) => task }))
vi.mock('@/lib/notify', () => notify)
vi.mock('@/lib/full-page-navigation', () => fullPageNavigation)

interface PendingSignIn {
  provider: string
  state: string
  codeVerifier: string
  returnPath: string | null
  startPath: string
  linkingUserId: string | null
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
  startPath = '/auth/login',
  linkingUserId: string | null = null,
): void {
  const pendingSignIn: PendingSignIn = {
    provider,
    state: STATE,
    codeVerifier: CODE_VERIFIER,
    returnPath,
    startPath,
    linkingUserId,
  }
  sessionStorage.setItem(PENDING_SIGN_IN_KEY, JSON.stringify(pendingSignIn))
}

function openCallback(query: Record<string, string>): void {
  const search = new URLSearchParams(query).toString()
  window.history.replaceState(null, '', `/auth/google/callback?${search}`)
}

function answerWithSession(locale = 'en'): void {
  authApi.loginWithProvider.mockResolvedValue({
    accessToken: 'access',
    refreshToken: 'refresh',
    user: { ...USER, locale },
    isNewAccount: false,
  })
}

function answerWithLink(link: {
  isPasswordRemoved: boolean
  hasPassword: boolean
  locale?: string
}): void {
  authApi.loginWithProvider.mockResolvedValue({
    accessToken: 'access',
    refreshToken: 'refresh',
    user: {
      ...USER,
      locale: link.locale ?? 'en',
      hasPassword: link.hasPassword,
      linkedProviders: ['google'],
    },
    isNewAccount: false,
    isNewlyLinked: true,
    isPasswordRemoved: link.isPasswordRemoved,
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
  answerWithSession()
  authStorage.getStoredUser.mockReturnValue(null)
  vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined)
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

  it('shows the terms once on the sign-up page', () => {
    renderSignup()

    expect(screen.getByRole('link', { name: 'Terms of use' })).toBeInTheDocument()
  })
})

describe('coming back without a session', () => {
  function readFailure(error: string, provider = 'google'): ExternalSignInFailure | null {
    return readExternalSignInFailure({ provider, error }, [GOOGLE])
  }

  it.each([
    {
      code: ErrorCode.OAUTH_EMAIL_TAKEN,
      message:
        'You already have an account. This address is already in use. Log in the way you usually do, then link Google from your profile.',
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
  function renderCallback(isLinking = false): void {
    render(
      <QueryClientProvider client={createQueryClient()}>
        <ExternalCallbackScreen
          provider="google"
          isLinking={isLinking}
          legalDocuments={LEGAL_DOCUMENTS}
        />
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

  it('opens the lists by default', async () => {
    returnFromGoogle({ code: CODE, state: STATE })

    renderCallback()

    await waitFor(() => {
      expect(router.replace).toHaveBeenCalledWith('/lists')
    })
  })

  it('creates the account at once from the sign-up page, which shows the terms', async () => {
    authApi.loginWithProvider.mockResolvedValue({
      accessToken: 'access',
      refreshToken: 'refresh',
      user: USER,
      isNewAccount: true,
    })
    storePendingSignIn('google', null, '/auth/signup')
    openCallback({ code: CODE, state: STATE })

    renderCallback()

    await waitFor(() => {
      expect(router.replace).toHaveBeenCalledExactlyOnceWith('/lists/new')
    })
    expect(authApi.loginWithProvider).toHaveBeenCalledExactlyOnceWith('google', {
      code: CODE,
      codeVerifier: CODE_VERIFIER,
      acceptsTerms: true,
    })
    expect(authApi.signUpWithProvider).not.toHaveBeenCalled()
  })

  describe('when no account uses this Google account', () => {
    const SIGN_UP_TOKEN = 'signed-identity'

    beforeEach(() => {
      authApi.loginWithProvider.mockRejectedValue(
        new ApiError({
          status: 404,
          code: ErrorCode.OAUTH_ACCOUNT_NOT_FOUND,
          message: 'No account',
          metadata: { email: 'lea@gmail.com', signUpToken: SIGN_UP_TOKEN },
        }),
      )
      authApi.signUpWithProvider.mockResolvedValue({
        accessToken: 'access',
        refreshToken: 'refresh',
        user: USER,
      })
    })

    it.each([
      { returnPath: null, nextPath: '/lists/new' },
      { returnPath: '/lists/42', nextPath: '/lists/42' },
    ])(
      'asks first, then creates the account and opens $nextPath',
      async ({ returnPath, nextPath }) => {
        returnFromGoogle({ code: CODE, state: STATE }, returnPath)
        renderCallback()

        expect(
          await screen.findByRole('heading', { level: 1, name: 'Create your account?' }),
        ).toBeInTheDocument()
        expect(screen.getByText('lea@gmail.com')).toBeInTheDocument()
        expect(screen.getByRole('link', { name: 'Terms of use' })).toBeInTheDocument()
        expect(authApi.signUpWithProvider).not.toHaveBeenCalled()
        expect(authStorage.saveSession).not.toHaveBeenCalled()
        expect(router.replace).not.toHaveBeenCalled()

        await userEvent.click(screen.getByRole('button', { name: 'Create my account' }))

        await waitFor(() => {
          expect(router.replace).toHaveBeenCalledExactlyOnceWith(nextPath)
        })
        expect(authApi.signUpWithProvider).toHaveBeenCalledExactlyOnceWith('google', {
          signUpToken: SIGN_UP_TOKEN,
        })
        expect(authStorage.saveSession).toHaveBeenCalledWith('access', 'refresh', USER)
      },
    )

    it('leads back to the login page without creating anything', async () => {
      returnFromGoogle({ code: CODE, state: STATE }, '/lists/42')
      renderCallback()

      expect(await screen.findByRole('link', { name: 'Back to log in' })).toHaveAttribute(
        'href',
        '/auth/login?next=%2Flists%2F42',
      )
      expect(authApi.signUpWithProvider).not.toHaveBeenCalled()
    })

    it('goes back to the start with the reason when the account cannot be created', async () => {
      authApi.signUpWithProvider.mockRejectedValue(apiError(409, ErrorCode.OAUTH_EMAIL_TAKEN))
      returnFromGoogle({ code: CODE, state: STATE })
      renderCallback()

      await userEvent.click(await screen.findByRole('button', { name: 'Create my account' }))

      await waitFor(() => {
        expect(router.replace).toHaveBeenCalledExactlyOnceWith(
          '/auth/login?provider=google&error=OAUTH_EMAIL_TAKEN',
        )
      })
    })
  })

  it('applies the account language on the device', async () => {
    answerWithSession('fr')
    returnFromGoogle({ code: CODE, state: STATE })

    renderCallback()

    await waitFor(() => {
      expect(useLocaleStore.getState().locale).toBe('fr')
    })
  })

  it.each([{ startPath: '/auth/login' }, { startPath: '/auth/signup' }])(
    'goes back to $startPath without an error when the visitor cancels',
    async ({ startPath }) => {
      storePendingSignIn('google', '/lists/42', startPath)
      openCallback({ error: 'access_denied', state: STATE })

      renderCallback()

      await waitFor(() => {
        expect(router.replace).toHaveBeenCalledExactlyOnceWith(`${startPath}?next=%2Flists%2F42`)
      })
      expect(authApi.loginWithProvider).not.toHaveBeenCalled()
    },
  )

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
    { error: apiError(409, ErrorCode.OAUTH_EMAIL_TAKEN), startPath: '/auth/login' },
    { error: apiError(409, ErrorCode.OAUTH_EMAIL_TAKEN), startPath: '/auth/signup' },
    { error: apiError(403, ErrorCode.ACCOUNT_BANNED), startPath: '/auth/login' },
    { error: apiError(401, ErrorCode.UNAUTHORIZED), startPath: '/auth/login' },
    { error: apiError(0, ClientErrorCode.NETWORK_ERROR), startPath: '/auth/signup' },
  ])('takes $error.code back to $startPath, where the visitor started', async (refusal) => {
    authApi.loginWithProvider.mockRejectedValue(refusal.error)
    storePendingSignIn('google', '/lists/42', refusal.startPath)
    openCallback({ code: CODE, state: STATE })

    renderCallback()

    await waitFor(() => {
      expect(router.replace).toHaveBeenCalledExactlyOnceWith(
        `${refusal.startPath}?provider=google&error=${refusal.error.code}&next=%2Flists%2F42`,
      )
    })
    expect(authStorage.saveSession).not.toHaveBeenCalled()
    expect(authStorage.clearSession).not.toHaveBeenCalled()
  })

  it('says that the provider was added to the account, in the language of the account', async () => {
    answerWithLink({ isPasswordRemoved: false, hasPassword: true, locale: 'fr' })
    returnFromGoogle({ code: CODE, state: STATE })

    renderCallback()

    await waitFor(() => {
      expect(notify.notifySuccess).toHaveBeenCalledExactlyOnceWith({
        title: 'Google a été ajouté à votre compte',
      })
    })
    expect(router.replace).toHaveBeenCalledWith('/lists')
  })

  it('reminds that the old password was removed, until the reader closes it for good', async () => {
    answerWithLink({ isPasswordRemoved: true, hasPassword: false })
    returnFromGoogle({ code: CODE, state: STATE })
    renderCallback()
    await waitFor(() => {
      expect(router.replace).toHaveBeenCalledWith('/lists')
    })
    authStorage.getStoredUser.mockReturnValue(USER)
    usersApi.fetchCurrentUser.mockResolvedValue({
      ...USER,
      hasPassword: false,
      linkedProviders: ['google'],
    })

    expect(notify.notifySuccess).not.toHaveBeenCalled()
    const { unmount } = renderWithQueryClient(<PasswordRemovedBanner />)
    expect(await screen.findByText('Log in with Google from now on')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Set a password' })).toHaveAttribute(
      'href',
      '/profile?set-password=true',
    )
    await userEvent.click(screen.getByRole('button', { name: 'Dismiss' }))
    await waitFor(() => {
      expect(screen.queryByText('Log in with Google from now on')).not.toBeInTheDocument()
    })
    unmount()

    renderWithQueryClient(<PasswordRemovedBanner />)
    expect(screen.queryByText('Log in with Google from now on')).not.toBeInTheDocument()
  })

  it('says nothing when the account was already known', async () => {
    returnFromGoogle({ code: CODE, state: STATE })

    renderCallback()

    await waitFor(() => {
      expect(router.replace).toHaveBeenCalledWith('/lists')
    })
    expect(notify.notifySuccess).not.toHaveBeenCalled()
  })

  describe('when a signed-in user links the provider', () => {
    const LINKED_USER = { ...USER, hasPassword: true, linkedProviders: ['google'] }

    beforeEach(() => {
      authStorage.getStoredUser.mockReturnValue(USER)
      storePendingSignIn('google', null, '/profile', USER.id)
    })

    it('links it to the current account without opening another session', async () => {
      usersApi.linkProvider.mockResolvedValue(LINKED_USER)
      openCallback({ code: CODE, state: STATE })

      renderCallback(true)

      expect(screen.getByRole('heading', { level: 1, name: 'Linking Google…' })).toBeInTheDocument()
      await waitFor(() => {
        expect(router.replace).toHaveBeenCalledExactlyOnceWith('/profile')
      })
      expect(usersApi.linkProvider).toHaveBeenCalledExactlyOnceWith('google', {
        code: CODE,
        codeVerifier: CODE_VERIFIER,
      })
      expect(authApi.loginWithProvider).not.toHaveBeenCalled()
      expect(authStorage.saveSession).not.toHaveBeenCalled()
      expect(notify.notifySuccess).toHaveBeenCalledExactlyOnceWith({ title: 'Google is linked' })
    })

    it('never links it to somebody who signed in meanwhile', async () => {
      authStorage.getStoredUser.mockReturnValue({ id: 'user-2' })
      openCallback({ code: CODE, state: STATE })

      renderCallback(true)

      await waitFor(() => {
        expect(router.replace).toHaveBeenCalledExactlyOnceWith(
          '/profile?provider=google&error=INVALID_OAUTH_CODE#linked-accounts',
        )
      })
      expect(usersApi.linkProvider).not.toHaveBeenCalled()
    })

    it('brings a refusal back to the linked accounts', async () => {
      usersApi.linkProvider.mockRejectedValue(apiError(409, ErrorCode.OAUTH_ACCOUNT_IN_USE))
      openCallback({ code: CODE, state: STATE })

      renderCallback(true)

      await waitFor(() => {
        expect(router.replace).toHaveBeenCalledExactlyOnceWith(
          '/profile?provider=google&error=OAUTH_ACCOUNT_IN_USE#linked-accounts',
        )
      })
    })

    it('goes back to the linked accounts without an error when the visitor cancels', async () => {
      openCallback({ error: 'access_denied', state: STATE })

      renderCallback(true)

      await waitFor(() => {
        expect(router.replace).toHaveBeenCalledExactlyOnceWith('/profile#linked-accounts')
      })
      expect(usersApi.linkProvider).not.toHaveBeenCalled()
    })
  })
})
