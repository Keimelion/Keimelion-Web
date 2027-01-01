import { z } from 'zod'
import type { ExternalProvider } from '@keimelion/sdk/enums'
import { EXTERNAL_PROVIDER_DETAILS } from '@/features/auth/external-providers'
import type { OfferedProvider } from '@/features/auth/offered-providers'
import { AppPaths, buildExternalCallbackPath } from '@/lib/app-paths'
import type { Locale } from '@/lib/i18n/locale'

const WEB_APP_URL = process.env.NEXT_PUBLIC_WEB_APP_URL ?? ''
const ACCESS_DENIED_ERROR = 'access_denied'
const PENDING_SIGN_IN_KEY = 'keimelion_external_sign_in'
const RANDOM_TOKEN_BYTES = 32
const LINKING_STATE_PREFIX = 'link.'

const startPathSchema = z.enum([AppPaths.LOGIN, AppPaths.SIGNUP, AppPaths.PROFILE])

const pendingSignInSchema = z.object({
  provider: z.string(),
  state: z.string(),
  codeVerifier: z.string(),
  returnPath: z.string().nullable(),
  startPath: startPathSchema,
  linkingUserId: z.string().nullable().default(null),
})

type StartPath = z.infer<typeof startPathSchema>

type PendingSignIn = z.infer<typeof pendingSignInSchema>

export interface ExternalAttempt {
  returnPath: string | null
  startPath: StartPath
  linkingUserId: string | null
}

interface ExternalSignInRequest extends OfferedProvider, ExternalAttempt {
  locale: Locale
}

export const ExternalReturnKinds = {
  AUTHORIZED: 'authorized',
  ABANDONED: 'abandoned',
  UNUSABLE: 'unusable',
} as const

export interface AuthorizedExternalReturn extends ExternalAttempt {
  kind: typeof ExternalReturnKinds.AUTHORIZED
  code: string
  codeVerifier: string
}

interface FruitlessExternalReturn extends ExternalAttempt {
  kind: typeof ExternalReturnKinds.ABANDONED | typeof ExternalReturnKinds.UNUSABLE
}

export async function prepareExternalSignIn({
  provider,
  clientId,
  returnPath,
  startPath,
  linkingUserId,
  locale,
}: ExternalSignInRequest): Promise<string> {
  const state = `${linkingUserId === null ? '' : LINKING_STATE_PREFIX}${createRandomToken()}`
  const codeVerifier = createRandomToken()
  const codeChallenge = await hashCodeVerifier(codeVerifier)
  storePendingSignIn({ provider, state, codeVerifier, returnPath, startPath, linkingUserId })
  const { authorizationUrl, buildAuthorizationQuery } = EXTERNAL_PROVIDER_DETAILS[provider]
  const query = new URLSearchParams({
    ...buildAuthorizationQuery({ locale }),
    client_id: clientId,
    redirect_uri: `${WEB_APP_URL}${buildExternalCallbackPath(provider)}`,
    response_type: 'code',
    state,
    code_challenge: codeChallenge,
    code_challenge_method: 'S256',
  })
  return `${authorizationUrl}?${query.toString()}`
}

export function isLinkingState(state: string | null): boolean {
  return state?.startsWith(LINKING_STATE_PREFIX) ?? false
}

export function takeExternalReturn(
  provider: ExternalProvider,
): AuthorizedExternalReturn | FruitlessExternalReturn {
  const query = takeUrlQuery()
  const pendingSignIn = takePendingSignIn()
  const attempt = {
    returnPath: pendingSignIn?.returnPath ?? null,
    startPath: pendingSignIn?.startPath ?? AppPaths.LOGIN,
    linkingUserId: pendingSignIn?.linkingUserId ?? null,
  }
  if (query.size === 0 || query.get('error') === ACCESS_DENIED_ERROR) {
    return { kind: ExternalReturnKinds.ABANDONED, ...attempt }
  }
  const code = query.get('code')
  const isExpected =
    pendingSignIn?.provider === provider && pendingSignIn.state === query.get('state')
  if (code === null || !isExpected) return { kind: ExternalReturnKinds.UNUSABLE, ...attempt }
  return {
    kind: ExternalReturnKinds.AUTHORIZED,
    code,
    codeVerifier: pendingSignIn.codeVerifier,
    ...attempt,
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
