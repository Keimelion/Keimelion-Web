import type { BrowserContext } from '@playwright/test'
import { CURRENT_USER_RESPONSE } from './api-fixtures'

const SESSION_COOKIE = { name: 'keimelion_web_session', value: 'user' }

export async function signIn(context: BrowserContext, baseURL: string | undefined): Promise<void> {
  await context.addCookies([{ ...SESSION_COOKIE, url: baseURL ?? '' }])
}

export async function signInWithStoredSession(
  context: BrowserContext,
  baseURL: string | undefined,
  storedUser: object = CURRENT_USER_RESPONSE.user,
): Promise<void> {
  await signIn(context, baseURL)
  await context.addInitScript((user) => {
    localStorage.setItem('keimelion_access_token', 'e2e-access')
    localStorage.setItem('keimelion_refresh_token', 'e2e-refresh')
    localStorage.setItem('keimelion_user', JSON.stringify(user))
  }, storedUser)
}
