import { z } from 'zod'
import { AppPaths } from '@/lib/app-paths'
import type { Locale } from '@/lib/i18n/locale'

const WEB_APP_URL = process.env.NEXT_PUBLIC_WEB_APP_URL ?? ''
const GOOGLE_AUTHORIZATION_URL = 'https://accounts.google.com/o/oauth2/v2/auth'
const GOOGLE_SCOPES = 'openid email profile'
const GOOGLE_ACCESS_DENIED_ERROR = 'access_denied'
const PENDING_SIGN_IN_KEY = 'keimelion_google_sign_in'
const RANDOM_TOKEN_BYTES = 32

const pendingSignInSchema = z.object({
  state: z.string(),
  codeVerifier: z.string(),
  returnPath: z.string().nullable(),
})

type PendingSignIn = z.infer<typeof pendingSignInSchema>

interface GoogleSignInRequest {
  clientId: string
  returnPath: string | null
  locale: Locale
}

export const GoogleReturnKinds = {
  AUTHORIZED: 'authorized',
  CANCELLED: 'cancelled',
  UNUSABLE: 'unusable',
} as const

export interface AuthorizedGoogleReturn {
  kind: typeof GoogleReturnKinds.AUTHORIZED
  code: string
  codeVerifier: string
  returnPath: string | null
}

interface FruitlessGoogleReturn {
  kind: typeof GoogleReturnKinds.CANCELLED | typeof GoogleReturnKinds.UNUSABLE
  returnPath: string | null
}

export async function prepareGoogleSignIn({
  clientId,
  returnPath,
  locale,
}: GoogleSignInRequest): Promise<string> {
  const state = createRandomToken()
  const codeVerifier = createRandomToken()
  const codeChallenge = await hashCodeVerifier(codeVerifier)
  storePendingSignIn({ state, codeVerifier, returnPath })
  const query = new URLSearchParams({
    client_id: clientId,
    redirect_uri: `${WEB_APP_URL}${AppPaths.GOOGLE_CALLBACK}`,
    response_type: 'code',
    scope: GOOGLE_SCOPES,
    state,
    code_challenge: codeChallenge,
    code_challenge_method: 'S256',
    prompt: 'select_account',
    hl: locale,
  })
  return `${GOOGLE_AUTHORIZATION_URL}?${query.toString()}`
}

export function takeGoogleReturn(): AuthorizedGoogleReturn | FruitlessGoogleReturn {
  const query = takeUrlQuery()
  const pendingSignIn = takePendingSignIn()
  const returnPath = pendingSignIn?.returnPath ?? null
  if (query.get('error') === GOOGLE_ACCESS_DENIED_ERROR) {
    return { kind: GoogleReturnKinds.CANCELLED, returnPath }
  }
  const code = query.get('code')
  if (code === null || pendingSignIn?.state !== query.get('state')) {
    return { kind: GoogleReturnKinds.UNUSABLE, returnPath }
  }
  return {
    kind: GoogleReturnKinds.AUTHORIZED,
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
