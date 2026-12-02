import { createClient } from '@keimelion/sdk/client'
import type { KeimelionClient } from '@keimelion/sdk/client'
import { headers } from 'next/headers'
import { getRequestLocale } from '@/lib/i18n/server-translate'

const SERVER_API_BASE_URL = process.env.API_INTERNAL_URL ?? process.env.NEXT_PUBLIC_API_URL ?? ''
const SERVER_REQUEST_TIMEOUT_MS = 10 * 1000
const ACCEPT_LANGUAGE_HEADER = 'Accept-Language'
const FORWARDED_FOR_HEADER = 'X-Forwarded-For'
const REAL_IP_HEADER = 'X-Real-IP'
const FORWARDED_FOR_SEPARATOR = ','

export async function createServerApiClient(): Promise<KeimelionClient> {
  const [locale, headerStore] = await Promise.all([getRequestLocale(), headers()])
  const visitorIp = readVisitorIp(
    headerStore.get(REAL_IP_HEADER),
    headerStore.get(FORWARDED_FOR_HEADER),
  )
  return createClient({
    baseUrl: SERVER_API_BASE_URL,
    timeoutMs: SERVER_REQUEST_TIMEOUT_MS,
    getToken: readNoToken,
    fetch: (url, init) => {
      const requestHeaders = new Headers(init.headers)
      requestHeaders.set(ACCEPT_LANGUAGE_HEADER, locale)
      if (visitorIp !== null) requestHeaders.set(FORWARDED_FOR_HEADER, visitorIp)
      return globalThis.fetch(url, { ...init, headers: requestHeaders, cache: 'no-store' })
    },
  })
}

function readNoToken(): null {
  return null
}

function readVisitorIp(realIp: string | null, forwardedFor: string | null): string | null {
  const proxiedIp = realIp?.trim() ?? ''
  if (proxiedIp !== '') return proxiedIp
  const nearestProxyEntry = forwardedFor?.split(FORWARDED_FOR_SEPARATOR).at(-1)?.trim() ?? ''
  return nearestProxyEntry === '' ? null : nearestProxyEntry
}
