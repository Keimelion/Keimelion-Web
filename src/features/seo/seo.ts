import type { MetadataRoute } from 'next'
import { findLatestUpdate, findLocalesWithLists } from '@/features/inspiration/inspiration'
import { buildLanguagePaths, isAvailableInEveryLocale } from '@/features/seo/alternates'
import { AppPaths, buildInspirationOccasionPath, buildInspirationPath } from '@/lib/app-paths'
import { LOCALES } from '@/lib/i18n/locale'
import type { Locale } from '@/lib/i18n/locale'
import { localizePath } from '@/lib/i18n/localized-path'

const ALL_USER_AGENTS = '*'
const AUTH_PATH_PREFIX = '/auth'
const INVITES_PATH_PREFIX = '/invites'
const DEV_PATH_PREFIX = '/dev'
const SITEMAP_PATH = '/sitemap.xml'

const PRIVATE_PATH_PREFIXES: readonly string[] = [
  AppPaths.LISTS,
  AppPaths.PROFILE,
  AUTH_PATH_PREFIX,
  INVITES_PATH_PREFIX,
  DEV_PATH_PREFIX,
]

const INDEXABLE_STATIC_PATHS: readonly string[] = [AppPaths.HOME, AppPaths.BROWSE, AppPaths.LEGAL]

export interface InspirationEntry {
  slug: string
  language: Locale
  occasionSlug: string
  updatedAt: Date
}

export function buildRobots(origin: string): MetadataRoute.Robots {
  const rules: MetadataRoute.Robots['rules'] = {
    userAgent: ALL_USER_AGENTS,
    allow: AppPaths.HOME,
    disallow: [...PRIVATE_PATH_PREFIXES],
  }
  if (origin === '') return { rules }
  return { rules, sitemap: `${origin}${SITEMAP_PATH}`, host: origin }
}

export function buildSitemap(
  origin: string,
  inspirationEntries: readonly InspirationEntry[],
): MetadataRoute.Sitemap {
  if (origin === '') return []
  return [
    ...INDEXABLE_STATIC_PATHS.flatMap((path) => buildLocalizedEntries(origin, path)),
    ...buildListingEntries(origin, AppPaths.INSPIRATION, inspirationEntries),
    ...listOccasionSlugs(inspirationEntries).flatMap((occasionSlug) =>
      buildListingEntries(
        origin,
        buildInspirationOccasionPath(occasionSlug),
        inspirationEntries.filter((entry) => entry.occasionSlug === occasionSlug),
      ),
    ),
    ...inspirationEntries.map(({ slug, language, updatedAt }) => ({
      url: `${origin}${localizePath(buildInspirationPath(slug), language)}`,
      lastModified: updatedAt,
    })),
  ]
}

function listOccasionSlugs(entries: readonly InspirationEntry[]): string[] {
  return [...new Set(entries.map(({ occasionSlug }) => occasionSlug))]
}

function buildListingEntries(
  origin: string,
  path: string,
  entries: readonly InspirationEntry[],
): MetadataRoute.Sitemap {
  const locales = findLocalesWithLists(entries)
  return locales.map((locale) => {
    const latestUpdate = findLatestUpdate(entries.filter(({ language }) => language === locale))
    return {
      url: `${origin}${localizePath(path, locale)}`,
      ...(latestUpdate === null ? {} : { lastModified: latestUpdate }),
      ...(isAvailableInEveryLocale(locales)
        ? { alternates: { languages: buildAbsoluteLanguageUrls(origin, path) } }
        : {}),
    }
  })
}

function buildLocalizedEntries(origin: string, path: string): MetadataRoute.Sitemap {
  const languages = buildAbsoluteLanguageUrls(origin, path)
  return LOCALES.map((locale) => ({
    url: `${origin}${localizePath(path, locale)}`,
    alternates: { languages },
  }))
}

function buildAbsoluteLanguageUrls(origin: string, path: string): Record<string, string> {
  return Object.fromEntries(
    Object.entries(buildLanguagePaths(path)).map(([language, languagePath]) => [
      language,
      `${origin}${languagePath}`,
    ]),
  )
}
