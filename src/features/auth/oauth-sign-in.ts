import { z } from 'zod'
import type { OauthProvider } from '@keimelion/sdk/enums'
import type { OauthClient } from '@/features/auth/oauth-clients'
import { OAUTH_PROVIDER_DETAILS } from '@/features/auth/oauth-providers'
import { buildOauthCallbackPath } from '@/lib/app-paths'
import type { Locale } from '@/lib/i18n/locale'

const WEB_APP_URL = process.env.NEXT_PUBLIC_WEB_APP_URL ?? ''
const ACCESS_DENIED_ERROR = 'access_denied'
const PENDING_SIGN_IN_KEY = 'keimelion_oauth_sign_in'
const RANDOM_TOKEN_BYTES = 32

const pendingSignInSchema = z.object({
  provider: z.string(),
  state: z.string(),
  codeVerifier: z.string(),
  returnPath: z.string().nullable(),
})

type PendingSignIn = z.infer<typeof pendingSignInSchema>

interface OauthSignInRequest {
  client: OauthClient
  returnPath: string | null
  locale: Locale
}

export const OauthReturnKinds = {
  AUTHORIZED: 'authorized',
  CANCELLED: 'cancelled',
  UNUSABLE: 'unusable',
} as const

export interface AuthorizedOauthReturn {
  kind: typeof OauthReturnKinds.AUTHORIZED
  code: string
  codeVerifier: string
  returnPath: string | null
}

interface FruitlessOauthReturn {
  kind: typeof OauthReturnKinds.CANCELLED | typeof OauthReturnKinds.UNUSABLE
  returnPath: string | null
}

export async function prepareOauthSignIn({
  client: { provider, clientId },
  returnPath,
  locale,
}: OauthSignInRequest): Promise<string> {
  const state = createRandomToken()
  const codeVerifier = createRandomToken()
  const codeChallenge = await hashCodeVerifier(codeVerifier)
  storePendingSignIn({ provider, state, codeVerifier, returnPath })
  const { authorizationUrl, buildAuthorizationQuery } = OAUTH_PROVIDER_DETAILS[provider]
  const query = new URLSearchParams({
    ...buildAuthorizationQuery(locale),
    client_id: clientId,
    redirect_uri: `${WEB_APP_URL}${buildOauthCallbackPath(provider)}`,
    response_type: 'code',
    state,
    code_challenge: codeChallenge,
    code_challenge_method: 'S256',
  })
  return `${authorizationUrl}?${query.toString()}`
}

export function takeOauthReturn(
  provider: OauthProvider,
): AuthorizedOauthReturn | FruitlessOauthReturn {
  const query = takeUrlQuery()
  const pendingSignIn = takePendingSignIn()
  const returnPath = pendingSignIn?.returnPath ?? null
  if (query.get('error') === ACCESS_DENIED_ERROR) {
    return { kind: OauthReturnKinds.CANCELLED, returnPath }
  }
  const code = query.get('code')
  const isExpected =
    pendingSignIn?.provider === provider && pendingSignIn.state === query.get('state')
  if (code === null || !isExpected) return { kind: OauthReturnKinds.UNUSABLE, returnPath }
  return {
    kind: OauthReturnKinds.AUTHORIZED,
    code,
    codeVerifier: pendingSignIn.codeVerifier,
    returnPath,
  }
}

function takeUrlQuery(): URLSearchParams {
  const { pathname, search } = window.location
  if (search !== '') window.history.replaceState(window.history.state, '', pathname)
  return new URLSearchParams(search)
}

function storePendingSignIn(pendingSignIn: PendingSignIn): void {
  sessionStorage.setItem(PENDING_SIGN_IN_KEY, JSON.stringify(pendingSignIn))
}

function takePendingSignIn(): PendingSignIn | null {
  const rawPendingSignIn = sessionStorage.getItem(PENDING_SIGN_IN_KEY)
  sessionStorage.removeItem(PENDING_SIGN_IN_KEY)
  if (rawPendingSignIn === null) return null
  try {
    const parsed = pendingSignInSchema.safeParse(JSON.parse(rawPendingSignIn))
    return parsed.success ? parsed.data : null
  } catch {
    return null
  }
}

function createRandomToken(): string {
  return encodeBase64Url(crypto.getRandomValues(new Uint8Array(RANDOM_TOKEN_BYTES)))
}

async function hashCodeVerifier(codeVerifier: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(codeVerifier))
  return encodeBase64Url(new Uint8Array(digest))
}

function encodeBase64Url(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '')
}
