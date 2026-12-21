import type { MetadataRoute } from 'next'
import { buildLanguagePaths } from '@/features/seo/alternates'
import { AppPaths, buildExamplePath } from '@/lib/app-paths'
import { LOCALES } from '@/lib/i18n/locale'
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
    ...inspirationEntries.flatMap(({ slug, updatedAt }) =>
      LOCALES.map((locale) => ({
        url: `${origin}${localizePath(buildExamplePath(slug), locale)}`,
        lastModified: updatedAt,
      })),
    ),
  ]
}

function buildLocalizedEntries(origin: string, path: string): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(
    Object.entries(buildLanguagePaths(path)).map(([language, languagePath]) => [
      language,
      `${origin}${languagePath}`,
    ]),
  )
  return LOCALES.map((locale) => ({
    url: `${origin}${localizePath(path, locale)}`,
    alternates: { languages },
  }))
}
