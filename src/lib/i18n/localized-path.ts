import { AppPaths } from '@/lib/app-paths'
import { isLocale } from '@/lib/i18n/locale'
import type { Locale } from '@/lib/i18n/locale'

const LOCALIZED_STATIC_PATHS: readonly string[] = [AppPaths.HOME, AppPaths.BROWSE, AppPaths.LEGAL]
const INSPIRATION_LIST_PATTERN = new RegExp(`^${AppPaths.INSPIRATION}/[^/]+$`)
const SEARCH_OR_HASH_START = /[?#]/

export function readPathLocale(pathname: string | null): Locale | null {
  const firstSegment = pathname?.split('/')[1] ?? ''
  return isLocale(firstSegment) ? firstSegment : null
}

export function stripPathLocale(pathname: string): string {
  const locale = readPathLocale(pathname)
  if (locale === null) return pathname
  const unprefixedPath = pathname.slice(`/${locale}`.length)
  return unprefixedPath === '' ? AppPaths.HOME : unprefixedPath
}

export function isLocalizedPath(pathname: string): boolean {
  const unprefixedPath = stripPathLocale(pathname)
  if (unprefixedPath === AppPaths.INSPIRATION_OCCASION) return false
  return (
    LOCALIZED_STATIC_PATHS.includes(unprefixedPath) || INSPIRATION_LIST_PATTERN.test(unprefixedPath)
  )
}

export function localizePath(path: string, locale: Locale): string {
  const suffixStart = path.search(SEARCH_OR_HASH_START)
  const pathname = suffixStart === -1 ? path : path.slice(0, suffixStart)
  if (!isLocalizedPath(pathname)) return path
  const suffix = path.slice(pathname.length)
  const unprefixedPath = stripPathLocale(pathname)
  return `/${locale}${unprefixedPath === AppPaths.HOME ? '' : unprefixedPath}${suffix}`
}
